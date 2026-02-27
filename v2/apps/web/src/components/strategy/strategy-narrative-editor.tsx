"use client";

import "katex/dist/katex.min.css";

import { useMemo, useRef, useCallback, useState } from "react";
import {
  EditorRoot,
  EditorContent,
  EditorBubble,
  EditorBubbleItem,
  EditorCommand,
  EditorCommandItem,
  EditorCommandList,
  EditorCommandEmpty,
  type JSONContent,
  useEditor,
  // Extensions
  StarterKit,
  TiptapLink,
  TiptapImage,
  TiptapUnderline,
  TextStyle,
  Color,
  TaskList,
  TaskItem,
  Placeholder,
  HorizontalRule,
  CharacterCount,
  CodeBlockLowlight,
  Youtube,
  Mathematics,
  GlobalDragHandle,
  HighlightExtension,
  // Utilities
  createSuggestionItems,
  handleCommandNavigation,
  handleImageDrop,
  handleImagePaste,
} from "novel";
import { Node, mergeAttributes } from "@tiptap/core";
import { TextAlign } from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { Superscript } from "@tiptap/extension-superscript";
import { Subscript } from "@tiptap/extension-subscript";
import { common, createLowlight } from "lowlight";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Minus,
  ImageIcon,
  Sparkles,
  Loader2,
  X,
  Link2,
  Unlink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronDown,
  Palette,
  Highlighter,
  Table as TableIcon,
  CodeXml,
  Calculator,
  Youtube as YoutubeIcon,
  Info,
  AlertTriangle,
  CheckCircle,
  Type,
  Superscript as SuperscriptIcon,
  Subscript as SubscriptIcon,
  SquarePlus,
  SquareMinus,
  Columns2,
  Rows2,
  Trash2,
} from "lucide-react";

// ─── Lowlight setup ──────────────────────────────────────────────────────────

const lowlight = createLowlight(common);

