import { Database, Server, Globe, Cpu, ArrowRight, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ArchitectureDiagram() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">System Architecture</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Flow diagram */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            {/* BeyondChats Blog */}
            <div className="flex flex-col items-center p-4 rounded-lg bg-secondary/50 border border-border">
              <Globe className="h-8 w-8 text-primary mb-2" />
              <span className="text-sm font-medium text-center">BeyondChats Blog</span>
              <span className="text-xs text-muted-foreground">Source</span>
            </div>

            <ArrowRight className="hidden md:block h-6 w-6 text-muted-foreground mx-auto" />
            <ArrowDown className="md:hidden h-6 w-6 text-muted-foreground mx-auto" />

            {/* Laravel Backend */}
            <div className="flex flex-col items-center p-4 rounded-lg bg-primary/10 border border-primary/20">
              <Server className="h-8 w-8 text-primary mb-2" />
              <span className="text-sm font-medium text-center">Laravel Backend</span>
              <span className="text-xs text-muted-foreground">Scrape & CRUD API</span>
            </div>

            <ArrowRight className="hidden md:block h-6 w-6 text-muted-foreground mx-auto" />
            <ArrowDown className="md:hidden h-6 w-6 text-muted-foreground mx-auto" />

            {/* Node.js LLM Service */}
            <div className="flex flex-col items-center p-4 rounded-lg bg-success/10 border border-success/20">
              <Cpu className="h-8 w-8 text-success mb-2" />
              <span className="text-sm font-medium text-center">Node.js Service</span>
              <span className="text-xs text-muted-foreground">LLM Processing</span>
            </div>

            <ArrowRight className="hidden md:block h-6 w-6 text-muted-foreground mx-auto" />
            <ArrowDown className="md:hidden h-6 w-6 text-muted-foreground mx-auto" />

            {/* Database */}
            <div className="flex flex-col items-center p-4 rounded-lg bg-warning/10 border border-warning/20">
              <Database className="h-8 w-8 text-warning mb-2" />
              <span className="text-sm font-medium text-center">MySQL Database</span>
              <span className="text-xs text-muted-foreground">Storage</span>
            </div>
          </div>

          {/* Data flow description */}
          <div className="mt-6 p-4 rounded-lg bg-secondary/30 border border-border">
            <h4 className="font-medium mb-2 text-sm">Data Flow:</h4>
            <ol className="text-xs text-muted-foreground space-y-1">
              <li>1. Laravel scrapes blog posts from BeyondChats</li>
              <li>2. Articles stored in MySQL database</li>
              <li>3. Node.js fetches latest article via API</li>
              <li>4. Google search finds related content</li>
              <li>5. LLM rewrites article with references</li>
              <li>6. Updated article published via Laravel API</li>
              <li>7. React frontend displays all articles</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
