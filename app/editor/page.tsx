import CodeEditor from "@/components/editor/CodeEditor";
import AppShell from "@/components/ui/AppShell";


export default function EditorPage() {
    return (
        <AppShell>
            {/* Main Container tailored for full-screen editor */}
            <div className="h-[calc(100vh-5rem)] flex flex-col bg-black">
                <CodeEditor />
            </div>
        </AppShell>
    );
}