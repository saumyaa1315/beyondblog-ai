<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Services\BlogScraperService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ArticleController extends Controller
{
    protected BlogScraperService $scraperService;

    public function __construct(BlogScraperService $scraperService)
    {
        $this->scraperService = $scraperService;
    }

    /**
     * Display a listing of articles.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = $request->get('per_page', 10);
        
        $articles = Article::query()
            ->orderBy('scraped_at', 'desc')
            ->paginate($perPage);

        return response()->json($articles);
    }

    /**
     * Store a newly created article.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:500',
            'content' => 'required|string',
            'excerpt' => 'nullable|string|max:500',
            'url' => 'required|url|unique:articles,url',
            'author' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
            'is_updated' => 'boolean',
            'original_article_id' => 'nullable|exists:articles,id',
            'references' => 'nullable|array',
            'status' => 'in:original,processing,updated,error',
        ]);

        $article = Article::create($validated);

        return response()->json($article, 201);
    }

    /**
     * Display the specified article.
     */
    public function show(Article $article): JsonResponse
    {
        return response()->json($article);
    }

    /**
     * Update the specified article.
     */
    public function update(Request $request, Article $article): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:500',
            'content' => 'sometimes|string',
            'excerpt' => 'nullable|string|max:500',
            'url' => 'sometimes|url|unique:articles,url,' . $article->id,
            'author' => 'nullable|string|max:255',
            'published_at' => 'nullable|date',
            'is_updated' => 'boolean',
            'original_article_id' => 'nullable|exists:articles,id',
            'references' => 'nullable|array',
            'status' => 'in:original,processing,updated,error',
        ]);

        $article->update($validated);

        return response()->json($article);
    }

    /**
     * Remove the specified article.
     */
    public function destroy(Article $article): JsonResponse
    {
        $article->delete();

        return response()->json(['message' => 'Article deleted successfully']);
    }

    /**
     * Scrape blog posts from BeyondChats.
     */
    public function scrape(): JsonResponse
    {
        try {
            $articles = $this->scraperService->scrapeOldestBlogPosts(5);
            
            return response()->json([
                'success' => true,
                'message' => 'Successfully scraped ' . count($articles) . ' articles',
                'data' => $articles,
            ]);
        } catch (\Exception $e) {
            Log::error('Scraping failed: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'error' => 'Failed to scrape blog posts: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Trigger LLM update for an article.
     */
    public function triggerLlmUpdate(Article $article): JsonResponse
    {
        // Update status to processing
        $article->update(['status' => 'processing']);

        // In production, this would dispatch a job to the Node.js service
        // For now, we just update the status
        
        return response()->json([
            'success' => true,
            'message' => 'LLM update triggered for article: ' . $article->title,
            'data' => $article,
        ]);
    }

    /**
     * Get article comparison (original vs updated).
     */
    public function comparison(Article $article): JsonResponse
    {
        $original = $article->original_article_id 
            ? $article->originalArticle 
            : $article;
            
        $updated = $original->updatedVersion;

        return response()->json([
            'original' => $original,
            'updated' => $updated,
        ]);
    }
}
