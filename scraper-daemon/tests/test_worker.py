import pytest
from unittest.mock import MagicMock, patch
import sqlite3
import os

# We assume the worker will have a function 'process_url' or similar
# For TDD, we define how we WANT the code to behave.

def test_database_initialization():
    """Ensure the database schema is correctly initialized."""
    from worker import init_db
    db_path = "test_novels.db"
    if os.path.exists(db_path):
        os.remove(db_path)
    
    init_db(db_path)
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='chapters'")
    assert cursor.fetchone() is not None
    conn.close()
    os.remove(db_path)

@patch('worker.sync_playwright')
def test_extraction_logic_success(mock_playwright):
    """Test successful extraction using Readability."""
    from worker import extract_content
    
    # Mock Playwright browser and page
    mock_browser = mock_playwright.return_value.__enter__.return_value.chromium.launch.return_value
    mock_page = mock_browser.new_page.return_value
    mock_page.content.return_value = "<html><body><article><h1>Title</h1><p>Main content here.</p></article></body></html>"
    
    result = extract_content("https://example.com/chapter-1", mock_page)
    
    assert result['title'] == "Title"
    assert "Main content here." in result['content']
    assert result['url'] == "https://example.com/chapter-1"

@patch('worker.sync_playwright')
def test_extraction_fallback_logic(mock_playwright):
    """Test fallback to BeautifulSoup when Readability fails."""
    from worker import extract_content
    
    # Mock content that Readability might struggle with but BS4 can handle
    html_content = """
    <html>
        <body>
            <div id="obfuscated-ad-container">Ad stuff</div>
            <p>Target story text that should be extracted.</p>
            <script>console.log('toxic script');</script>
        </body>
    </html>
    """
    mock_browser = mock_playwright.return_value.__enter__.return_value.chromium.launch.return_value
    mock_page = mock_browser.new_page.return_value
    mock_page.content.return_value = html_content
    
    # We'll assume extract_content handles the fallback internally
    result = extract_content("https://example.com/chapter-2", mock_page)
    
    assert "Target story text" in result['content']
    assert "toxic script" not in result['content']

def test_sqlite_insertion():
    """Test that extracted content is correctly saved to the database."""
    from worker import save_to_db
    db_path = "test_novels.db"
    sample_data = {
        'url': 'https://example.com/1',
        'title': 'Chapter 1',
        'content': '<p>Content</p>'
    }
    
    save_to_db(sample_data, db_path)
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT title, content FROM chapters WHERE url=?", (sample_data['url'],))
    row = cursor.fetchone()
    assert row[0] == 'Chapter 1'
    assert row[1] == '<p>Content</p>'
    conn.close()
    os.remove(db_path)
