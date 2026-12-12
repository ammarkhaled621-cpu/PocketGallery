import { ApiError, cleanLine, cleanText, getArtwork, isAbortError, PAGE_SIZE, searchArtworks, searchUrl } from '../museum';

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  (globalThis as any).fetch = fetchMock;
});

function jsonResponse(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

describe('searchUrl', () => {
  it('always sends limit, filters and encodes the query', () => {
    const url = searchUrl(' cat & dog ', 40);
    expect(url).toContain('q=cat%20%26%20dog');
    expect(url).toContain('&limit=' + PAGE_SIZE);
    expect(url).toContain('&skip=40');
    expect(url).toContain('&has_image=1&cc0=1');
    expect(url).toContain('&fields=id,title,creators,images');
  });
});

describe('searchArtworks', () => {
  it('maps results and handles missing artist, picture and title', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        info: { total: 84 },
        data: [
          {
            id: 1,
            title: 'Cat and Butterfly',
            creators: [{ description: 'Min Zhen (Chinese, 1730–after 1788)' }],
            images: { web: { url: 'https://x/1.jpg', width: '572', height: '893' } },
          },
          { id: 2, title: 'Cat Coffin', creators: [], images: null },
          { id: 3, title: '', creators: null, images: { web: { url: 'https://x/3.jpg', width: 'abc', height: '0' } } },
          { title: 'no id: skipped' },
        ],
      }),
    );
    const page = await searchArtworks('cat', 0);
    expect(page.total).toBe(84);
    expect(page.items).toEqual([
      { id: 1, title: 'Cat and Butterfly', creator: 'Min Zhen (Chinese, 1730–after 1788)', imageUrl: 'https://x/1.jpg', imageAspectRatio: 572 / 893 },
      { id: 2, title: 'Cat Coffin', creator: null, imageUrl: null, imageAspectRatio: null },
      { id: 3, title: 'Untitled', creator: null, imageUrl: 'https://x/3.jpg', imageAspectRatio: null },
    ]);
  });

  it('returns an empty page for no results', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ info: { total: 0 }, data: [] }));
    await expect(searchArtworks('zzqq', 0)).resolves.toEqual({ total: 0, items: [] });
  });

  it('turns a network failure into an offline ApiError', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(searchArtworks('cat', 0)).rejects.toMatchObject({ kind: 'offline' });
  });

  it('turns HTTP 500 into a server error and bad JSON into badData', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    await expect(searchArtworks('cat', 0)).rejects.toMatchObject({ kind: 'server' });
    fetchMock.mockResolvedValueOnce(jsonResponse({ unexpected: true }));
    await expect(searchArtworks('cat', 0)).rejects.toMatchObject({ kind: 'badData' });
  });

  it('reports a cancelled request as an AbortError, not an ApiError', async () => {
    fetchMock.mockImplementation(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => {
            const e = new Error('Aborted');
            e.name = 'AbortError';
            reject(e);
          });
        }),
    );
    const controller = new AbortController();
    const promise = searchArtworks('cat', 0, PAGE_SIZE, controller.signal);
    controller.abort();
    const error = await promise.catch((e) => e);
    expect(isAbortError(error)).toBe(true);
    expect(error).not.toBeInstanceOf(ApiError);
  });

  it('times out a request that never answers', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementation(
      (_url: string, init: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => {
            const e = new Error('Aborted');
            e.name = 'AbortError';
            reject(e);
          });
        }),
    );
    const promise = searchArtworks('cat', 0);
    jest.advanceTimersByTime(15_000);
    await expect(promise).rejects.toMatchObject({ kind: 'timeout' });
    jest.useRealTimers();
  });
});

describe('getArtwork', () => {
  it('keeps only facts that exist and strips HTML', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: {
          id: 152829,
          title: 'Cat and Butterfly',
          creators: [{ description: 'Min Zhen' }],
          images: { web: { url: 'https://x/a.jpg', width: '572', height: '893' } },
          creation_date: '1788',
          current_location: null,
          type: 'Painting',
          technique: 'album leaf, ink on paper',
          culture: ['China, Qing dynasty (1644-1911)'],
          measurements: '',
          description: 'An <em>eccentric</em> painter &amp; poet.',
          url: 'https://clevelandart.org/art/1985.71.5',
        },
      }),
    );
    const d = await getArtwork(152829);
    expect(d.creationDate).toBe('1788');
    expect(d.facts).toEqual([
      { label: 'Type', value: 'Painting' },
      { label: 'Technique', value: 'album leaf, ink on paper' },
      { label: 'Culture', value: 'China, Qing dynasty (1644-1911)' },
    ]);
    expect(d.facts.find((f) => f.label === 'On view in gallery')).toBeUndefined();
    expect(d.description).toBe('An eccentric painter & poet.');
    expect(d.webUrl).toBe('https://clevelandart.org/art/1985.71.5');
    expect(d.didYouKnow).toBeNull();
  });

  it('maps 404 to notFound', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Not found' }, 404));
    await expect(getArtwork(999999999)).rejects.toMatchObject({ kind: 'notFound' });
  });
});

describe('cleanLine', () => {
  it('turns line breaks in titles into single spaces (real data: artwork 170823)', () => {
    expect(cleanLine('Persian\nmasnavis:  Yusuf')).toBe('Persian masnavis: Yusuf');
  });
});

describe('cleanText', () => {
  it('returns null for empty, whitespace or non-string values', () => {
    expect(cleanText('')).toBeNull();
    expect(cleanText('   ')).toBeNull();
    expect(cleanText('<p></p>')).toBeNull();
    expect(cleanText(undefined)).toBeNull();
    expect(cleanText(42)).toBeNull();
  });
});
