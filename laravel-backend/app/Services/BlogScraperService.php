<?php

namespace App\Services;

use App\Models\Article;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\DomCrawler\Crawler;

class BlogScraperService
{
    protected string $blogUrl;

    public function __construct()
    {
        $this->blogUrl = config('services.beyondchats.blog_url', 'https://beyondchats.com/blogs/');
    }

    /**
     * Scrape the oldest N blog posts from BeyondChats.
     */
    public function scrapeOldestBlogPosts(int $count = 5): array
    {
        $blogLinks = $this->getBlogLinks();
        
        // Get the oldest posts (last N in the list, assuming newest first)
        $oldestLinks = array_slice($blogLinks, -$count);
        
        $articles = [];
        
        foreach ($oldestLinks as $link) {
            try {
                $article = $this->scrapeBlogPost($link);
                if ($article) {
                    $articles[] = $article;
                }
            } catch (\Exception $e) {
                Log::error("Failed to scrape {$link}: " . $e->getMessage());
            }
        }
        
        return $articles;
    }

    /**
     * Get all blog post links from the blog listing page.
     */
    protected function getBlogLinks(): array
    {
        $response = Http::timeout(30)->get($this->blogUrl);
        
        if (!$response->successful()) {
            throw new \Exception('Failed to fetch blog listing page');
        }
        
        $crawler = new Crawler($response->body());
        
        $links = $crawler->filter('a[href*="/blogs/"]')->each(function (Crawler $node) {
            return $node->attr('href');
        });
        
        // Filter and deduplicate
        $links = array_unique(array_filter($links, function ($link) {
            return $link !== $this->blogUrl && 
                   strpos($link, '/blogs/') !== false &&
                   $link !== 'https://beyondchats.com/blogs/';
        }));
        
        return array_values($links);
    }

    /**
     * Scrape a single blog post.
     */
    protected function scrapeBlogPost(string $url): ?Article
    {
        // Check if already scraped
        $existing = Article::where('url', $url)->first();
        if ($existing) {
            return $existing;
        }
        
        $response = Http::timeout(30)->get($url);
        
        if (!$response->successful()) {
            throw new \Exception("Failed to fetch blog post: {$url}");
        }
        
        $crawler = new Crawler($response->body());
        
        // Extract content - adjust selectors based on actual site structure
        $title = $this->extractText($crawler, 'h1, .post-title, .entry-title, article h1');
        $content = $this->extractContent($crawler);
        $author = $this->extractText($crawler, '.author-name, .post-author, [rel="author"]');
        $publishedAt = $this->extractDate($crawler);
        
        if (!$title || !$content) {
            Log::warning("Could not extract title or content from: {$url}");
            return null;
        }
        
        return Article::create([
            'title' => $title,
            'content' => $content,
            'excerpt' => substr(strip_tags($content), 0, 150) . '...',
            'url' => $url,
            'author' => $author ?: 'BeyondChats Team',
            'published_at' => $publishedAt,
            'scraped_at' => now(),
            'status' => 'original',
        ]);
    }

    /**
     * Extract text from first matching element.
     */
    protected function extractText(Crawler $crawler, string $selector): ?string
    {
        try {
            $node = $crawler->filter($selector)->first();
            return $node->count() ? trim($node->text()) : null;
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Extract main content from the page.
     */
    protected function extractContent(Crawler $crawler): ?string
    {
        $selectors = [
            'article .entry-content',
            '.post-content',
            '.blog-content',
            'article .content',
            '.article-body',
            'main article',
        ];
        
        foreach ($selectors as $selector) {
            try {
                $node = $crawler->filter($selector)->first();
                if ($node->count()) {
                    return trim($node->html());
                }
            } catch (\Exception $e) {
                continue;
            }
        }
        
        return null;
    }

    /**
     * Extract publication date.
     */
    protected function extractDate(Crawler $crawler): ?\DateTime
    {
        $selectors = [
            'time[datetime]',
            '.post-date',
            '.published-date',
            '[itemprop="datePublished"]',
        ];
        
        foreach ($selectors as $selector) {
            try {
                $node = $crawler->filter($selector)->first();
                if ($node->count()) {
                    $dateStr = $node->attr('datetime') ?: $node->text();
                    return new \DateTime($dateStr);
                }
            } catch (\Exception $e) {
                continue;
            }
        }
        
        return null;
    }
}
