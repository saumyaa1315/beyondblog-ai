import { Article, ApiResponse, PaginatedResponse } from '@/types/article';

// This would be configured via environment variables in production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

class ArticleAPI {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || `HTTP error! status: ${response.status}`,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred',
      };
    }
  }

  async getArticles(page = 1, perPage = 10): Promise<ApiResponse<PaginatedResponse<Article>>> {
    return this.request<PaginatedResponse<Article>>(`/articles?page=${page}&per_page=${perPage}`);
  }

  async getArticle(id: number): Promise<ApiResponse<Article>> {
    return this.request<Article>(`/articles/${id}`);
  }

  async createArticle(article: Partial<Article>): Promise<ApiResponse<Article>> {
    return this.request<Article>('/articles', {
      method: 'POST',
      body: JSON.stringify(article),
    });
  }

  async updateArticle(id: number, article: Partial<Article>): Promise<ApiResponse<Article>> {
    return this.request<Article>(`/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(article),
    });
  }

  async deleteArticle(id: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/articles/${id}`, {
      method: 'DELETE',
    });
  }

  async scrapeBlogs(): Promise<ApiResponse<Article[]>> {
    return this.request<Article[]>('/scrape', {
      method: 'POST',
    });
  }

  async triggerLLMUpdate(articleId: number): Promise<ApiResponse<Article>> {
    return this.request<Article>(`/articles/${articleId}/llm-update`, {
      method: 'POST',
    });
  }

  async getOriginalWithUpdated(originalId: number): Promise<ApiResponse<{ original: Article; updated?: Article }>> {
    return this.request<{ original: Article; updated?: Article }>(`/articles/${originalId}/comparison`);
  }
}

export const articleAPI = new ArticleAPI(API_BASE_URL);

// Mock data for demo purposes when API is not available
export const mockArticles: Article[] = [
  {
    id: 1,
    title: "How AI is Transforming Customer Support in 2024",
    content: "Artificial Intelligence is revolutionizing the way businesses handle customer support. From chatbots to sentiment analysis, AI-powered tools are enabling companies to provide faster, more personalized service at scale. In this comprehensive guide, we'll explore the latest trends and best practices for implementing AI in your customer support strategy.\n\n## Key Benefits of AI in Customer Support\n\n1. **24/7 Availability**: AI chatbots can handle queries around the clock\n2. **Instant Responses**: No more waiting in queue for simple questions\n3. **Scalability**: Handle thousands of conversations simultaneously\n4. **Consistency**: Every customer gets the same high-quality service\n\n## Implementation Strategies\n\nWhen implementing AI in customer support, start with the most common queries. Train your model on real customer interactions and continuously improve based on feedback.",
    excerpt: "Artificial Intelligence is revolutionizing the way businesses handle customer support...",
    url: "https://beyondchats.com/blogs/ai-customer-support-2024",
    author: "BeyondChats Team",
    published_at: "2024-01-15T10:00:00Z",
    scraped_at: "2024-01-20T14:30:00Z",
    is_updated: false,
    status: 'original',
    created_at: "2024-01-20T14:30:00Z",
    updated_at: "2024-01-20T14:30:00Z",
  },
  {
    id: 2,
    title: "Building Effective Chatbots: A Complete Guide",
    content: "Creating a chatbot that truly helps your customers requires careful planning and execution. This guide covers everything from conversation design to natural language processing implementation.\n\n## Understanding User Intent\n\nThe foundation of any good chatbot is its ability to understand what users want. This involves:\n\n- Training on diverse conversation samples\n- Implementing intent classification\n- Handling edge cases gracefully\n\n## Designing Conversation Flows\n\nMap out common user journeys and design flows that feel natural and helpful. Remember that the goal is to solve problems, not to show off technology.",
    excerpt: "Creating a chatbot that truly helps your customers requires careful planning...",
    url: "https://beyondchats.com/blogs/building-effective-chatbots",
    author: "BeyondChats Team",
    published_at: "2024-01-10T09:00:00Z",
    scraped_at: "2024-01-20T14:30:00Z",
    is_updated: true,
    original_article_id: 2,
    references: [
      "https://example.com/chatbot-best-practices",
      "https://example.com/nlp-guide"
    ],
    status: 'updated',
    created_at: "2024-01-20T14:30:00Z",
    updated_at: "2024-01-21T10:15:00Z",
  },
  {
    id: 3,
    title: "The Future of Conversational AI",
    content: "Conversational AI is evolving rapidly. From GPT-4 to specialized domain models, the landscape is changing how businesses interact with customers.\n\n## Emerging Technologies\n\n### Large Language Models\nLLMs are becoming more accessible and can be fine-tuned for specific use cases.\n\n### Multimodal AI\nThe ability to process text, images, and voice simultaneously is opening new possibilities.\n\n### Emotional Intelligence\nAI systems are getting better at detecting and responding to emotional cues.",
    excerpt: "Conversational AI is evolving rapidly. From GPT-4 to specialized domain models...",
    url: "https://beyondchats.com/blogs/future-conversational-ai",
    author: "BeyondChats Team",
    published_at: "2024-01-05T11:00:00Z",
    scraped_at: "2024-01-20T14:30:00Z",
    is_updated: false,
    status: 'processing',
    created_at: "2024-01-20T14:30:00Z",
    updated_at: "2024-01-20T14:30:00Z",
  },
  {
    id: 4,
    title: "Measuring Chatbot Success: Key Metrics",
    content: "How do you know if your chatbot is performing well? This article explores the essential metrics every team should track.\n\n## Core Metrics\n\n1. **Resolution Rate**: Percentage of queries resolved without human intervention\n2. **Average Handle Time**: How long it takes to resolve an issue\n3. **Customer Satisfaction**: Post-interaction ratings\n4. **Containment Rate**: Queries that don't escalate to human agents\n\n## Advanced Analytics\n\nBeyond basic metrics, consider tracking conversation quality scores and user sentiment over time.",
    excerpt: "How do you know if your chatbot is performing well? This article explores...",
    url: "https://beyondchats.com/blogs/chatbot-metrics",
    author: "BeyondChats Team",
    published_at: "2024-01-02T08:00:00Z",
    scraped_at: "2024-01-20T14:30:00Z",
    is_updated: false,
    status: 'original',
    created_at: "2024-01-20T14:30:00Z",
    updated_at: "2024-01-20T14:30:00Z",
  },
  {
    id: 5,
    title: "Integrating Chatbots with Your CRM",
    content: "A chatbot is most powerful when connected to your customer data. Learn how to integrate chatbots with popular CRM platforms.\n\n## Why Integration Matters\n\nWhen your chatbot has access to customer history, it can:\n- Personalize responses\n- Access order status\n- Update customer records\n- Trigger automated workflows\n\n## Popular Integrations\n\n### Salesforce\nConnect via REST API or use pre-built connectors.\n\n### HubSpot\nNative integrations available with webhook support.\n\n### Zendesk\nSeamless ticket creation and status updates.",
    excerpt: "A chatbot is most powerful when connected to your customer data...",
    url: "https://beyondchats.com/blogs/chatbot-crm-integration",
    author: "BeyondChats Team",
    published_at: "2023-12-28T14:00:00Z",
    scraped_at: "2024-01-20T14:30:00Z",
    is_updated: false,
    status: 'original',
    created_at: "2024-01-20T14:30:00Z",
    updated_at: "2024-01-20T14:30:00Z",
  },
];