// ─── Custom Callout Extension ────────────────────────────────────────────────

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "paragraph+",
  defining: true,

  addAttributes() {
    return {
      type: { default: "info" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-callout]",
        getAttrs: (dom) => ({
          type: (dom as HTMLElement).getAttribute("data-callout") || "info",
        }),
      },
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-callout": node.attrs.type,
      }),
      0,
    ];
  },
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function makeShimmerPlaceholder(id: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#e5e7eb"/>
        <stop offset="50%" stop-color="#d1d5db"/>
        <stop offset="100%" stop-color="#e5e7eb"/>
        <animate attributeName="x1" from="-100%" to="100%" dur="1.5s" repeatCount="indefinite"/>
        <animate attributeName="x2" from="0%" to="200%" dur="1.5s" repeatCount="indefinite"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" rx="12" fill="url(#g)"/>
    <text x="400" y="225" text-anchor="middle" dominant-baseline="middle" font-family="system-ui" font-size="16" fill="#9ca3af">Generating image…</text>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

const uploadFn = async (file: File) => fileToBase64(file);

// ─── Notion-like Color Palettes ──────────────────────────────────────────────

const TEXT_COLORS = [
  { name: "Default", color: "inherit" },
  { name: "Gray", color: "#9B9A97" },
  { name: "Brown", color: "#64473A" },
  { name: "Orange", color: "#D9730D" },
  { name: "Yellow", color: "#CB912F" },
  { name: "Green", color: "#0F7B6C" },
  { name: "Blue", color: "#0B6E99" },
  { name: "Purple", color: "#6940A5" },
  { name: "Pink", color: "#AD1A72" },
  { name: "Red", color: "#E03E3E" },
];

const HIGHLIGHT_COLORS = [
  { name: "None", color: "" },
  { name: "Gray", color: "#F1F1EF" },
  { name: "Brown", color: "#F4EEEE" },
  { name: "Orange", color: "#FBECDD" },
  { name: "Yellow", color: "#FBF3DB" },
  { name: "Green", color: "#EDF3EC" },
  { name: "Blue", color: "#E7F3F8" },
  { name: "Purple", color: "#F6F3F9" },
  { name: "Pink", color: "#F9F0F5" },
  { name: "Red", color: "#FDEBEC" },
];

// ─── Extensions ──────────────────────────────────────────────────────────────

const extensions = [
  StarterKit.configure({
    bulletList: {
      HTMLAttributes: { class: "list-disc list-outside ml-4" },
    },
    orderedList: {
      HTMLAttributes: { class: "list-decimal list-outside ml-4" },
    },
    listItem: { HTMLAttributes: { class: "leading-relaxed" } },
    blockquote: {
      HTMLAttributes: {
        class:
          "border-l-3 border-neutral-300 pl-4 py-1 text-neutral-500 italic",
      },
    },
    heading: {
      levels: [1, 2, 3],
      HTMLAttributes: { class: "font-semibold text-neutral-900" },
    },
    code: {
      HTMLAttributes: {
        class:
          "bg-neutral-100 text-[#EB5757] text-[0.8125rem] font-mono px-1.5 py-0.5 rounded-md",
      },
    },
    codeBlock: false,
    horizontalRule: false,
    dropcursor: { color: "#14b8a6", width: 2 },
  }),
  HorizontalRule,
  TiptapLink.configure({
    HTMLAttributes: {
      class:
        "text-neutral-900 underline underline-offset-[3px] decoration-neutral-400 hover:decoration-neutral-900 cursor-pointer transition-colors",
    },
    openOnClick: false,
  }),
  TiptapImage.configure({
    HTMLAttributes: {
      class:
        "rounded-xl my-4 max-w-full shadow-sm border border-neutral-100 cursor-pointer",
    },
    allowBase64: true,
  }),
  TiptapUnderline,
  TextStyle,
  Color,
  HighlightExtension.configure({
    multicolor: true,
  }),
  TaskList.configure({
    HTMLAttributes: {
      class: "space-y-1 [&>li]:flex [&>li]:gap-2 [&>li]:items-start",
    },
  }),
  TaskItem.configure({ nested: true }),
  Placeholder.configure({
    placeholder: ({ node }) => {
      if (node.type.name === "heading") {
        return `Heading ${node.attrs.level}`;
      }
      return "Type '/' for commands…";
    },
  }),
  CharacterCount,
  // ── New extensions ──
  GlobalDragHandle.configure({
    dragHandleWidth: 20,
    scrollTreshold: 100,
  }),
  CodeBlockLowlight.configure({
    lowlight,
    HTMLAttributes: {
      class: "not-prose",
    },
  }),
  Youtube.configure({
    HTMLAttributes: { class: "not-prose" },
    inline: false,
    ccLanguage: "en",
  }),
  Mathematics.configure({
    HTMLAttributes: { class: "not-prose" },
  }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  Table.configure({
    resizable: true,
    HTMLAttributes: { class: "not-prose" },
  }),
  TableRow,
  TableCell,
  TableHeader,
  Superscript,
  Subscript,
  Callout,
];

// ─── Slash Command Triggers (via refs) ───────────────────────────────────────

let globalFileInputTrigger: (() => void) | null = null;
let globalAiImageTrigger: (() => void) | null = null;
let globalYoutubeTrigger: (() => void) | null = null;

// ─── Slash Command Items ─────────────────────────────────────────────────────

const suggestionItems = createSuggestionItems([
  // ── Basic Blocks ──
  {
    title: "Text",
    description: "Plain paragraph text",
    searchTerms: ["paragraph", "text", "plain"],
    icon: <Type className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode("paragraph")
        .run();
    },
  },
  {
    title: "Heading 1",
    description: "Large section heading",
    searchTerms: ["h1", "title", "heading"],
    icon: <Heading1 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode("heading", { level: 1 })
        .run();
    },
  },
  {
    title: "Heading 2",
    description: "Medium section heading",
    searchTerms: ["h2", "subtitle"],
    icon: <Heading2 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode("heading", { level: 2 })
        .run();
    },
  },
  {
    title: "Heading 3",
    description: "Small section heading",
    searchTerms: ["h3"],
    icon: <Heading3 className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode("heading", { level: 3 })
        .run();
    },
  },
  {
    title: "Bullet List",
    description: "Unordered list of items",
    searchTerms: ["ul", "bullets", "list"],
    icon: <List className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run();
    },
  },
  {
    title: "Numbered List",
    description: "Ordered list of items",
    searchTerms: ["ol", "numbered", "list"],
    icon: <ListOrdered className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run();
    },
  },
  {
    title: "To-do List",
    description: "Checklist with checkboxes",
    searchTerms: ["todo", "checklist", "tasks", "checkbox"],
    icon: <ListChecks className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run();
    },
  },
  {
    title: "Quote",
    description: "Blockquote for emphasis",
    searchTerms: ["blockquote", "callout", "quote"],
    icon: <Quote className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBlockquote().run();
    },
  },
  {
    title: "Divider",
    description: "Horizontal separator line",
    searchTerms: ["hr", "separator", "line", "divider"],
    icon: <Minus className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run();
    },
  },
  // ── Callouts ──
  {
    title: "Callout",
    description: "Highlighted info block",
    searchTerms: ["callout", "info", "tip", "note"],
    icon: <Info className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({
          type: "callout",
          attrs: { type: "info" },
          content: [{ type: "paragraph" }],
        })
        .run();
    },
  },
  {
    title: "Warning",
    description: "Warning callout block",
    searchTerms: ["warning", "caution", "alert"],
    icon: <AlertTriangle className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({
          type: "callout",
          attrs: { type: "warning" },
          content: [{ type: "paragraph" }],
        })
        .run();
    },
  },
  {
    title: "Success",
    description: "Success callout block",
    searchTerms: ["success", "done", "check"],
    icon: <CheckCircle className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent({
          type: "callout",
          attrs: { type: "success" },
          content: [{ type: "paragraph" }],
        })
        .run();
    },
  },
  // ── Media ──
  {
    title: "Image",
    description: "Upload an image file",
    searchTerms: ["image", "photo", "picture", "upload"],
    icon: <ImageIcon className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run();
      globalFileInputTrigger?.();
    },
  },
  {
    title: "AI Image",
    description: "Generate an image with AI",
    searchTerms: ["ai", "generate", "illustration"],
    icon: <Sparkles className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run();
      globalAiImageTrigger?.();
    },
  },
  {
    title: "YouTube",
    description: "Embed a YouTube video",
    searchTerms: ["youtube", "video", "embed"],
    icon: <YoutubeIcon className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run();
      globalYoutubeTrigger?.();
    },
  },
  // ── Advanced ──
  {
    title: "Table",
    description: "Insert a table with rows and columns",
    searchTerms: ["table", "grid", "spreadsheet"],
    icon: <TableIcon className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
        .run();
    },
  },
  {
    title: "Code Block",
    description: "Code with syntax highlighting",
    searchTerms: ["code", "codeblock", "programming"],
    icon: <CodeXml className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run();
    },
  },
  {
    title: "Math Equation",
    description: "LaTeX math expression",
    searchTerms: ["math", "equation", "latex", "formula", "katex"],
    icon: <Calculator className="h-4 w-4" />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .insertContent("$$E = mc^2$$")
        .run();
    },
  },
]);

