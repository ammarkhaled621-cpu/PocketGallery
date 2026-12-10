// Only the pure mapping is tested here; the database itself runs on the phone.
import { rowToDetail, rowToSummary } from '../savedRepo';
import type { SavedArtworkRow } from '../schema';

jest.mock('../client', () => ({ db: {} })); // hoisted above the imports by babel-jest

const row: SavedArtworkRow = {
  id: 1,
  title: 'Cat and Butterfly',
  creator: 'Min Zhen',
  creationDate: '1788',
  imageUrl: 'https://x/a.jpg',
  imageAspectRatio: 0.64,
  localImageFile: '1.jpg',
  detailJson: JSON.stringify({ facts: [{ label: 'Type', value: 'Painting' }], description: 'Text', webUrl: 'https://c' }),
  savedAt: 1,
};

describe('saved row mapping', () => {
  it('maps a row to a summary', () => {
    expect(rowToSummary(row)).toEqual({
      id: 1, title: 'Cat and Butterfly', creator: 'Min Zhen', imageUrl: 'https://x/a.jpg', imageAspectRatio: 0.64,
    });
  });

  it('restores facts from the stored detail JSON', () => {
    const d = rowToDetail(row);
    expect(d.facts).toEqual([{ label: 'Type', value: 'Painting' }]);
    expect(d.description).toBe('Text');
    expect(d.creationDate).toBe('1788');
  });

  it('falls back to basic fields when the JSON is broken or missing', () => {
    expect(rowToDetail({ ...row, detailJson: '{oops' }).facts).toEqual([]);
    expect(rowToDetail({ ...row, detailJson: null }).title).toBe('Cat and Butterfly');
  });
});
