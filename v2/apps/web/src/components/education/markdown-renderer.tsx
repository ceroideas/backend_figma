"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

const components: Components = {
  h1: ({ children }) => (
    <h1 className="text-2xl font-bold text-neutral-900 mb-4 mt-8 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl font-bold text-neutral-900 mb-3 mt-7 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base font-semibold text-neutral-800 mb-2 mt-5">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-sm leading-relaxed text-neutral-600 mb-4">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc list-outside pl-5 mb-4 space-y-1.5 text-sm text-neutral-600">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-outside pl-5 mb-4 space-y-1.5 text-sm text-neutral-600">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-neutral-800">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-neutral-500">{children}</em>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-3 border-teal-400 bg-teal-50/50 rounded-r-xl px-4 py-3 mb-4 text-sm text-teal-800 italic">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) => {
    const isBlock = className?.includes("language-");
    if (isBlock) {
      return (
        <code className="block bg-neutral-50 rounded-xl p-4 text-xs font-mono text-neutral-700 overflow-x-auto mb-4 whitespace-pre">
          {children}
        </code>
      );
    }
    return (
      <code className="bg-neutral-100 text-neutral-700 text-xs font-mono px-1.5 py-0.5 rounded-md">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <div className="mb-4">{children}</div>,
  table: ({ children }) => (
    <div className="overflow-x-auto mb-4 rounded-xl border border-neutral-200/60">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-neutral-50 border-b border-neutral-200/60">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2.5 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2.5 text-sm text-neutral-600 border-t border-neutral-100">
      {children}
    </td>
  ),
  hr: () => <hr className="border-neutral-200/60 my-6" />,
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-teal-600 hover:text-teal-700 underline underline-offset-2"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
};

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