// ─── Bubble Menu: Turn-Into Dropdown ─────────────────────────────────────────

function TurnIntoDropdown() {
  const { editor } = useEditor();
  const [open, setOpen] = useState(false);

  if (!editor) return null;

  const currentBlock = (() => {
    if (editor.isActive("heading", { level: 1 })) return "Heading 1";
    if (editor.isActive("heading", { level: 2 })) return "Heading 2";
    if (editor.isActive("heading", { level: 3 })) return "Heading 3";
    if (editor.isActive("bulletList")) return "Bullet List";
    if (editor.isActive("orderedList")) return "Numbered";
    if (editor.isActive("taskList")) return "To-do";
    if (editor.isActive("blockquote")) return "Quote";
    if (editor.isActive("codeBlock")) return "Code";
    return "Text";
  })();

  const options = [
    {
      label: "Text",
      icon: Type,
      action: () => editor.chain().focus().setParagraph().run(),
    },
    {
      label: "Heading 1",
      icon: Heading1,
      action: () =>
        editor.chain().focus().setNode("heading", { level: 1 }).run(),
    },
    {
      label: "Heading 2",
      icon: Heading2,
      action: () =>
        editor.chain().focus().setNode("heading", { level: 2 }).run(),
    },
    {
      label: "Heading 3",
      icon: Heading3,
      action: () =>
        editor.chain().focus().setNode("heading", { level: 3 }).run(),
    },
    {
      label: "Bullet List",
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Numbered",
      icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "To-do",
      icon: ListChecks,
      action: () => editor.chain().focus().toggleTaskList().run(),
    },
    {
      label: "Quote",
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      label: "Code",
      icon: CodeXml,
      action: () => editor.chain().focus().toggleCodeBlock().run(),
    },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-neutral-600 hover:bg-neutral-100 transition-colors whitespace-nowrap"
      >
        {currentBlock}
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 z-50 w-44 rounded-xl border border-neutral-200 bg-white shadow-xl shadow-black/10 overflow-hidden py-1">
            {options.map((opt) => (
              <button
                key={opt.label}
                onClick={() => {
                  opt.action();
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center gap-2.5 w-full px-3 py-2 text-xs text-left hover:bg-neutral-50 transition-colors",
                  currentBlock === opt.label
                    ? "text-teal-600 font-medium"
                    : "text-neutral-700"
                )}
              >
                <opt.icon className="h-3.5 w-3.5 shrink-0" />
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Bubble Menu: Link Editor ────────────────────────────────────────────────

function LinkButton() {
  const { editor } = useEditor();
  const [showInput, setShowInput] = useState(false);
  const [url, setUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const isActive = editor.isActive("link");

  const handleSetLink = () => {
    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
    } else {
      const href = url.match(/^https?:\/\//) ? url : `https://${url}`;
      editor.chain().focus().setLink({ href }).run();
    }
    setShowInput(false);
    setUrl("");
  };

  const handleOpen = () => {
    if (isActive) {
      editor.chain().focus().unsetLink().run();
    } else {
      const existing = editor.getAttributes("link").href || "";
      setUrl(existing);
      setShowInput(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className={cn(
          "p-1.5 rounded-md transition-colors",
          isActive
            ? "bg-neutral-800 text-white"
            : "text-neutral-600 hover:bg-neutral-100"
        )}
      >
        {isActive ? (
          <Unlink className="h-3.5 w-3.5" />
        ) : (
          <Link2 className="h-3.5 w-3.5" />
        )}
      </button>
      {showInput && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowInput(false)}
          />
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white shadow-xl shadow-black/10 p-1.5">
            <input
              ref={inputRef}
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSetLink();
                if (e.key === "Escape") setShowInput(false);
              }}
              placeholder="Paste link…"
              className="w-48 text-xs px-2.5 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400/40 focus:border-teal-300"
            />
            <button
              onClick={handleSetLink}
              className="px-2.5 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
            >
              Apply
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Bubble Menu: Color Picker ───────────────────────────────────────────────

function ColorDropdown() {
  const { editor } = useEditor();
  const [open, setOpen] = useState(false);

  if (!editor) return null;

  const currentColor =
    editor.getAttributes("textStyle").color || "inherit";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors relative"
      >
        <Palette className="h-3.5 w-3.5" />
        <span
          className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-3 h-0.5 rounded-full"
          style={{
            background:
              currentColor === "inherit" ? "#a3a3a3" : currentColor,
          }}
        />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full right-0 mt-1 z-50 w-52 rounded-xl border border-neutral-200 bg-white shadow-xl shadow-black/10 p-3 space-y-3">
            {/* Text colors */}
            <div>
              <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Text color
              </p>
              <div className="flex flex-wrap gap-1">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.name}
                    title={c.name}
                    onClick={() => {
                      if (c.color === "inherit") {
                        editor.chain().focus().unsetColor().run();
                      } else {
                        editor.chain().focus().setColor(c.color).run();
                      }
                      setOpen(false);
                    }}
                    className={cn(
                      "w-6 h-6 rounded-md border border-neutral-200 flex items-center justify-center text-xs font-bold transition-all hover:scale-110",
                      currentColor === c.color && "ring-2 ring-teal-400"
                    )}
                    style={{ color: c.color === "inherit" ? "#171717" : c.color }}
                  >
                    A
                  </button>
                ))}
              </div>
            </div>
            {/* Highlight colors */}
            <div>
              <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">
                Background
              </p>
              <div className="flex flex-wrap gap-1">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.name}
                    title={c.name}
                    onClick={() => {
                      if (!c.color) {
                        editor.chain().focus().unsetHighlight().run();
                      } else {
                        editor
                          .chain()
                          .focus()
                          .setHighlight({ color: c.color })
                          .run();
                      }
                      setOpen(false);
                    }}
                    className={cn(
                      "w-6 h-6 rounded-md border border-neutral-200 flex items-center justify-center text-[10px] font-bold text-neutral-700 transition-all hover:scale-110"
                    )}
                    style={{ background: c.color || "#fff" }}
                  >
                    A
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Bubble Menu: Alignment ──────────────────────────────────────────────────

function AlignmentButtons() {
  const { editor } = useEditor();
  if (!editor) return null;

  const alignments = [
    { name: "left", icon: AlignLeft },
    { name: "center", icon: AlignCenter },
    { name: "right", icon: AlignRight },
  ] as const;

  return (
    <>
      {alignments.map((a) => (
        <button
          key={a.name}
          onClick={() => editor.chain().focus().setTextAlign(a.name).run()}
          className={cn(
            "p-1.5 rounded-md transition-colors",
            editor.isActive({ textAlign: a.name })
              ? "bg-neutral-800 text-white"
              : "text-neutral-600 hover:bg-neutral-100"
          )}
        >
          <a.icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </>
  );
}

// ─── Bubble Menu: Table Controls ─────────────────────────────────────────────

function TableControls() {
  const { editor } = useEditor();
  if (!editor || !editor.isActive("table")) return null;

  return (
    <>
      <div className="w-px h-5 bg-neutral-200 mx-0.5" />
      <button
        onClick={() => editor.chain().focus().addColumnAfter().run()}
        title="Add column"
        className="p-1.5 rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors"
      >
        <Columns2 className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => editor.chain().focus().addRowAfter().run()}
        title="Add row"
        className="p-1.5 rounded-md text-neutral-600 hover:bg-neutral-100 transition-colors"
      >
        <Rows2 className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => editor.chain().focus().deleteColumn().run()}
        title="Delete column"
        className="p-1.5 rounded-md text-neutral-600 hover:bg-red-50 hover:text-red-500 transition-colors"
      >
        <SquareMinus className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => editor.chain().focus().deleteRow().run()}
        title="Delete row"
        className="p-1.5 rounded-md text-neutral-600 hover:bg-red-50 hover:text-red-500 transition-colors"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </>
  );
}

// ─── Bubble Menu Content (full) ──────────────────────────────────────────────

function BubbleMenuContent() {
  const { editor } = useEditor();
  if (!editor) return null;

  const formatItems = [
    {
      name: "bold",
      icon: Bold,
      isActive: editor.isActive("bold"),
      action: () => editor.chain().focus().toggleBold().run(),
    },
    {
      name: "italic",
      icon: Italic,
      isActive: editor.isActive("italic"),
      action: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      name: "underline",
      icon: Underline,
      isActive: editor.isActive("underline"),
      action: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      name: "strike",
      icon: Strikethrough,
      isActive: editor.isActive("strike"),
      action: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      name: "code",
      icon: Code,
      isActive: editor.isActive("code"),
      action: () => editor.chain().focus().toggleCode().run(),
    },
    {
      name: "superscript",
      icon: SuperscriptIcon,
      isActive: editor.isActive("superscript"),
      action: () => editor.chain().focus().toggleSuperscript().run(),
    },
    {
      name: "subscript",
      icon: SubscriptIcon,
      isActive: editor.isActive("subscript"),
      action: () => editor.chain().focus().toggleSubscript().run(),
    },
  ];

  return (
    <>
      <TurnIntoDropdown />
      <div className="w-px h-5 bg-neutral-200 mx-0.5" />

      {formatItems.map((item) => (
        <EditorBubbleItem key={item.name} onSelect={item.action}>
          <button
            className={cn(
              "p-1.5 rounded-md transition-colors",
              item.isActive
                ? "bg-neutral-800 text-white"
                : "text-neutral-600 hover:bg-neutral-100"
            )}
          >
            <item.icon className="h-3.5 w-3.5" />
          </button>
        </EditorBubbleItem>
      ))}

      <div className="w-px h-5 bg-neutral-200 mx-0.5" />
      <LinkButton />
      <ColorDropdown />

      <div className="w-px h-5 bg-neutral-200 mx-0.5" />
      <AlignmentButtons />

      <TableControls />
    </>
  );
}

// ─── AI Image Prompt Panel ───────────────────────────────────────────────────

function AiImagePanel({
  onGenerate,
  onClose,
  isGenerating,
  coverStyle,
}: {
  onGenerate: (concept: string) => void;
  onClose: () => void;
  isGenerating: boolean;
  coverStyle?: string | null;
}) {
  const [concept, setConcept] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept.trim() || isGenerating) return;
    onGenerate(concept.trim());
  };

  return (
    <div className="mx-4 mb-3 rounded-xl border border-teal-200 bg-teal-50/50 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-teal-600" />
          <span className="text-xs font-semibold text-teal-700">
            AI Image Generation
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md text-neutral-400 hover:text-neutral-600 hover:bg-white/60 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
          placeholder="Describe the image to generate…"
          disabled={isGenerating}
          autoFocus
          className="flex-1 text-sm bg-white border border-neutral-200 rounded-lg px-3 py-1.5 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 focus:border-teal-300 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!concept.trim() || isGenerating}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate
            </>
          )}
        </button>
      </form>
      {coverStyle && (
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-neutral-400">Style:</span>
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium text-teal-700 bg-teal-100 rounded-full capitalize">
            {coverStyle}
          </span>
        </div>
      )}
    </div>
  );
}

