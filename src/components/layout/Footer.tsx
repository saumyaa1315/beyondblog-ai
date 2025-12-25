export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container flex flex-col items-center justify-between gap-4 py-6 px-4 md:flex-row md:px-6">
        <p className="text-sm text-muted-foreground">
          Built for BeyondChats Assignment
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>Laravel + Node.js + React</span>
          <span className="hidden md:inline">•</span>
          <span className="hidden md:inline">Monorepo Architecture</span>
        </div>
      </div>
    </footer>
  );
}
