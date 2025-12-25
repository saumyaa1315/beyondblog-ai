import { formatDistanceToNow, format } from 'date-fns';
import { ExternalLink, Calendar, User, Link2, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import { Article } from '@/types/article';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ArticleDetailProps {
  article: Article;
  updatedVersion?: Article;
  onBack: () => void;
  onTriggerUpdate?: (articleId: number) => void;
}

export function ArticleDetail({ article, updatedVersion, onBack, onTriggerUpdate }: ArticleDetailProps) {
  const displayArticle = updatedVersion || article;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        {article.status === 'original' && onTriggerUpdate && (
          <Button 
            variant="gradient" 
            size="sm" 
            onClick={() => onTriggerUpdate(article.id)}
            className="ml-auto"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Update with LLM
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className={article.is_updated ? "bg-success/10 text-success border-success/20" : "bg-secondary"}>
                {article.is_updated ? (
                  <>
                    <CheckCircle className="h-3 w-3 mr-1" />
                    LLM Enhanced
                  </>
                ) : (
                  'Original'
                )}
              </Badge>
              {article.status === 'processing' && (
                <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                  <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  Processing
                </Badge>
              )}
            </div>
            
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">
              {displayArticle.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {article.author && (
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  <span>{article.author}</span>
                </div>
              )}
              {article.published_at && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{format(new Date(article.published_at), 'MMM d, yyyy')}</span>
                </div>
              )}
              <Button variant="link" size="sm" className="h-auto p-0 text-primary" asChild>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  View Original
                </a>
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <Separator className="mb-6" />
          
          <div className="prose-article max-w-none">
            {displayArticle.content.split('\n').map((paragraph, index) => {
              if (paragraph.startsWith('## ')) {
                return (
                  <h2 key={index} className="text-xl font-semibold mb-3 mt-6 first:mt-0">
                    {paragraph.replace('## ', '')}
                  </h2>
                );
              }
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={index} className="text-lg font-semibold mb-2 mt-4">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
                return (
                  <li key={index} className="ml-4 mb-1 list-disc">
                    {paragraph.replace(/^[-*] /, '')}
                  </li>
                );
              }
              if (paragraph.match(/^\d+\. /)) {
                return (
                  <li key={index} className="ml-4 mb-1 list-decimal">
                    {paragraph.replace(/^\d+\. /, '')}
                  </li>
                );
              }
              if (paragraph.trim() === '') {
                return <div key={index} className="h-4" />;
              }
              return (
                <p key={index} className="mb-4 leading-relaxed">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {displayArticle.references && displayArticle.references.length > 0 && (
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Link2 className="h-5 w-5 text-primary" />
                References
              </h3>
              <ul className="space-y-2">
                {displayArticle.references.map((ref, index) => (
                  <li key={index}>
                    <a 
                      href={ref} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {ref}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-xs text-muted-foreground text-center">
        Last updated: {formatDistanceToNow(new Date(displayArticle.updated_at), { addSuffix: true })}
      </div>
    </div>
  );
}