// ─── YouTube Embed Panel ─────────────────────────────────────────────────────

function YouTubePanel({
  onEmbed,
  onClose,
}: {
  onEmbed: (url: string) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    onEmbed(url.trim());
  };

  return (
    <div className="mx-4 mb-3 rounded-xl border border-red-200 bg-red-50/30 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <YoutubeIcon className="h-4 w-4 text-red-600" />
          <span className="text-xs font-semibold text-red-700">
            Embed YouTube Video
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md text-neutral-400 hover:text-neutral-600 hover:bg-white/60 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          autoFocus
          className="flex-1 text-sm bg-white border border-neutral-200 rounded-lg px-3 py-1.5 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-red-400/40 focus:border-red-300"
        />
        <button
          type="submit"
          disabled={!url.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          <YoutubeIcon className="h-3.5 w-3.5" />
          Embed
        </button>
      </form>
    </div>
  );
}

// ─── Editor Component ────────────────────────────────────────────────────────

interface StrategyNarrativeEditorProps {
  value: string;
  onChange: (value: string) => void;
  projectId?: number;
  coverStyle?: string | null;
  coverPrompt?: string | null;
}

export function StrategyNarrativeEditor({
  value,
  onChange,
  projectId,
  coverStyle,
}: StrategyNarrativeEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<any>(null);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showYoutubePanel, setShowYoutubePanel] = useState(false);
  const [charCount, setCharCount] = useState({ chars: 0, words: 0 });

  const initialContent = useMemo((): JSONContent | undefined => {
    if (!value) return undefined;
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object" && parsed.type === "doc") {
        return parsed;
      }
    } catch {
      // Not JSON — treat as plain text (legacy)
    }
    return {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: value ? [{ type: "text", text: value }] : [],
        },
      ],
    };
  }, [value]);

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editorRef.current) return;
      const base64 = await fileToBase64(file);
      editorRef.current.chain().focus().setImage({ src: base64 }).run();
      e.target.value = "";
    },
    []
  );

  const handleAiGenerate = useCallback(
    async (concept: string) => {
      if (!projectId || !editorRef.current) {
        toast.error("Project context required for AI generation");
        return;
      }

      const editor = editorRef.current;
      const placeholderId = `__ai_placeholder_${Date.now()}`;
      const placeholderSrc = makeShimmerPlaceholder(placeholderId);

      editor
        .chain()
        .focus()
        .setImage({ src: placeholderSrc, alt: placeholderId })
        .run();

      setIsGeneratingAi(true);

      try {
        const res = await fetch("/api/generate-narrative-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId, concept, style: coverStyle }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Image generation failed");
        }

        const { image } = await res.json();
        const { doc } = editor.state;
        let placeholderPos: number | null = null;

        doc.descendants((node: any, pos: number) => {
          if (
            node.type.name === "image" &&
            node.attrs.alt === placeholderId
          ) {
            placeholderPos = pos;
            return false;
          }
        });

        if (placeholderPos !== null) {
          const tr = editor.state.tr;
          tr.setNodeMarkup(placeholderPos, undefined, {
            src: image,
            alt: "AI generated illustration",
          });
          editor.view.dispatch(tr);
        }

        setShowAiPanel(false);
        toast.success("AI image generated!");
      } catch (err) {
        const { doc } = editor.state;
        let placeholderPos: number | null = null;

        doc.descendants((node: any, pos: number) => {
          if (
            node.type.name === "image" &&
            node.attrs.alt === placeholderId
          ) {
            placeholderPos = pos;
            return false;
          }
        });

        if (placeholderPos !== null) {
          const tr = editor.state.tr;
          tr.delete(placeholderPos, placeholderPos + 1);
          editor.view.dispatch(tr);
        }

        toast.error(
          err instanceof Error ? err.message : "Image generation failed"
        );
      } finally {
        setIsGeneratingAi(false);
      }
    },
    [projectId, coverStyle]
  );

  const handleYoutubeEmbed = useCallback((url: string) => {
    if (!editorRef.current) return;
    editorRef.current.chain().focus().setYoutubeVideo({ src: url }).run();
    setShowYoutubePanel(false);
  }, []);

  // Register triggers for slash commands
  globalFileInputTrigger = () => fileInputRef.current?.click();
  globalAiImageTrigger = () => setShowAiPanel(true);
  globalYoutubeTrigger = () => setShowYoutubePanel(true);

  return (
    <div className="rounded-xl border border-neutral-200/60 bg-white overflow-hidden relative group/editor">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Toolbar */}
      <div className="flex items-center gap-1 px-4 pt-3 pb-1 border-b border-neutral-100">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50 rounded-lg transition-colors"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Image</span>
        </button>
        {projectId && (
          <button
            type="button"
            onClick={() => setShowAiPanel(!showAiPanel)}
            disabled={isGeneratingAi}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg transition-colors",
              showAiPanel
                ? "text-teal-700 bg-teal-50"
                : "text-neutral-500 hover:text-teal-700 hover:bg-teal-50"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Image</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowYoutubePanel(!showYoutubePanel)}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg transition-colors",
            showYoutubePanel
              ? "text-red-700 bg-red-50"
              : "text-neutral-500 hover:text-red-700 hover:bg-red-50"
          )}
        >
          <YoutubeIcon className="h-3.5 w-3.5" />
          <span>Video</span>
        </button>
        <button
          type="button"
          onClick={() =>
            editorRef.current
              ?.chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50 rounded-lg transition-colors"
        >
          <TableIcon className="h-3.5 w-3.5" />
          <span>Table</span>
        </button>
        <button
          type="button"
          onClick={() =>
            editorRef.current?.chain().focus().toggleCodeBlock().run()
          }
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50 rounded-lg transition-colors"
        >
          <CodeXml className="h-3.5 w-3.5" />
          <span>Code</span>
        </button>

        {/* Character count (right-aligned) */}
        <div className="ml-auto text-[10px] text-neutral-400 tabular-nums">
          {charCount.words} words · {charCount.chars} chars
        </div>
      </div>

      {/* AI Image Panel */}
      {showAiPanel && (
        <AiImagePanel
          onGenerate={handleAiGenerate}
          onClose={() => setShowAiPanel(false)}
          isGenerating={isGeneratingAi}
          coverStyle={coverStyle}
        />
      )}

      {/* YouTube Panel */}
      {showYoutubePanel && (
        <YouTubePanel
          onEmbed={handleYoutubeEmbed}
          onClose={() => setShowYoutubePanel(false)}
        />
      )}

      <EditorRoot>
        <EditorContent
          extensions={extensions}
          initialContent={initialContent}
          onCreate={({ editor }) => {
            editorRef.current = editor;
            setCharCount({
              chars: editor.storage.characterCount.characters(),
              words: editor.storage.characterCount.words(),
            });
          }}
          onUpdate={({ editor }) => {
            editorRef.current = editor;
            onChange(JSON.stringify(editor.getJSON()));
            setCharCount({
              chars: editor.storage.characterCount.characters(),
              words: editor.storage.characterCount.words(),
            });
          }}
          editorProps={{
            attributes: {
              class:
                "prose prose-sm prose-neutral max-w-none min-h-[300px] px-8 py-5 focus:outline-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-4 [&_h1]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-3 [&_h2]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_p]:mb-3 [&_p]:leading-relaxed [&_p]:text-neutral-600 [&_hr]:my-6 [&_hr]:border-neutral-200",
            },
            handleDOMEvents: {
              keydown: (_view, event) => handleCommandNavigation(event),
            },
            handlePaste: (view, event) =>
              handleImagePaste(view, event, uploadFn),
            handleDrop: (view, event, _slice, moved) =>
              handleImageDrop(view, event, moved, uploadFn),
          }}
        >
          {/* Bubble toolbar */}
          <EditorBubble
            tippyOptions={{ placement: "top", maxWidth: "none" }}
            className="flex items-center gap-0.5 rounded-xl border border-neutral-200 bg-white/95 backdrop-blur-sm shadow-xl shadow-black/10 p-1"
          >
            <BubbleMenuContent />
          </EditorBubble>

          {/* Slash command menu */}
          <EditorCommand className="z-50 max-h-80 w-72 overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-xl shadow-black/10 py-1">
            <EditorCommandEmpty className="px-4 py-3 text-sm text-neutral-400">
              No results
            </EditorCommandEmpty>
            <EditorCommandList>
              {suggestionItems.map((item) => (
                <EditorCommandItem
                  key={item.title}
                  value={item.title}
                  onCommand={(val) => (item as any).command(val)}
                  className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-neutral-50 cursor-pointer transition-colors aria-selected:bg-neutral-50"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg border border-neutral-200 bg-white shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-neutral-800 text-[13px]">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate">
                      {item.description}
                    </div>
                  </div>
                </EditorCommandItem>
              ))}
            </EditorCommandList>
          </EditorCommand>
        </EditorContent>
      </EditorRoot>
    </div>
  );
}

