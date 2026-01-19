'use client';

import React, { useState, useRef } from 'react';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import { Bold, Italic, Code, Link, List, ListOrdered, Quote, Eye, Edit3 } from 'lucide-react';

interface MarkdownInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  error?: string;
  rows?: number;
  className?: string;
  showPreview?: boolean;
  previewPosition?: 'bottom' | 'right' | 'top';
}

const MarkdownInput: React.FC<MarkdownInputProps> = ({
  value,
  onChange,
  placeholder = 'Enter markdown content...',
  label,
  required = false,
  error,
  rows = 6,
  className = '',
  showPreview = true,
  previewPosition = 'bottom',
}) => {
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText = before + selectedText + after;

    const newValue = value.substring(0, start) + newText + value.substring(end);
    onChange(newValue);

    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length
      );
    }, 0);
  };

  const toolbarActions = [
    {
      icon: Bold,
      label: 'Bold',
      action: () => insertText('**', '**'),
    },
    {
      icon: Italic,
      label: 'Italic',
      action: () => insertText('*', '*'),
    },
    {
      icon: Code,
      label: 'Code',
      action: () => insertText('`', '`'),
    },
    {
      icon: Link,
      label: 'Link',
      action: () => insertText('[', '](url)'),
    },
    {
      icon: List,
      label: 'Bullet List',
      action: () => insertText('- '),
    },
    {
      icon: ListOrdered,
      label: 'Numbered List',
      action: () => insertText('1. '),
    },
    {
      icon: Quote,
      label: 'Quote',
      action: () => insertText('> '),
    },
  ];

  const renderContent = () => {
    if (previewPosition === 'right') {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            {label && (
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                {label} {required && <span className="text-red-500">*</span>}
              </label>
            )}
            <div className="border border-zinc-700 rounded-xl overflow-hidden bg-black">
              {/* Toolbar */}
              <div className="flex items-center gap-2 p-2 border-b border-zinc-700 bg-zinc-900/50">
                <div className="flex items-center gap-1">
                  {toolbarActions.map((action, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={action.action}
                      className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                      title={action.label}
                    >
                      {React.createElement(action.icon, { className: 'w-4 h-4' })}
                    </button>
                  ))}
                </div>
                <div className="flex-1" />
                {showPreview && (
                  <button
                    type="button"
                    onClick={() => setIsPreviewMode(!isPreviewMode)}
                    className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-600"
                    title={isPreviewMode ? 'Edit' : 'Preview'}
                  >
                    {isPreviewMode
                      ? React.createElement(Edit3, { className: 'w-4 h-4' })
                      : React.createElement(Eye, { className: 'w-4 h-4' })}
                  </button>
                )}
              </div>

              {/* Editor or Preview */}
              {!isPreviewMode ? (
                <textarea
                  ref={textareaRef}
                  value={value}
                  onChange={e => onChange(e.target.value)}
                  placeholder={placeholder}
                  rows={rows}
                  className={`w-full p-4 text-base text-white bg-transparent outline-none resize-none font-mono placeholder:text-zinc-500 ${className} ${error ? 'border-red-500' : ''}`}
                />
              ) : (
                <div className="p-3 min-h-[150px] max-h-[400px] overflow-y-auto">
                  <MarkdownRenderer content={value} className="text-sm" />
                </div>
              )}
            </div>
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
          </div>

          {/* Right Preview */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400">Preview</label>
            <div className="border border-zinc-700 rounded-xl p-4 bg-zinc-900/50 min-h-[150px] max-h-[400px] overflow-y-auto">
              <MarkdownRenderer content={value} className="text-sm" />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}

        <div className="border border-zinc-700 rounded-xl overflow-hidden bg-black">
          {/* Toolbar */}
          <div className="flex items-center gap-2 p-2 border-b border-zinc-700 bg-zinc-900/50">
            <div className="flex items-center gap-1">
              {toolbarActions.map((action, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={action.action}
                  className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                  title={action.label}
                >
                  {React.createElement(action.icon, { className: 'w-4 h-4' })}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            {showPreview && (
              <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setIsPreviewMode(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                    !isPreviewMode ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewMode(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                    isPreviewMode ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Preview
                </button>
              </div>
            )}
          </div>

          {/* Editor or Preview */}
          {!isPreviewMode ? (
            <textarea
              ref={textareaRef}
              value={value}
              onChange={e => onChange(e.target.value)}
              placeholder={placeholder}
              rows={rows}
              className={`w-full p-4 text-base text-white bg-transparent outline-none resize-none font-mono placeholder:text-zinc-500 ${className} ${error ? 'border-red-500' : ''}`}
            />
          ) : (
            <div className="p-3 min-h-[150px] max-h-[400px] overflow-y-auto">
              <MarkdownRenderer content={value} className="text-sm" />
            </div>
          )}
        </div>

        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    );
  };

  return renderContent();
};

export default MarkdownInput;
