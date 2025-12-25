import { useState, useMemo } from 'react';
import { Newspaper, CheckCircle, RefreshCw, AlertTriangle, FileText } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ArticleList } from '@/components/articles/ArticleList';
import { ArticleDetail } from '@/components/articles/ArticleDetail';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ArchitectureDiagram } from '@/components/dashboard/ArchitectureDiagram';
import { Article } from '@/types/article';
import { mockArticles } from '@/lib/api';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

export default function Index() {
  const [articles, setArticles] = useState<Article[]>(mockArticles);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const stats = useMemo(() => {
    const total = articles.length;
    const original = articles.filter(a => a.status === 'original').length;
    const updated = articles.filter(a => a.status === 'updated').length;
    const processing = articles.filter(a => a.status === 'processing').length;
    
    return { total, original, updated, processing };
  }, [articles]);

  const handleScrape = async () => {
    setIsLoading(true);
    toast({
      title: "Scraping initiated",
      description: "Fetching latest blog posts from BeyondChats...",
    });
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Scraping complete",
        description: `Found ${articles.length} articles`,
      });
    }, 2000);
  };

  const handleTriggerUpdate = (articleId: number) => {
    setArticles(prev => 
      prev.map(a => 
        a.id === articleId 
          ? { ...a, status: 'processing' as const }
          : a
      )
    );
    
    toast({
      title: "LLM update triggered",
      description: "Processing article with AI enhancement...",
    });

    // Simulate LLM processing
    setTimeout(() => {
      setArticles(prev =>
        prev.map(a =>
          a.id === articleId
            ? {
                ...a,
                status: 'updated' as const,
                is_updated: true,
                references: [
                  'https://example.com/related-article-1',
                  'https://example.com/related-article-2',
                ],
                updated_at: new Date().toISOString(),
              }
            : a
        )
      );
      
      toast({
        title: "Article updated",
        description: "LLM enhancement complete with references added",
      });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex flex-col">
      <Header />
      
      <main className="flex-1 container px-4 py-8 md:px-6">
        {/* Hero Section */}
        <section className="mb-8 animate-fade-in">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Article Manager
            </h1>
            <p className="text-muted-foreground text-lg">
              Scrape, enhance, and manage blog articles with AI-powered content optimization.
            </p>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Articles"
            value={stats.total}
            description="Scraped from BeyondChats"
            icon={Newspaper}
            variant="primary"
          />
          <StatsCard
            title="Original"
            value={stats.original}
            description="Pending enhancement"
            icon={FileText}
            variant="default"
          />
          <StatsCard
            title="LLM Enhanced"
            value={stats.updated}
            description="AI-optimized content"
            icon={CheckCircle}
            variant="success"
          />
          <StatsCard
            title="Processing"
            value={stats.processing}
            description="Currently updating"
            icon={RefreshCw}
            variant="warning"
          />
        </section>

        {/* Main Content */}
        <Tabs defaultValue="articles" className="space-y-6">
          <TabsList>
            <TabsTrigger value="articles">Articles</TabsTrigger>
            <TabsTrigger value="architecture">Architecture</TabsTrigger>
          </TabsList>

          <TabsContent value="articles" className="space-y-6">
            {selectedArticle ? (
              <ArticleDetail
                article={selectedArticle}
                updatedVersion={
                  selectedArticle.is_updated 
                    ? selectedArticle 
                    : articles.find(a => a.original_article_id === selectedArticle.id)
                }
                onBack={() => setSelectedArticle(null)}
                onTriggerUpdate={handleTriggerUpdate}
              />
            ) : (
              <ArticleList
                articles={articles}
                selectedArticle={selectedArticle}
                onSelectArticle={setSelectedArticle}
                onTriggerUpdate={handleTriggerUpdate}
                onScrape={handleScrape}
                isLoading={isLoading}
              />
            )}
          </TabsContent>

          <TabsContent value="architecture">
            <ArchitectureDiagram />
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
