import axios from 'axios';

const LARAVEL_API_URL = process.env.LARAVEL_API_URL || 'http://localhost:8000/api';

export interface ArticleFromAPI {
  id: number;
  title: string;
  content: string;
  excerpt?: string;
  url: string;
  author?: string;
  published_at?: string;
  scraped_at: string;
  is_updated: boolean;
  original_article_id?: number;
  references?: string[];
  status: 'original' | 'processing' | 'updated' | 'error';
  created_at: string;
  updated_at: string;
}

/**
 * Fetch the latest article from Laravel API
 */
export async function getLatestArticle(): Promise<ArticleFromAPI | null> {
  try {
    const response = await axios.get(`${LARAVEL_API_URL}/articles`, {
      params: { per_page: 1 },
    });
    
    return response.data.data?.[0] || null;
  } catch (error) {
    console.error('Failed to fetch latest article:', error);
    return null;
  }
}

/**
 * Fetch article by ID
 */
export async function getArticleById(id: number): Promise<ArticleFromAPI | null> {
  try {
    const response = await axios.get(`${LARAVEL_API_URL}/articles/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch article ${id}:`, error);
    return null;
  }
}

/**
 * Update article status
 */
export async function updateArticleStatus(
  id: number,
  status: ArticleFromAPI['status']
): Promise<boolean> {
  try {
    await axios.put(`${LARAVEL_API_URL}/articles/${id}`, { status });
    return true;
  } catch (error) {
    console.error(`Failed to update article ${id} status:`, error);
    return false;
  }
}

/**
 * Create enhanced article as new record
 */
export async function createEnhancedArticle(
  originalId: number,
  title: string,
  content: string,
  references: string[]
): Promise<ArticleFromAPI | null> {
  try {
    // First, get the original article to copy metadata
    const original = await getArticleById(originalId);
    if (!original) return null;

    const response = await axios.post(`${LARAVEL_API_URL}/articles`, {
      title,
      content,
      excerpt: content.substring(0, 150) + '...',
      url: `${original.url}#enhanced`,
      author: original.author,
      published_at: original.published_at,
      is_updated: true,
      original_article_id: originalId,
      references,
      status: 'updated',
    });

    // Update original article status
    await updateArticleStatus(originalId, 'updated');

    return response.data;
  } catch (error) {
    console.error('Failed to create enhanced article:', error);
    // Mark original as error
    await updateArticleStatus(originalId, 'error');
    return null;
  }
}

/**
 * Get articles pending LLM processing
 */
export async function getProcessingArticles(): Promise<ArticleFromAPI[]> {
  try {
    const response = await axios.get(`${LARAVEL_API_URL}/articles`, {
      params: { status: 'processing' },
    });
    
    return response.data.data || [];
  } catch (error) {
    console.error('Failed to fetch processing articles:', error);
    return [];
  }
}
