import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, RefreshCw, CheckCircle, AlertCircle, Clock, ChevronRight } from 'lucide-react';
import { Article } from '@/types/article';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ArticleCardProps {
  article: Article;
  onSelect: (article: Article) => void;
  onTriggerUpdate?: (articleId: number) => void;
  isSelected?: boolean;
}

const statusConfig = {
  original: {
    icon: Clock,
    label: 'Original',
    className: 'bg-secondary text-secondary-foreground',
  },
  processing: {
    icon: RefreshCw,
    label: 'Processing',
    className: 'bg-warning/10 text-warning border-warning/20',
  },
  updated: {
    icon: CheckCircle,
    label: 'Updated',
    className: 'bg-success/10 text-success border-success/20',
  },
  error: {
    icon: AlertCircle,
    label: 'Error',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
};

export function ArticleCard({ article, onSelect, onTriggerUpdate, isSelected }: ArticleCardProps) {
  const status = statusConfig[article.status];
  const StatusIcon = status.icon;

  return (
    <Card 
      className={cn(
        "group cursor-pointer transition-all duration-200 hover:shadow-card-hover hover:border-primary/20",
        isSelected && "ring-2 ring-primary border-primary/30 shadow-card-hover"
      )}
      onClick={() => onSelect(article)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {article.title}
            </h3>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant="outline" className={cn("text-xs", status.className)}>
                <StatusIcon className={cn("h-3 w-3 mr-1", article.status === 'processing' && "animate-spin")} />
                {status.label}
              </Badge>
              {article.is_updated && (
                <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                  LLM Enhanced
                </Badge>
              )}
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {article.excerpt || article.content.substring(0, 150) + '...'}
        </p>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {article.published_at 
              ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
              : 'No date'
            }
          </span>
          <div className="flex items-center gap-2">
            {article.status === 'original' && onTriggerUpdate && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onTriggerUpdate(article.id);
                }}
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Update with LLM
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                window.open(article.url, '_blank');
              }}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Source
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
