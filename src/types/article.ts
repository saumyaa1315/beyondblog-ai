export interface Article {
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

export interface ArticleComparison {
  original: Article;
  updated?: Article;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
