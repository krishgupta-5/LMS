type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="py-10 sm:py-12">
        {children}
      </main>
    </div>
  );
}
