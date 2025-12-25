import OpenAI from 'openai';

const LLM_PROVIDER = process.env.LLM_PROVIDER || 'openai';
const LLM_API_KEY = process.env.LLM_API_KEY;

interface Article {
  title: string;
  content: string;
  url?: string;
}

interface EnhancedArticle {
  title: string;
  content: string;
  references: string[];
}

/**
 * Enhance an article using LLM based on competitor articles
 */
export async function enhanceArticle(
  originalArticle: Article,
  competitorArticles: Article[]
): Promise<EnhancedArticle> {
  if (!LLM_API_KEY) {
    console.warn('LLM API key not configured, returning mock enhancement');
    return mockEnhancement(originalArticle, competitorArticles);
  }

  const openai = new OpenAI({ apiKey: LLM_API_KEY });

  const systemPrompt = `You are an expert content strategist and SEO specialist. Your task is to enhance a blog article to better compete with top-ranking articles while maintaining the original message and brand voice.

Guidelines:
1. Analyze the style, format, and structure of the top-ranking articles
2. Rewrite the original article to match the successful patterns while keeping its unique insights
3. Improve readability with better headings, bullet points, and formatting
4. Add relevant examples and data points where appropriate
5. Ensure the content is comprehensive yet concise
6. Maintain a professional, authoritative tone`;

  const userPrompt = `Original Article:
Title: ${originalArticle.title}
Content: ${originalArticle.content}

---

Top Ranking Competitor Articles:

${competitorArticles.map((article, i) => `
Competitor ${i + 1}: ${article.title}
URL: ${article.url || 'N/A'}
Content Preview: ${article.content.substring(0, 1500)}...
`).join('\n---\n')}

---

Please rewrite the original article to match the quality and format of the top-ranking articles. Return your response in the following JSON format:
{
  "title": "Enhanced title",
  "content": "Full enhanced article content with markdown formatting"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4000,
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      title: result.title || originalArticle.title,
      content: result.content || originalArticle.content,
      references: competitorArticles
        .filter(a => a.url)
        .map(a => a.url as string),
    };
  } catch (error) {
    console.error('LLM enhancement failed:', error);
    throw error;
  }
}

/**
 * Mock enhancement for development without API key
 */
function mockEnhancement(
  original: Article,
  competitors: Article[]
): EnhancedArticle {
  return {
    title: `[Enhanced] ${original.title}`,
    content: `# ${original.title}

## Introduction

${original.content}

## Key Takeaways

Based on analysis of top-performing content in this space, here are the essential points:

- **Best Practice 1**: Implement structured approaches for optimal results
- **Best Practice 2**: Focus on user experience and value delivery
- **Best Practice 3**: Continuously iterate and improve based on data

## Conclusion

This enhanced version incorporates insights from leading industry sources to provide you with the most comprehensive and actionable information.

---
*This article has been enhanced using AI-powered analysis of top-ranking content.*`,
    references: competitors.filter(a => a.url).map(a => a.url as string),
  };
}