// ─── Read-only Viewer ────────────────────────────────────────────────────────

const viewerExtensions = [
  StarterKit.configure({
    bulletList: {
      HTMLAttributes: { class: "list-disc list-outside ml-4" },
    },
    orderedList: {
      HTMLAttributes: { class: "list-decimal list-outside ml-4" },
    },
    listItem: { HTMLAttributes: { class: "leading-relaxed" } },
    blockquote: {
      HTMLAttributes: {
        class:
          "border-l-3 border-neutral-300 pl-4 py-1 text-neutral-500 italic",
      },
    },
    heading: {
      levels: [1, 2, 3],
      HTMLAttributes: { class: "font-semibold text-neutral-900" },
    },
    code: {
      HTMLAttributes: {
        class:
          "bg-neutral-100 text-[#EB5757] text-[0.8125rem] font-mono px-1.5 py-0.5 rounded-md",
      },
    },
    codeBlock: false,
    horizontalRule: false,
  }),
  HorizontalRule,
  TiptapLink.configure({
    HTMLAttributes: {
      class:
        "text-neutral-900 underline underline-offset-[3px] decoration-neutral-400 hover:decoration-neutral-900 cursor-pointer transition-colors",
    },
    openOnClick: true,
  }),
  TiptapImage.configure({
    HTMLAttributes: {
      class: "rounded-xl my-4 max-w-full shadow-sm border border-neutral-100",
    },
    allowBase64: true,
  }),
  TiptapUnderline,
  TextStyle,
  Color,
  HighlightExtension.configure({ multicolor: true }),
  TaskList.configure({
    HTMLAttributes: {
      class: "space-y-1 [&>li]:flex [&>li]:gap-2 [&>li]:items-start",
    },
  }),
  TaskItem.configure({ nested: true }),
  // Viewer-only extensions (rendering support)
  CodeBlockLowlight.configure({
    lowlight,
    HTMLAttributes: { class: "not-prose" },
  }),
  Youtube.configure({
    HTMLAttributes: { class: "not-prose" },
    inline: false,
  }),
  Mathematics.configure({
    HTMLAttributes: { class: "not-prose" },
  }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  Table.configure({
    resizable: false,
    HTMLAttributes: { class: "not-prose" },
  }),
  TableRow,
  TableCell,
  TableHeader,
  Superscript,
  Subscript,
  Callout,
];

interface NarrativeViewerProps {
  content: string;
}

export function NarrativeViewer({ content }: NarrativeViewerProps) {
  const initialContent = useMemo((): JSONContent | undefined => {
    if (!content) return undefined;
    try {
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object" && parsed.type === "doc") {
        return parsed;
      }
    } catch {
      // Not JSON — legacy text
    }
    return {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: content ? [{ type: "text", text: content }] : [],
        },
      ],
    };
  }, [content]);

  return (
    <EditorRoot>
      <EditorContent
        extensions={viewerExtensions}
        initialContent={initialContent}
        editable={false}
        editorProps={{
          attributes: {
            class:
              "prose prose-sm prose-neutral max-w-none [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-4 [&_h1]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-3 [&_h2]:mt-5 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_p]:mb-3 [&_p]:leading-relaxed [&_p]:text-neutral-600 [&_hr]:my-6 [&_hr]:border-neutral-200",
          },
        }}
      />
    </EditorRoot>
  );
}
