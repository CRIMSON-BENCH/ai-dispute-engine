import React from "react";

// Minimal, dependency-free markdown renderer for the shared legal pages
// (@crimson-bench/core/legal returns markdown: #/##/### headings, - lists, **bold**, [links]).

type Node = React.ReactNode;

function renderInline(text: string, keyPrefix: string): Node[] {
  const nodes: Node[] = [];
  const regex = /(\*\*([^*]+)\*\*)|(\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[1]) {
      nodes.push(<strong key={`${keyPrefix}-b-${i}`}>{m[2]}</strong>);
    } else if (m[3]) {
      nodes.push(
        <a
          key={`${keyPrefix}-a-${i}`}
          href={m[5]}
          className="text-brand-700 underline hover:text-brand-800 dark:text-brand-400"
        >
          {m[4]}
        </a>,
      );
    }
    last = regex.lastIndex;
    i++;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function renderMarkdown(md: string): Node {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: Node[] = [];
  let list: string[] = [];
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (para.length) {
      out.push(
        <p key={`p-${key++}`} className="mt-4 leading-relaxed text-slate-700 dark:text-slate-300">
          {renderInline(para.join(" "), `p${key}`)}
        </p>,
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const items = list;
      out.push(
        <ul key={`ul-${key++}`} className="mt-4 list-disc space-y-2 pl-6 text-slate-700 dark:text-slate-300">
          {items.map((li, idx) => (
            <li key={idx}>{renderInline(li, `li${key}-${idx}`)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^### /.test(line)) {
      flushPara();
      flushList();
      out.push(
        <h3 key={`h3-${key++}`} className="mt-8 text-lg font-semibold text-slate-900 dark:text-white">
          {renderInline(line.slice(4), `h3${key}`)}
        </h3>,
      );
    } else if (/^## /.test(line)) {
      flushPara();
      flushList();
      out.push(
        <h2 key={`h2-${key++}`} className="mt-10 text-xl font-bold text-slate-900 dark:text-white">
          {renderInline(line.slice(3), `h2${key}`)}
        </h2>,
      );
    } else if (/^# /.test(line)) {
      flushPara();
      flushList();
      out.push(
        <h1 key={`h1-${key++}`} className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {renderInline(line.slice(2), `h1${key}`)}
        </h1>,
      );
    } else if (/^[-*] /.test(line)) {
      flushPara();
      list.push(line.slice(2));
    } else if (line === "") {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return <>{out}</>;
}
