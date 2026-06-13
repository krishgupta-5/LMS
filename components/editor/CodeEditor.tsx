'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';
import { EditorView } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { rust } from '@codemirror/lang-rust';
import { php } from '@codemirror/lang-php';
import {
  Play,
  Save,
  Trash2,
  FileCode,
  Terminal,
  Loader2,
  Code2,
  ChevronDown,
  Plus,
  RefreshCw,
  Keyboard,
  PanelRightClose,
  PanelRightOpen,
  FileText,
  GripVertical,
  Box,
  Cpu,
  Check,
} from 'lucide-react';
import {
  executeCode,
  saveSnippet,
  getUserSnippets,
  deleteSnippet,
  CodeSnippet,
} from '@/services/codeEditor.service';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { useAlert } from '@/components/ui/Alert';

// --- STARTER TEMPLATES ---
const STARTER_CODE: Record<string, string> = {
  javascript: `// JavaScript Starter\nconst fs = require('fs');\nconst stdin = fs.readFileSync(0, 'utf-8');\nconst name = stdin.trim() || "World";\n\nconsole.log("Hello, " + name + "!");`,
  typescript: `// TypeScript Starter\nconst greeting: string = "Hello";\nconsole.log(greeting + " World!");`,
  python: `# Python Starter\nimport sys\n\ntry:\n    name = sys.stdin.read().strip()\n    if not name: name = "World"\nexcept:\n    name = "World"\n\nprint(f"Hello, {name}!")`,
  java: `// Java Starter\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        String name = "World";\n        if(scanner.hasNext()) {\n            name = scanner.next();\n        }\n        System.out.println("Hello, " + name + "!");\n    }\n}`,
  c: `// C Starter\n#include <stdio.h>\n\nint main() {\n    printf("Hello World!\\n");\n    return 0;\n}`,
  cpp: `// C++ Starter\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    if (cin >> name) {\n        cout << "Hello, " << name << "!" << endl;\n    } else {\n        cout << "Hello, World!" << endl;\n    }\n    return 0;\n}`,
  csharp: `// C# Starter\nusing System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello World!");\n    }\n}`,
  go: `// Go Starter\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello World!")\n}`,
  rust: `// Rust Starter\nfn main() {\n    println!("Hello World!");\n}`,
  php: `<?php\n// PHP Starter\necho "Hello World!";\n?>`,
  ruby: `# Ruby Starter\nputs "Hello World!"`,
  swift: `// Swift Starter\nprint("Hello World!")`,
  kotlin: `// Kotlin Starter\nfun main() {\n    println("Hello World!")\n}`
};

