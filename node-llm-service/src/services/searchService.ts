import axios from 'axios';
import * as cheerio from 'cheerio';

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GOOGLE_CX = process.env.GOOGLE_CX;

export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
}

export interface ScrapedArticle {
  url: string;
  title: string;
  content: string;
}

/**
 * Search Google for related articles
 */
export async function searchGoogle(query: string, numResults: number = 2): Promise<SearchResult[]> {
  if (!GOOGLE_API_KEY || !GOOGLE_CX) {
    console.warn('Google API credentials not configured, using mock results');
    return mockSearchResults(query);
  }

  try {
    const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
      params: {
        key: GOOGLE_API_KEY,
        cx: GOOGLE_CX,
        q: query,
        num: numResults,
      },
    });

    return response.data.items?.map((item: any) => ({
      title: item.title,
      link: item.link,
      snippet: item.snippet,
    })) || [];
  } catch (error) {
    console.error('Google search failed:', error);
    return [];
  }
}

/**
 * Scrape content from a URL
 */
export async function scrapeArticle(url: string): Promise<ScrapedArticle | null> {
  try {
    const response = await axios.get(url, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);

    // Remove unwanted elements
    $('script, style, nav, header, footer, aside, .sidebar, .comments').remove();

    // Try multiple selectors for title
    const title = $('h1').first().text().trim() ||
                  $('article h1').first().text().trim() ||
                  $('title').text().trim();

    // Try multiple selectors for content
    const contentSelectors = [
      'article .entry-content',
      '.post-content',
      '.article-body',
      'article',
      'main',
      '.content',
    ];

    let content = '';
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length) {
        content = element.text().trim();
        if (content.length > 200) break;
      }
    }

    if (!title || !content) {
      console.warn(`Could not extract content from: ${url}`);
      return null;
    }

    return { url, title, content };
  } catch (error) {
    console.error(`Failed to scrape ${url}:`, error);
    return null;
  }
}

/**
 * Mock search results for development
 */
function mockSearchResults(query: string): SearchResult[] {
  return [
    {
      title: `Best Practices for ${query}`,
      link: 'https://example.com/best-practices',
      snippet: 'Comprehensive guide to industry best practices...',
    },
    {
      title: `${query}: A Complete Guide`,
      link: 'https://example.com/complete-guide',
      snippet: 'Everything you need to know about this topic...',
    },
  ];
}
