const { createMocks } = require('node-mocks-http');
const fetchChapterHandler = require('../../pages/api/fetch-chapter').default;
const { exec } = require('child_process');
const Database = require('better-sqlite3');

// Mock dependencies
jest.mock('child_process', () => ({
  exec: jest.fn(),
}));

jest.mock('better-sqlite3');

describe('/api/fetch-chapter API Route', () => {
  let mockDb;

  beforeEach(() => {
    jest.clearAllMocks();
    mockDb = {
      prepare: jest.fn().mockReturnValue({
        get: jest.fn(),
      }),
    };
    Database.mockReturnValue(mockDb);
  });

  it('returns 405 for non-POST requests', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await fetchChapterHandler(req, res);
    expect(res._getStatusCode()).toBe(405);
  });

  it('triggers the python worker and returns data on success', async () => {
    const testUrl = 'https://example.com/chapter-1';
    const { req, res } = createMocks({
      method: 'POST',
      body: { url: testUrl },
    });

    // Mock successful execution of python script
    exec.mockImplementation((cmd, callback) => {
      callback(null, { stdout: 'Success', stderr: '' });
    });

    // Mock database response
    const mockChapter = {
      id: 1,
      url: testUrl,
      title: 'Chapter 1',
      content: '<p>Story content</p>',
    };
    mockDb.prepare().get.mockReturnValue(mockChapter);

    await fetchChapterHandler(req, res);

    expect(exec).toHaveBeenCalledWith(expect.stringContaining(`uv run worker.py "${testUrl}"`), expect.any(Function));
    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual(mockChapter);
  });

  it('returns 500 if the python worker fails', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { url: 'https://failure.com' },
    });

    exec.mockImplementation((cmd, callback) => {
      callback(new Error('Worker failed'), { stdout: '', stderr: 'Error log' });
    });

    await fetchChapterHandler(req, res);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toHaveProperty('error');
  });
});
