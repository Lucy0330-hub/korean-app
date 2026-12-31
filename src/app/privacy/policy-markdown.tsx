import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { linkClass } from "@/lib/ui/styles";

// react-markdown passes its syntax-tree `node` to every component; keep it off the DOM.
function withoutNode<P extends { node?: unknown }>(props: P): Omit<P, "node"> {
  const { node, ...rest } = props;
  void node;
  return rest;
}

// Syntax-tree (hast) types, taken from react-markdown so no extra type package is needed.
type Element = NonNullable<ExtraProps["node"]>;
type ElementContent = Element["children"][number];

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

/** Names a table region after its header cells, so each table gets a distinct accessible name. */
export function tableLabel(table: Element | undefined): string {
  const headerRow = table?.children
    .filter((child): child is Element => child.type === "element" && child.tagName === "thead")
    .flatMap((thead) => thead.children)
    .find((child): child is Element => child.type === "element" && child.tagName === "tr");
  const headers = headerRow?.children.map(textOf).map((t) => t.trim()).filter(Boolean) ?? [];
  return headers.length ? `Bảng: ${headers.join(", ")}` : "Bảng";
}

// Map each markdown element to Tailwind classes. Tables get a scroll wrapper so a
// 375 px screen never scrolls the whole page sideways (KOR-12 AC5).
const components: Components = {
  h1: (props) => (
    <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50" {...withoutNode(props)} />
  ),
  h2: (props) => (
    <h2
      className="mt-12 border-b border-zinc-200 pb-2 text-2xl font-semibold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50"
      {...withoutNode(props)}
    />
  ),
  h3: (props) => (
    <h3 className="mt-8 text-xl font-semibold text-zinc-950 dark:text-zinc-50" {...withoutNode(props)} />
  ),
  p: (props) => <p className="mt-4" {...withoutNode(props)} />,
  ul: (props) => <ul className="mt-4 list-disc space-y-2 pl-6" {...withoutNode(props)} />,
  strong: (props) => (
    <strong className="font-semibold text-zinc-950 dark:text-zinc-50" {...withoutNode(props)} />
  ),
  a: (props) => <a className={linkClass} {...withoutNode(props)} />,
  table: (props) => (
    // Focusable so keyboard users can scroll a wide table on a small screen.
    <div
      role="region"
      aria-label={tableLabel(props.node)}
      tabIndex={0}
      className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-300"
    >
      <table className="w-full min-w-xl border-collapse text-left text-sm" {...withoutNode(props)} />
    </div>
  ),
  th: (props) => (
    <th
      className="border-b-2 border-zinc-300 px-3 py-2 align-top font-semibold text-zinc-950 dark:border-zinc-700 dark:text-zinc-50"
      {...withoutNode(props)}
    />
  ),
  td: (props) => (
    <td className="border-b border-zinc-200 px-3 py-2 align-top dark:border-zinc-800" {...withoutNode(props)} />
  ),
};

export function PolicyMarkdown({ markdown }: { markdown: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {markdown}
    </Markdown>
  );
}
