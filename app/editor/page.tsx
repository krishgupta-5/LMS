import CodeEditor from '@/components/editor/CodeEditor';
import AppShell from '@/components/ui/AppShell';

export default function EditorPage() {
  return (
    <AppShell>
      {/* CHANGES MADE:
        1. pt-[65px]: Adds padding to the top equal to Navbar height so content isn't hidden.
        2. h-screen: Forces the container to be the height of the viewport.
        3. overflow-hidden: Ensures no scrollbars appear on the window itself.
      */}
      <div className="h-screen pt-[65px] flex flex-col bg-black overflow-hidden">
        <CodeEditor />
      </div>
    </AppShell>
  );
}
