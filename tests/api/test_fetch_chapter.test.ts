import { createMocks } from 'node-mocks-http';
import fetchChapterHandler from '../../pages/api/fetch-chapter';
import { fetchAndExtractChapter } from '../../src/lib/extractor';
import Database from 'better-sqlite3';

// Mock dependencies
jest.mock('../../src/lib/extractor', () => ({
  fetchAndExtractChapter: jest.fn(),
}));

jest.mock('better-sqlite3');

describe('/api/fetch-chapter API Route', () => {
  let mockDb: any;

  beforeEach(() => {
    jest.clearAllMocks();
    mockDb = {
      prepare: jest.fn().mockReturnValue({
        get: jest.fn(),
        run: jest.fn(),
      }),
      close: jest.fn(),
    };
    (Database as any).mockReturnValue(mockDb);
  });

  it('returns 405 for non-POST requests', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await fetchChapterHandler(req as any, res as any);
    expect(res._getStatusCode()).toBe(405);
  });

  it('triggers the extractor and returns data on success', async () => {
    const testUrl = 'https://example.com/chapter-1';
    const { req, res } = createMocks({
      method: 'POST',
      body: { url: testUrl },
    });

    // Mock successful extraction
    (fetchAndExtractChapter as jest.Mock).mockResolvedValue({
      title: 'Chapter 1',
      htmlContent: '<p>Story content</p>',
      wordCount: 2,
    });

    // Mock database responses: first get (cache miss), then get (after insert)
    const mockChapter = {
      id: 1,
      url: testUrl,
      title: 'Chapter 1',
      content: '<p>Story content</p>',
      word_count: 2,
    };
    
    mockDb.prepare().get
      .mockReturnValueOnce(null) // Cache miss
      .mockReturnValueOnce(mockChapter); // After insert

    await fetchChapterHandler(req as any, res as any);

    expect(fetchAndExtractChapter).toHaveBeenCalledWith(testUrl);
    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual(mockChapter);
  });

  it('returns 500 if the extractor fails', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { url: 'https://failure.com' },
    });

    (fetchAndExtractChapter as jest.Mock).mockRejectedValue(new Error('Extraction failed'));
    mockDb.prepare().get.mockReturnValue(null); // Cache miss

    await fetchChapterHandler(req as any, res as any);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toHaveProperty('error', 'Extraction failed');
  });
});
