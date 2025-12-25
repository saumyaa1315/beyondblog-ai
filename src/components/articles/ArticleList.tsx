import { useState } from 'react';
import { Search, Filter, RefreshCw, Newspaper } from 'lucide-react';
import { Article } from '@/types/article';
import { ArticleCard } from './ArticleCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ArticleListProps {
  articles: Article[];
  selectedArticle: Article | null;
  onSelectArticle: (article: Article) => void;
  onTriggerUpdate?: (articleId: number) => void;
  onScrape?: () => void;
  isLoading?: boolean;
}

export function ArticleList({ 
  articles, 
  selectedArticle, 
  onSelectArticle, 
  onTriggerUpdate,
  onScrape,
  isLoading 
}: ArticleListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || article.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="original">Original</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="updated">Updated</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
          {onScrape && (
            <Button 
              variant="gradient" 
              onClick={onScrape}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Scrape Blogs
            </Button>
          )}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
            <Newspaper className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-1">No articles found</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {searchQuery || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Click "Scrape Blogs" to fetch articles from BeyondChats'
            }
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredArticles.map((article, index) => (
            <div 
              key={article.id} 
              className="animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <ArticleCard
                article={article}
                onSelect={onSelectArticle}
                onTriggerUpdate={onTriggerUpdate}
                isSelected={selectedArticle?.id === article.id}
              />
            </div>
          ))}
        </div>
      )}

      <div className="text-sm text-muted-foreground text-center">
        Showing {filteredArticles.length} of {articles.length} articles
      </div>
    </div>
  );
}
