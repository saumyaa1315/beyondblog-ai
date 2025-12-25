import { ArrowRight } from 'lucide-react';
import { Article } from '@/types/article';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ArticleComparisonProps {
  original: Article;
  updated: Article;
}

export function ArticleComparison({ original, updated }: ArticleComparisonProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
      <Card className="border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">Original Article</CardTitle>
            <Badge variant="outline" className="bg-secondary">Original</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="font-semibold mb-4">{original.title}</h3>
          <ScrollArea className="h-[400px] pr-4">
            <div className="prose-article text-sm text-muted-foreground">
              {original.content.split('\n').map((p, i) => (
                p.trim() ? <p key={i} className="mb-3">{p}</p> : <div key={i} className="h-2" />
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="hidden lg:flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <ArrowRight className="h-8 w-8 text-primary" />
          <span className="text-xs">LLM Enhanced</span>
        </div>
      </div>

      <Card className="border-primary/20 bg-gradient-card lg:col-start-2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-medium">Updated Article</CardTitle>
            <Badge variant="outline" className="bg-success/10 text-success border-success/20">
              Enhanced
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <h3 className="font-semibold mb-4">{updated.title}</h3>
          <ScrollArea className="h-[400px] pr-4">
            <div className="prose-article text-sm">
              {updated.content.split('\n').map((p, i) => (
                p.trim() ? <p key={i} className="mb-3">{p}</p> : <div key={i} className="h-2" />
              ))}
            </div>
            {updated.references && updated.references.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs font-medium mb-2">References:</p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {updated.references.map((ref, i) => (
                    <li key={i}>
                      <a href={ref} className="text-primary hover:underline">{ref}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
