type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_circle_at_15%_5%,hsl(var(--primary)/0.14),transparent_55%),radial-gradient(700px_circle_at_85%_10%,hsl(var(--accent)/0.12),transparent_55%),radial-gradient(900px_circle_at_50%_100%,hsl(var(--muted)/0.10),transparent_60%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)] bg-[linear-gradient(to_right,hsl(var(--border)/0.35)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.35)_1px,transparent_1px)] bg-[size:72px_72px]"
        aria-hidden="true"
      />
      <main className="relative z-10 py-10 sm:py-12">
        {children}
      </main>
    </div>
  );
}
