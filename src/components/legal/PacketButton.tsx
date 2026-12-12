"use client";

import { FileDown } from "lucide-react";
import { buildPacketHtml, type PacketInput } from "@/lib/packet";

// Opens the court-ready packet in a new window and triggers the browser's Save-as-PDF. Falls back
// to downloading the packet as a self-contained .html file if the popup is blocked.
export function PacketButton({ data, className }: { data: PacketInput; className?: string }) {
  function open() {
    const html = buildPacketHtml(data);
    const w = typeof window !== "undefined" ? window.open("", "_blank") : null;
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      return;
    }
    // Popup blocked — download the packet instead.
    try {
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "dispute-packet.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      onClick={open}
      className={
        className ??
        "inline-flex items-center justify-center gap-2 rounded-lg border border-brand-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 dark:border-brand-700 dark:bg-slate-900 dark:text-brand-300"
      }
    >
      <FileDown className="h-4 w-4" aria-hidden />
      Download court-ready packet (PDF)
    </button>
  );
}
