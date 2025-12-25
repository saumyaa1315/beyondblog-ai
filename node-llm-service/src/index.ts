import 'dotenv/config';
import express from 'express';
import cron from 'node-cron';
import { getLatestArticle, getProcessingArticles, createEnhancedArticle, updateArticleStatus } from './services/apiService';
import { searchGoogle, scrapeArticle } from './services/searchService';
import { enhanceArticle } from './services/llmService';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manual trigger endpoint
app.post('/process-article/:id', async (req, res) => {
  const articleId = parseInt(req.params.id);
  
  try {
    const result = await processArticle(articleId);
    res.json(result);
  } catch (error) {
    console.error('Processing failed:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Processing failed' 
    });
  }
});

// Process latest article endpoint
app.post('/process-latest', async (req, res) => {
  try {
    const latest = await getLatestArticle();
    if (!latest) {
      return res.status(404).json({ error: 'No articles found' });
    }
    
    const result = await processArticle(latest.id);
    res.json(result);
  } catch (error) {
    console.error('Processing failed:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Processing failed' 
    });
  }
});

/**
 * Main article processing function
 */
async function processArticle(articleId: number) {
  console.log(`Processing article ID: ${articleId}`);
  
  // 1. Fetch article from Laravel API
  const article = await getLatestArticle();
  if (!article) {
    throw new Error(`Article ${articleId} not found`);
  }

  console.log(`Found article: ${article.title}`);

  // 2. Update status to processing
  await updateArticleStatus(articleId, 'processing');

  try {
    // 3. Search Google for related articles
    console.log(`Searching for: ${article.title}`);
    const searchResults = await searchGoogle(article.title, 2);
    console.log(`Found ${searchResults.length} search results`);

    // 4. Scrape content from search results
    const competitorArticles = [];
    for (const result of searchResults) {
      console.log(`Scraping: ${result.link}`);
      const scraped = await scrapeArticle(result.link);
      if (scraped) {
        competitorArticles.push(scraped);
      }
    }
    console.log(`Successfully scraped ${competitorArticles.length} articles`);

    // 5. Enhance with LLM
    console.log('Enhancing article with LLM...');
    const enhanced = await enhanceArticle(
      { title: article.title, content: article.content },
      competitorArticles
    );

    // 6. Create enhanced article via API
    console.log('Saving enhanced article...');
    const savedArticle = await createEnhancedArticle(
      articleId,
      enhanced.title,
      enhanced.content,
      enhanced.references
    );

    if (!savedArticle) {
      throw new Error('Failed to save enhanced article');
    }

    console.log(`Successfully enhanced article: ${savedArticle.id}`);

    return {
      success: true,
      originalId: articleId,
      enhancedId: savedArticle.id,
      title: enhanced.title,
      referencesCount: enhanced.references.length,
    };
  } catch (error) {
    await updateArticleStatus(articleId, 'error');
    throw error;
  }
}

/**
 * Background job to process pending articles
 */
async function processQueue() {
  console.log('Checking for articles to process...');
  
  const pendingArticles = await getProcessingArticles();
  console.log(`Found ${pendingArticles.length} pending articles`);

  for (const article of pendingArticles) {
    try {
      await processArticle(article.id);
    } catch (error) {
      console.error(`Failed to process article ${article.id}:`, error);
    }
  }
}

// Schedule job to run every 5 minutes
cron.schedule('*/5 * * * *', () => {
  processQueue().catch(console.error);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Node.js LLM Service running on port ${PORT}`);
  console.log(`📡 Laravel API: ${process.env.LARAVEL_API_URL || 'http://localhost:8000/api'}`);
  console.log(`🔄 Background processing scheduled every 5 minutes`);
});
