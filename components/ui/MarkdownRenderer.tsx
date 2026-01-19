'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github-dark.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  allowHtml?: boolean;
  enableHighlight?: boolean;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = '',
  allowHtml = true,
  enableHighlight = true,
}) => {
  const components = {
    // Custom heading components with better font control
    h1: ({ children, ...props }: any) => (
      <h1
        className="text-3xl font-bold text-white mb-4 mt-6 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2
        className="text-2xl font-bold text-white mb-3 mt-5 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3
        className="text-xl font-bold text-white mb-2 mt-4 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: any) => (
      <h4
        className="text-lg font-semibold text-white mb-2 mt-3 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h4>
    ),
    h5: ({ children, ...props }: any) => (
      <h5
        className="text-base font-semibold text-white mb-2 mt-3 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h5>
    ),
    h6: ({ children, ...props }: any) => (
      <h6
        className="text-sm font-semibold text-zinc-300 mb-2 mt-3 first:mt-0"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </h6>
    ),

    // Paragraph with better font control - use div to avoid nesting issues
    p: ({ children, ...props }: any) => (
      <div
        className="text-zinc-300 mb-4 leading-relaxed"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </div>
    ),

    // Lists with alignment control
    ul: ({ children, ...props }: any) => (
      <ul
        className="list-disc list-inside mb-4 space-y-2 text-zinc-300"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol
        className="list-decimal list-inside mb-4 space-y-2 text-zinc-300"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </ol>
    ),
    li: ({ children, ...props }: any) => (
      <li className="leading-relaxed" {...props}>
        {children}
      </li>
    ),

    // Blockquotes with alignment
    blockquote: ({ children, ...props }: any) => (
      <blockquote
        className="border-l-4 border-red-500 pl-4 py-2 my-4 bg-zinc-900/50 rounded-r-lg text-zinc-300 italic"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        {...props}
      >
        {children}
      </blockquote>
    ),

    // Code blocks
    code: ({ inline, children, ...props }: any) => {
      if (inline) {
        return (
          <code className="bg-zinc-800 px-2 py-1 rounded text-sm font-mono text-red-400" {...props}>
            {children}
          </code>
        );
      }
      return (
        <code
          className="block bg-zinc-900 p-4 rounded-lg overflow-x-auto text-sm font-mono text-zinc-300 border border-zinc-700"
          {...props}
        >
          {children}
        </code>
      );
    },

    // Pre for code blocks
    pre: ({ children, ...props }: any) => (
      <pre className="mb-4 overflow-x-auto rounded-lg border border-zinc-700" {...props}>
        {children}
      </pre>
    ),

    // Tables with alignment
    table: ({ children, ...props }: any) => (
      <div className="overflow-x-auto mb-4">
        <table
          className="min-w-full border-collapse border border-zinc-700 rounded-lg overflow-hidden"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
          {...props}
        >
          {children}
        </table>
      </div>
    ),
    thethead: ({ children, ...props }: any) => (
      <thead className="bg-zinc-800" {...props}>
        {children}
      </thead>
    ),
    th: ({ children, ...props }: any) => (
      <th
        className="border border-zinc-700 px-4 py-2 text-left font-semibold text-white text-sm"
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }: any) => (
      <td className="border border-zinc-700 px-4 py-2 text-zinc-300 text-sm" {...props}>
        {children}
      </td>
    ),

    // Links
    a: ({ children, href, ...props }: any) => (
      <a
        href={href}
        className="text-red-400 hover:text-red-300 underline transition-colors"
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    ),

    // Strong/Bold
    strong: ({ children, ...props }: any) => (
      <strong className="font-bold text-white" {...props}>
        {children}
      </strong>
    ),

    // Emphasis/Italic
    em: ({ children, ...props }: any) => (
      <em className="italic text-zinc-200" {...props}>
        {children}
      </em>
    ),

    // Horizontal rule
    hr: ({ ...props }: any) => <hr className="border-zinc-700 my-6" {...props} />,

    // Images with alignment
    img: ({ src, alt, ...props }: any) => (
      <img
        src={src}
        alt={alt || ''}
        className="max-w-full h-auto rounded-lg border border-zinc-700 my-4"
        {...props}
      />
    ),
  };

  const remarkPlugins = [remarkGfm];
  const rehypePlugins = [];

  if (allowHtml) {
    rehypePlugins.push(rehypeRaw);
  }

  if (enableHighlight) {
    rehypePlugins.push(rehypeHighlight);
  }

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={components}
      >
        {content || ''}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