export default function CodeEditor() {
  const user = useAuthGuard();
  const { showAlert } = useAlert();

  // Explicitly defined inside the component to prevent scope/compilation errors
  const SUPPORTED_LANGUAGES = [
    'javascript',
    'typescript',
    'python',
    'java',
    'c',
    'cpp',
    'csharp',
    'go',
    'rust',
    'php',
    'ruby',
    'swift',
    'kotlin'
  ];

  // --- STATE ---
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(STARTER_CODE['javascript']);
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);

  // Custom Dropdown State
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Click Outside for Dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const refreshSnippets = async () => {
    if (user) {
      const data = await getUserSnippets(user.uid);
      setSnippets(data);
    }
  };

  // --- CUSTOM THEME ---
  const customTheme = EditorView.theme(
    {
      '&': {
        backgroundColor: 'transparent !important',
        height: '100%',
        fontFamily: 'var(--font-family), monospace',
      },
      '.cm-gutters': {
        backgroundColor: 'transparent !important',
        borderRight: 'none !important',
        color: 'var(--muted-foreground)',
      },
      '.cm-scroller': {
        overflow: 'auto !important',
      },
      '.cm-content': {
        paddingBottom: '20px',
        color: 'var(--foreground)',
      },
      '.cm-activeLine, .cm-activeLineGutter': {
        backgroundColor: 'var(--accent)',
      },
    },
    { dark: true }
  );

  const extensions = useMemo(() => {
    const langExt = [];
    switch (language) {
      case 'javascript':
        langExt.push(javascript({ jsx: true }));
        break;
      case 'typescript':
        langExt.push(javascript({ typescript: true }));
        break;
      case 'python':
        langExt.push(python());
        break;
      case 'cpp':
      case 'c':
      case 'csharp':     
      case 'java':
      case 'kotlin':     
        langExt.push(cpp()); 
        break;
      case 'rust':
      case 'go':
      case 'swift':
        langExt.push(rust()); 
        break;
      case 'php':
        langExt.push(php());
        break;
    }
    return [customTheme, ...langExt];
  }, [language]);

  // --- RESIZING ---
  const startResize = (type: 'explorer' | 'io' | 'input') => (e: React.MouseEvent) => {
    e.preventDefault();
    setResizing(type);
  };
  const handleResize = useCallback(
    (e: MouseEvent) => {
      if (!resizing) return;
      if (resizing === 'explorer') setExplorerWidth(Math.max(150, Math.min(e.clientX, 500)));
      else if (resizing === 'io')
        setIoWidth(Math.max(200, Math.min(window.innerWidth - e.clientX, 800)));
      else if (resizing === 'input') {
        const ioPanel = document.getElementById('io-panel');
        if (ioPanel)
          setInputHeight(
            Math.max(
              100,
              Math.min(
                e.clientY - ioPanel.getBoundingClientRect().top,
                ioPanel.getBoundingClientRect().height - 100
              )
            )
          );
      }
    },
    [resizing]
  );

  useEffect(() => {
    if (resizing) {
      window.addEventListener('mousemove', handleResize);
      window.addEventListener('mouseup', () => setResizing(null));
      document.body.style.cursor = resizing === 'input' ? 'row-resize' : 'col-resize';
    } else {
      document.body.style.cursor = 'default';
    }
    return () => {
      window.removeEventListener('mousemove', handleResize);
      window.removeEventListener('mouseup', () => setResizing(null));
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

      console.log('JDoodle Response:', result);

      if (result.output) {
        setOutput(result.output.split('\n'));
      } else if (result.error) {
        setOutput([result.error]);
      } else {
        setOutput([JSON.stringify(result, null, 2)]);
      }
    } catch (error) {
      console.error(error);
      setOutput(['Execution failed']);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      await showAlert({
        title: 'Authentication Required',
        message: 'Please login to save your code snippets.',
        type: 'warning',
        actions: [
          {
            text: 'OK',
            variant: 'primary',
            onClick: () => {},
          },
        ],
      });
      return;
    }

    const result = await showAlert({
      title: 'Snippet Name',
      message: 'Please enter a name for your snippet:',
      type: 'prompt',
      defaultValue: 'Untitled',
      placeholder: 'Enter snippet name...',
      actions: [
        {
          text: 'Cancel',
          variant: 'secondary',
          onClick: () => {},
        },
        {
          text: 'OK',
          variant: 'primary',
          onClick: value => value,
        },
      ],
    });

    if (!result) return;

    setIsSaving(true);
    try {
      await saveSnippet(user.uid, result, language, code);
      refreshSnippets();
      await showAlert({
        title: 'Success',
        message: 'Your code snippet has been saved successfully.',
        type: 'success',
        actions: [
          {
            text: 'OK',
            variant: 'primary',
            onClick: () => {},
          },
        ],
      });
    } catch (error) {
      await showAlert({
        title: 'Save Failed',
        message: 'Failed to save your snippet. Please try again.',
        type: 'error',
        actions: [
          {
            text: 'OK',
            variant: 'primary',
            onClick: () => {},
          },
        ],
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;

    await showAlert({
      title: 'Delete Snippet',
      message: 'Are you sure you want to delete this snippet? This action cannot be undone.',
      type: 'warning',
      actions: [
        {
          text: 'Cancel',
          variant: 'secondary',
          onClick: () => {},
        },
        {
          text: 'Delete',
          variant: 'primary',
          onClick: async () => {
            await deleteSnippet(user.uid, id);
            refreshSnippets();
          },
        },
      ],
    });
  };

  // --- STYLES ---
  const getExplorerStyle = () =>
    isMobile
      ? { display: mobileTab === 'explorer' ? 'flex' : 'none', width: '100%' }
      : { width: isExplorerOpen ? explorerWidth : 0, display: isExplorerOpen ? 'flex' : 'none' };
  const getEditorStyle = () =>
    isMobile
      ? { display: mobileTab === 'code' ? 'block' : 'none', flex: 1 }
      : { flex: 1, display: 'block' };
  const getIOStyle = () =>
    isMobile
      ? {
          display: mobileTab === 'output' || mobileTab === 'input' ? 'flex' : 'none',
          width: '100%',
        }
      : { width: isIoOpen ? ioWidth : 0, display: isIoOpen ? 'flex' : 'none' };

  return (
    <div className="flex flex-col h-full text-foreground font-sans overflow-hidden select-none bg-background">
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* 1. EXPLORER (LEFT) */}
        <div
          style={getExplorerStyle()}
          className="flex-shrink-0 bg-card border-r border-border flex flex-col z-20"
        >
          <div className="h-10 flex items-center justify-between px-3 bg-card border-b border-border">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Box className="w-3.5 h-3.5 text-primary" /> Explorer
            </span>
            <button
              onClick={() => {
                setCode(STARTER_CODE[language]);
                setStdin('');
              }}
              className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-hide p-2 space-y-1">
            {user ? (
              snippets.length > 0 ? (
                snippets.map(s => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setCode(s.code);
                      setLanguage(s.language);
                      if (isMobile) setMobileTab('code');
                    }}
                    className="group flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted cursor-pointer text-xs transition-colors border border-transparent hover:border-primary/50"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileCode
                        className={`w-3.5 h-3.5 shrink-0 ${s.language === 'python' ? 'text-yellow-500' : 'text-blue-500'}`}
                      />
                      <span className="truncate text-muted-foreground group-hover:text-foreground font-medium">
                        {s.title}
                      </span>
                    </div>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleDelete(s.id!);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-500 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground p-6 italic text-center">
                  No snippets saved
                </p>
              )
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                Login to save code.
              </div>
            )}
          </div>
        </div>

        {!isMobile && isExplorerOpen && (
          <div
            className="w-1 bg-border hover:bg-primary/50 cursor-col-resize z-30 transition-colors"
            onMouseDown={startResize('explorer')}
          />
        )}

        {/* 2. EDITOR (CENTER) */}
        <div style={getEditorStyle()} className="relative bg-background flex flex-col min-w-0">
          <div className="h-10 flex items-center justify-between px-3 bg-card border-b border-border">
            <div className="flex items-center gap-3">
              {!isMobile && (
                <button
                  onClick={() => setIsExplorerOpen(!isExplorerOpen)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </button>
              )}
              {/* Language Dropdown */}
              <div className="relative z-50" ref={dropdownRef}>
                <button
                  onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50 border border-border hover:border-primary/50 hover:bg-muted transition-all group min-w-[140px]"
                >
                  <Cpu className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider flex-1 text-left">
                    {language}
                  </span>
                  <ChevronDown
                    className={`w-3 h-3 text-muted-foreground transition-transform ${isLangMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isLangMenuOpen && (
                  <div className="absolute top-full left-0 mt-1 w-48 max-h-[300px] overflow-y-auto scrollbar-hide bg-card border border-border rounded-lg shadow-2xl z-50 p-1">
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang);
                          setCode(STARTER_CODE[lang]);
                          setIsLangMenuOpen(false);
                        }}
                        className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-xs font-medium uppercase tracking-wide transition-all ${language === lang ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                      >
                        <span>{lang}</span>
                        {language === lang && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => setCode(STARTER_CODE[language] || '')}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Reset Code"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted transition-all border border-border"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}{' '}
                SAVE
              </button>
              <button
                onClick={handleRun}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-foreground bg-background hover:bg-background/90 shadow-lg transition-all transform active:scale-95 disabled:opacity-50 border border-border"
              >
                {isRunning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}{' '}
                RUN
              </button>
              {!isMobile && (
                <button
                  onClick={() => setIsIoOpen(!isIoOpen)}
                  className={`p-1.5 rounded ml-2 hover:bg-muted ${!isIoOpen ? 'text-muted-foreground' : 'text-primary'}`}
                >
                  {isIoOpen ? (
                    <PanelRightClose className="w-4 h-4" />
                  ) : (
                    <PanelRightOpen className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto bg-background">
            <CodeMirror
              value={code}
              height="100%"
              theme={vscodeDark}
              extensions={extensions}
              onChange={value => setCode(value)}
              className="text-sm h-full"
              basicSetup={{
                lineNumbers: true,
                foldGutter: true,
                highlightActiveLine: true,
                autocompletion: true,
                tabSize: 2,
              }}
            />
          </div>
        </div>

        {!isMobile && isIoOpen && (
          <div
            className="w-1 bg-border hover:bg-primary/50 cursor-col-resize z-30 transition-colors"
            onMouseDown={startResize('io')}
          />
        )}

        {/* 3. IO PANEL (RIGHT) */}
        <div
          id="io-panel"
          style={getIOStyle()}
          className="flex-shrink-0 bg-card border-l border-border flex flex-col z-20"
        >
          {/* INPUT (TOP) */}
          <div
            style={
              !isMobile
                ? { height: inputHeight }
                : { display: mobileTab === 'input' ? 'flex' : 'none', flex: 1 }
            }
            className="flex flex-col min-h-0 bg-card"
          >
            <div className="h-10 flex items-center px-3 border-b border-border bg-card">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Keyboard className="w-3.5 h-3.5 text-primary" /> Input{' '}
                <span className="text-muted-foreground text-xs">(STDIN)</span>
              </span>
            </div>
            <textarea
              className="flex-1 bg-muted text-foreground font-mono text-sm p-3 focus:outline-none resize-none placeholder:text-muted-foreground border border-border focus:border-primary transition-colors rounded-none"
              placeholder="Enter input values here..."
              value={stdin}
              onChange={e => setStdin(e.target.value)}
            />
          </div>

          {!isMobile && (
            <div
              className="h-1 bg-border hover:bg-primary/50 cursor-row-resize z-30 transition-colors"
              onMouseDown={startResize('input')}
            />
          )}

          {/* OUTPUT (BOTTOM) */}
          <div
            style={
              !isMobile
                ? { flex: 1 }
                : { display: mobileTab === 'output' ? 'flex' : 'none', flex: 1 }
            }
            className="flex flex-col min-h-0 bg-card"
          >
            <div className="h-10 flex items-center justify-between px-3 border-b border-border bg-card">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-red-500" /> Output
              </span>
              <button
                onClick={() => setOutput([])}
                className="text-xs font-bold text-muted-foreground hover:text-foreground uppercase px-2 py-1 bg-muted rounded border border-border hover:border-primary transition-colors"
              >
                Clear
              </button>
            </div>
            <div className="flex-1 p-3 font-mono text-xs overflow-auto scrollbar-hide bg-muted text-foreground">
              {output.length > 0 ? (
                output.map((line, i) => (
                  <div key={i} className="whitespace-pre-wrap break-all">
                    {line}
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                  <Code2 className="w-10 h-10 mb-2 opacity-20" />
                  <p className="text-xs uppercase tracking-wider font-bold opacity-40">
                    Ready to execute
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE NAV */}
      {isMobile && (
        <div className="h-16 bg-card border-t border-border flex items-center justify-around px-2 shrink-0 z-50">
          <MobileNavBtn
            icon={FileText}
            label="Files"
            active={mobileTab === 'explorer'}
            onClick={() => setMobileTab('explorer')}
          />
          <MobileNavBtn
            icon={Code2}
            label="Code"
            active={mobileTab === 'code'}
            onClick={() => setMobileTab('code')}
          />
          <MobileNavBtn
            icon={Terminal}
            label="Output"
            active={mobileTab === 'output'}
            onClick={() => setMobileTab('output')}
          />
          <MobileNavBtn
            icon={Keyboard}
            label="Input"
            active={mobileTab === 'input'}
            onClick={() => setMobileTab('input')}
          />
        </div>
      )}
    </div>
  );
}

function MobileNavBtn({ icon: Icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-16 h-full gap-1.5 transition-colors ${active ? 'text-primary' : 'text-muted-foreground'}`}
    >
      <Icon className={`w-5 h-5 ${active ? 'fill-current opacity-20' : ''}`} />
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
      {active && <div className="w-1 h-1 rounded-full bg-primary"></div>}
    </button>
  );
}