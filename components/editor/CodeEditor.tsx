"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { EditorView } from "@codemirror/view";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { rust } from "@codemirror/lang-rust";
import { php } from "@codemirror/lang-php";
import {
    Play, Save, Trash2, FileCode, Terminal,
    Loader2, Code2, ChevronDown,
    Plus, RefreshCw, Keyboard,
    PanelRightClose, PanelRightOpen, FileText,
    GripVertical, Box, Cpu
} from "lucide-react";
import { executeCode, saveSnippet, getUserSnippets, deleteSnippet, LANGUAGE_VERSIONS, CodeSnippet } from "@/services/codeEditor.service";
import { useAuthGuard } from "@/lib/useAuthGuard";

// --- STARTER TEMPLATES ---
const STARTER_CODE: Record<string, string> = {
    javascript: `// JavaScript Starter\n// Type your input in the "Input" box below\nconst fs = require('fs');\nconst stdin = fs.readFileSync(0, 'utf-8');\nconst name = stdin.trim() || "World";\n\nconsole.log("Hello, " + name + "!");`,
    python: `# Python Starter\n# Type your input in the "Input" box below\nimport sys\n\ntry:\n    name = sys.stdin.read().strip()\n    if not name: name = "World"\nexcept:\n    name = "World"\n\nprint(f"Hello, {name}!")`,
    java: `// Java Starter\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        String name = "World";\n        if(scanner.hasNext()) {\n            name = scanner.next();\n        }\n        System.out.println("Hello, " + name + "!");\n    }\n}`,
    cpp: `// C++ Starter\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    if (cin >> name) {\n        cout << "Hello, " << name << "!" << endl;\n    } else {\n        cout << "Hello, World!" << endl;\n    }\n    return 0;\n}`,
    c: `#include <stdio.h>\nint main() { printf("Hello World"); return 0; }`,
    typescript: `console.log("Hello TypeScript");`,
    go: `package main\nimport "fmt"\nfunc main() { fmt.Println("Hello Go") }`,
    rust: `fn main() { println!("Hello Rust"); }`,
    php: `<?php echo "Hello PHP"; ?>`
};

