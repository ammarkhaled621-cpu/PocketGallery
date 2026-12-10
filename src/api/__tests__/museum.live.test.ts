// Calls the real Cleveland API. Skipped by default; run with: npm run test:live
import { getArtwork, PAGE_SIZE, searchArtworks } from '../museum';

const live = process.env.LIVE === '1' ? describe : describe.skip;

live('Cleveland API (live)', () => {
  jest.setTimeout(30_000);

  it('searches "cat" and pages with skip', async () => {
    const first = await searchArtworks('cat', 0);
    expect(first.total).toBeGreaterThan(PAGE_SIZE);
    expect(first.items).toHaveLength(PAGE_SIZE);
    const second = await searchArtworks('cat', PAGE_SIZE);
    const firstIds = new Set(first.items.map((i) => i.id));
    expect(second.items.some((i) => firstIds.has(i.id))).toBe(false);
  });

  it('returns no results for nonsense', async () => {
    const page = await searchArtworks('zzqqxxnotathing', 0);
    expect(page).toEqual({ total: 0, items: [] });
  });

  it('loads one artwork with facts', async () => {
    const d = await getArtwork(152829);
    expect(d.title).toBe('Cat and Butterfly');
    expect(d.imageAspectRatio).toBeGreaterThan(0);
    expect(d.facts.length).toBeGreaterThan(0);
  });

  it('reports a missing artwork as notFound', async () => {
    await expect(getArtwork(999999999)).rejects.toMatchObject({ kind: 'notFound' });
  });
});