export default function CodeEditor() {
    const user = useAuthGuard();

    // --- STATE ---
    const [language, setLanguage] = useState("javascript");
    const [code, setCode] = useState(STARTER_CODE["javascript"]);
    const [stdin, setStdin] = useState("");
    const [output, setOutput] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [snippets, setSnippets] = useState<CodeSnippet[]>([]);

    // --- LAYOUT ---
    const [isMobile, setIsMobile] = useState(false);
    const [mobileTab, setMobileTab] = useState<'explorer' | 'code' | 'output' | 'input'>('code');
    const [explorerWidth, setExplorerWidth] = useState(240);
    const [ioWidth, setIoWidth] = useState(320);
    const [inputHeight, setInputHeight] = useState(180);
    const [isExplorerOpen, setIsExplorerOpen] = useState(true);
    const [isIoOpen, setIsIoOpen] = useState(true);
    const [resizing, setResizing] = useState<null | 'explorer' | 'io' | 'input'>(null);

    // --- EFFECTS ---
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 1024);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        if (user) refreshSnippets();
        return () => window.removeEventListener('resize', checkMobile);
    }, [user]);

    const refreshSnippets = async () => {
        if (user) {
            const data = await getUserSnippets(user.uid);
            setSnippets(data);
        }
    };

    // --- PURE BLACK THEME OVERRIDE ---
    const customTheme = EditorView.theme({
        "&": {
            backgroundColor: "#000000 !important", // ✅ Pure Black
            height: "100%"
        },
        ".cm-gutters": {
            backgroundColor: "#000000 !important", // ✅ Pure Black Gutter
            borderRight: "1px solid #1a1a1a"
        },
        ".cm-scroller": {
            overflow: "auto !important"
        },
        ".cm-content": {
            paddingBottom: "20px"
        },
        ".cm-activeLine, .cm-activeLineGutter": {
            backgroundColor: "#111111 !important"
        }
    }, { dark: true });

    const extensions = useMemo(() => {
        const langExt = [];
        switch (language) {
            case "javascript": langExt.push(javascript({ jsx: true })); break;
            case "typescript": langExt.push(javascript({ typescript: true })); break;
            case "python": langExt.push(python()); break;
            case "cpp": langExt.push(cpp()); break;
            case "c": langExt.push(cpp()); break;
            case "java": langExt.push(java()); break;
            case "rust": langExt.push(rust()); break;
            case "php": langExt.push(php()); break;
        }
        return [customTheme, ...langExt];
    }, [language]);

    // --- RESIZING ---
    const startResize = (type: 'explorer' | 'io' | 'input') => (e: React.MouseEvent) => { e.preventDefault(); setResizing(type); };
    const handleResize = useCallback((e: MouseEvent) => {
        if (!resizing) return;
        if (resizing === 'explorer') setExplorerWidth(Math.max(150, Math.min(e.clientX, 500)));
        else if (resizing === 'io') setIoWidth(Math.max(200, Math.min(window.innerWidth - e.clientX, 800)));
        else if (resizing === 'input') {
            const ioPanel = document.getElementById('io-panel');
            if (ioPanel) setInputHeight(Math.max(100, Math.min(ioPanel.getBoundingClientRect().bottom - e.clientY, ioPanel.getBoundingClientRect().height - 100)));
        }
    }, [resizing]);

    useEffect(() => {
        if (resizing) {
            window.addEventListener("mousemove", handleResize);
            window.addEventListener("mouseup", () => setResizing(null));
            document.body.style.cursor = resizing === 'input' ? 'row-resize' : 'col-resize';
        } else {
            document.body.style.cursor = 'default';
        }
        return () => {
            window.removeEventListener("mousemove", handleResize);
            window.removeEventListener("mouseup", () => setResizing(null));
        };
    }, [resizing, handleResize]);

    // --- HANDLERS ---
    const handleRun = async () => {
        setIsRunning(true);
        if (isMobile) setMobileTab('output');
        else if (!isIoOpen) setIsIoOpen(true);
        setOutput([]);
        try {
            const result = await executeCode(language, code, stdin);
            setOutput(result.run ? result.run.output.split("\n") : ["Error: " + result.message]);
        } catch (error) { setOutput(["Execution Error. Check connection."]); }
        finally { setIsRunning(false); }
    };

    const handleSave = async () => {
        if (!user) return alert("Login to save.");
        const title = prompt("Snippet Name:", "Untitled");
        if (!title) return;
        setIsSaving(true);
        try { await saveSnippet(user.uid, title, language, code); refreshSnippets(); }
        catch { alert("Failed to save."); } finally { setIsSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!user || !confirm("Delete this snippet?")) return;
        await deleteSnippet(user.uid, id);
        refreshSnippets();
    };

    // --- STYLES ---
    const getExplorerStyle = () => isMobile ? { display: mobileTab === 'explorer' ? 'flex' : 'none', width: '100%' } : { width: isExplorerOpen ? explorerWidth : 0, display: isExplorerOpen ? 'flex' : 'none' };
    const getEditorStyle = () => isMobile ? { display: mobileTab === 'code' ? 'block' : 'none', flex: 1 } : { flex: 1, display: 'block' };
    const getIOStyle = () => isMobile ? { display: (mobileTab === 'output' || mobileTab === 'input') ? 'flex' : 'none', width: '100%' } : { width: isIoOpen ? ioWidth : 0, display: isIoOpen ? 'flex' : 'none' };

    return (
        // ✅ BG CHANGED to #000000 (Pure Black)
        <div className="flex flex-col h-[calc(100vh-64px)] bg-black text-zinc-300 font-sans overflow-hidden select-none relative">

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">

                {/* 1. EXPLORER (LEFT) - Darker Zinc Panel */}
                <div style={getExplorerStyle()} className="flex-shrink-0 bg-[#09090b] border-r border-zinc-800 flex flex-col z-20">
                    <div className="h-10 flex items-center justify-between px-3 bg-[#09090b] border-b border-zinc-800">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2 font-mono">
                            <Box className="w-3.5 h-3.5 text-orange-500" /> Explorer
                        </span>
                        <button onClick={() => { setCode(STARTER_CODE[language]); setStdin(""); }} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-500 hover:text-white transition-colors">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {user ? (
                            snippets.length > 0 ? (
                                snippets.map((s) => (
                                    <div key={s.id} onClick={() => { setCode(s.code); setLanguage(s.language); if (isMobile) setMobileTab('code'); }}
                                        className="group flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-800 cursor-pointer text-xs transition-colors border border-transparent hover:border-zinc-700/50">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <FileCode className={`w-3.5 h-3.5 shrink-0 ${s.language === 'python' ? 'text-yellow-500' : 'text-blue-500'}`} />
                                            <span className="truncate text-zinc-400 group-hover:text-zinc-200 font-medium">{s.title}</span>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); handleDelete(s.id!); }} className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-red-500 transition-opacity"><Trash2 className="w-3 h-3" /></button>
                                    </div>
                                ))
                            ) : <p className="text-[10px] text-zinc-600 p-6 italic text-center">No snippets saved</p>
                        ) : <div className="p-6 text-center text-xs text-zinc-500">Login to save code.</div>}
                    </div>
                </div>

                {!isMobile && isExplorerOpen && <div className="w-1 bg-[#050505] hover:bg-orange-600/50 cursor-col-resize z-30 transition-colors" onMouseDown={startResize('explorer')} />}

                {/* 2. EDITOR (CENTER) - Pure Black Background */}
                <div style={getEditorStyle()} className="relative bg-black flex flex-col min-w-0">
                    <div className="h-10 flex items-center justify-between px-3 bg-[#09090b] border-b border-zinc-900">
                        <div className="flex items-center gap-3">
                            {!isMobile && <button onClick={() => setIsExplorerOpen(!isExplorerOpen)} className={`p-1 rounded hover:bg-zinc-900 ${!isExplorerOpen ? 'text-zinc-600' : 'text-zinc-400'}`}><GripVertical className="w-3.5 h-3.5" /></button>}

                            <div className="relative group">
                                <div className="flex items-center gap-2 px-2 py-1 rounded bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all">
                                    <Cpu className="w-3 h-3 text-blue-500" />
                                    <select value={language} onChange={(e) => { setLanguage(e.target.value); setCode(STARTER_CODE[e.target.value]); }}
                                        className="bg-transparent text-xs font-bold text-zinc-300 outline-none cursor-pointer uppercase tracking-wider appearance-none pr-2">
                                        {Object.keys(LANGUAGE_VERSIONS).map((lang) => <option key={lang} value={lang} className="bg-black">{lang}</option>)}
                                    </select>
                                </div>
                            </div>
                            <button onClick={() => setCode(STARTER_CODE[language] || "")} className="text-zinc-600 hover:text-white transition-colors" title="Reset Code"><RefreshCw className="w-4 h-4" /></button>
                        </div>

                        <div className="flex items-center gap-3">
                            <button onClick={handleSave} disabled={isSaving} className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all border border-zinc-800">
                                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} SAVE
                            </button>
                            <button onClick={handleRun} disabled={isRunning} className="flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 shadow-[0_0_20px_rgba(234,88,12,0.3)] transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />} RUN
                            </button>
                            {!isMobile && <button onClick={() => setIsIoOpen(!isIoOpen)} className={`p-1.5 rounded ml-2 hover:bg-zinc-900 ${!isIoOpen ? 'text-zinc-600' : 'text-blue-500'}`}>{isIoOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}</button>}
                        </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-auto bg-black">
                        <CodeMirror
                            value={code}
                            height="100%"
                            theme={vscodeDark}
                            extensions={extensions}
                            onChange={(value) => setCode(value)}
                            className="text-sm h-full"
                            basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, autocompletion: true, tabSize: 2 }}
                        />
                    </div>
                </div>

                {!isMobile && isIoOpen && <div className="w-1 bg-[#050505] hover:bg-orange-600/50 cursor-col-resize z-30 transition-colors" onMouseDown={startResize('io')} />}

                {/* 3. IO PANEL (RIGHT) - Darker Zinc Panel */}
                <div id="io-panel" style={getIOStyle()} className="flex-shrink-0 bg-[#09090b] border-l border-zinc-800 flex-col z-20">

                    {/* OUTPUT */}
                    <div style={!isMobile ? { height: `calc(100% - ${inputHeight}px)` } : { display: mobileTab === 'output' ? 'flex' : 'none', flex: 1 }} className="flex flex-col min-h-0 bg-[#09090b]">
                        <div className="h-10 flex items-center justify-between px-3 border-b border-zinc-800 bg-[#09090b]">
                            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2 font-mono">
                                <Terminal className="w-3.5 h-3.5 text-red-500" /> Output
                            </span>
                            <button onClick={() => setOutput([])} className="text-[9px] font-bold text-zinc-600 hover:text-white uppercase px-2 py-1 bg-zinc-800 rounded border border-zinc-700 hover:border-zinc-500 transition-colors">Clear</button>
                        </div>
                        <div className="flex-1 p-3 font-mono text-xs overflow-auto custom-scrollbar bg-[#050505] text-zinc-300">
                            {output.length > 0 ? output.map((line, i) => (
                                <div key={i} className="mb-1 whitespace-pre-wrap break-all border-b border-zinc-900 pb-1 last:border-0">
                                    <span className="text-orange-500/50 mr-2">$</span>{line}
                                </div>
                            )) : <div className="h-full flex flex-col items-center justify-center text-zinc-800"><Code2 className="w-10 h-10 mb-2 opacity-20" /><p className="text-[10px] uppercase tracking-widest font-bold opacity-40">Ready to execute</p></div>}
                        </div>
                    </div>

                    {!isMobile && <div className="h-1 bg-[#050505] hover:bg-orange-600/50 cursor-row-resize z-30 transition-colors" onMouseDown={startResize('input')} />}

                    {/* INPUT */}
                    <div style={!isMobile ? { height: inputHeight } : { display: mobileTab === 'input' ? 'flex' : 'none', flex: 1 }} className="flex flex-col min-h-0 bg-[#09090b]">
                        <div className="h-10 flex items-center px-3 border-b border-zinc-800 bg-[#09090b]">
                            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2 font-mono">
                                <Keyboard className="w-3.5 h-3.5 text-orange-500" /> Input <span className="text-zinc-600 text-[9px]">(STDIN)</span>
                            </span>
                        </div>
                        <textarea
                            className="flex-1 bg-[#050505] text-zinc-300 font-mono text-xs p-3 focus:outline-none resize-none placeholder:text-zinc-800"
                            placeholder="Enter input values here..."
                            value={stdin}
                            onChange={(e) => setStdin(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* MOBILE NAV */}
            {isMobile && (
                <div className="h-16 bg-[#09090b] border-t border-zinc-800 flex items-center justify-around px-2 shrink-0 z-50">
                    <MobileNavBtn icon={FileText} label="Files" active={mobileTab === 'explorer'} onClick={() => setMobileTab('explorer')} />
                    <MobileNavBtn icon={Code2} label="Code" active={mobileTab === 'code'} onClick={() => setMobileTab('code')} />
                    <MobileNavBtn icon={Terminal} label="Output" active={mobileTab === 'output'} onClick={() => setMobileTab('output')} />
                    <MobileNavBtn icon={Keyboard} label="Input" active={mobileTab === 'input'} onClick={() => setMobileTab('input')} />
                </div>
            )}
        </div>
    );
}

function MobileNavBtn({ icon: Icon, label, active, onClick }: any) {
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center w-16 h-full gap-1.5 transition-colors ${active ? 'text-orange-500' : 'text-zinc-600'}`}>
            <Icon className={`w-5 h-5 ${active ? 'fill-current opacity-20' : ''}`} />
            <span className="text-[9px] font-black uppercase tracking-wider">{label}</span>
            {active && <div className="w-1 h-1 rounded-full bg-orange-500"></div>}
        </button>
    );
}