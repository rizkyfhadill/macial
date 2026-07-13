"use client";

import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import { AlertCircle, ArrowRight, Calendar, CheckCircle2, Clock, Download, FileArchive, FileSpreadsheet, FileText, Loader2, Upload, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { buildPagination, DASHBOARD_PAGE_SIZE } from "@/lib/pagination";

const allowedPlatforms = ["facebook", "instagram", "x", "threads", "pinterest", "tiktok", "linkedin", "youtube"] as const;
type Platform = (typeof allowedPlatforms)[number];
type ImportedRow = { caption: string; date: string; time: string; platforms: Platform[]; tags: string[]; error?: string };

function normalisePlatforms(value: unknown): Platform[] {
  const aliases: Record<string, Platform> = { twitter: "x", "x twitter": "x", "youtube shorts": "youtube", yt: "youtube" };
  return String(value ?? "").split(/[,;|]/).map((item) => item.trim().toLowerCase()).map((item) => aliases[item] ?? item).filter((item): item is Platform => allowedPlatforms.includes(item as Platform));
}

function readRow(row: Record<string, unknown>): ImportedRow {
  const values = Object.fromEntries(Object.entries(row).map(([key, value]) => [key.trim().toLowerCase().replace(/[ _-]/g, ""), value]));
  const caption = String(values.caption ?? values.text ?? "").trim();
  const date = String(values.date ?? "").trim();
  const time = String(values.time ?? "").trim();
  const platforms = normalisePlatforms(values.platforms ?? values.platform);
  const tags = String(values.tags ?? "").split(/[,;|]/).map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean);
  let error = "";
  if (!caption) error = "Caption is required";
  else if (!platforms.length) error = "Add at least one supported platform";
  else if (date && Number.isNaN(new Date(`${date}T${time || "09:00"}`).getTime())) error = "Invalid date or time";
  return { caption, date, time, platforms, tags, error: error || undefined };
}

export default function BulkUploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ImportedRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [queueing, setQueueing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const previewPagination = useMemo(() => buildPagination(rows.length, previewPage), [rows.length, previewPage]);
  const previewRows = rows.slice((previewPagination.page - 1) * DASHBOARD_PAGE_SIZE, previewPagination.page * DASHBOARD_PAGE_SIZE);
  const invalidCount = rows.filter((row) => row.error).length;

  const parseWorkbook = (buffer: ArrayBuffer) => {
    const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" }).map(readRow);
  };

  const processFile = async (file: File) => {
    setProcessing(true);
    setError("");
    setNotice("");
    setFileName(file.name);
    try {
      let buffer = await file.arrayBuffer();
      if (file.name.toLowerCase().endsWith(".zip")) {
        const zip = await JSZip.loadAsync(buffer);
        const source = Object.values(zip.files).find((entry) => !entry.dir && /\.(csv|tsv|xlsx|xls)$/i.test(entry.name));
        if (!source) throw new Error("ZIP must include a CSV, TSV, XLSX, or XLS file.");
        buffer = await source.async("arraybuffer");
      }
      const imported = parseWorkbook(buffer);
      if (!imported.length) throw new Error("No data rows were found. Use the provided template headings.");
      setRows(imported);
      setPreviewPage(1);
    } catch (parseError) {
      setRows([]);
      setError(parseError instanceof Error ? parseError.message : "Unable to read that file.");
    } finally {
      setProcessing(false);
    }
  };

  const queuePosts = async () => {
    const valid = rows.filter((row) => !row.error);
    if (!valid.length) return;
    setQueueing(true);
    setError("");
    setNotice("");
    try {
      const payload = valid.map((row) => ({
        caption: row.caption,
        platforms: row.platforms,
        tags: row.tags,
        scheduledAt: row.date ? new Date(`${row.date}T${row.time || "09:00"}`).toISOString() : null,
      }));
      const response = await fetch("/api/posts/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows: payload }) });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Unable to queue posts.");
      setNotice(`${data.count} posts are now in your queue.`);
      setRows([]);
      setFileName("");
      setPreviewPage(1);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setQueueing(false);
    }
  };

  const downloadTemplate = () => {
    const csv = "caption,date,time,platforms,tags\n\"Launch announcement 🚀\",2026-12-15,10:00,instagram|linkedin,#launch|#product\n\"Weekly tips thread\",2026-12-16,14:00,x|threads,#tips";
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "macial-bulk-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-ink">Bulk Upload</h1><p className="mt-1 text-sm text-ink-soft">Import posts from CSV, TSV, Excel, or a ZIP containing a spreadsheet.</p></div>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ label: "CSV", icon: FileText, desc: "Comma-separated" }, { label: "Excel", icon: FileSpreadsheet, desc: ".xlsx / .xls" }, { label: "ZIP", icon: FileArchive, desc: "Contains a sheet" }, { label: "TSV", icon: FileText, desc: "Tab-separated" }].map((format) => <Card key={format.label} className="flex items-center gap-3 p-4"><div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><format.icon className="h-5 w-5" /></div><div><div className="text-sm font-semibold text-ink">{format.label}</div><div className="text-xs text-ink-soft">{format.desc}</div></div></Card>)}</div>
      {notice && <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" />{notice}</div>}
      {error && <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"><AlertCircle className="h-4 w-4" />{error}</div>}

      {!rows.length ? <Card className="p-5 sm:p-8"><div onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(event) => { event.preventDefault(); setDragOver(false); const file = event.dataTransfer.files[0]; if (file) void processFile(file); }} className={cn("flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all sm:p-12", dragOver ? "border-brand-500 bg-brand-50/50" : "border-gray-200 hover:border-brand-300")}><div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"><Upload className="h-8 w-8" /></div><h3 className="mt-4 text-lg font-semibold text-ink">Drop your spreadsheet here</h3><p className="mt-1 text-sm text-ink-soft">or choose CSV, TSV, Excel, or ZIP</p><input ref={inputRef} type="file" accept=".csv,.tsv,.xlsx,.xls,.zip" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void processFile(file); }} /><Button className="mt-4" onClick={() => inputRef.current?.click()} disabled={processing}>{processing ? <><Loader2 className="h-4 w-4 animate-spin" />Reading {fileName}…</> : <><Upload className="h-4 w-4" />Browse files</>}</Button></div><div className="mt-6 flex flex-col gap-3 rounded-xl bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><FileSpreadsheet className="h-5 w-5 text-brand-600" /><div><div className="text-sm font-medium text-ink">Need a starting point?</div><div className="text-xs text-ink-soft">Download the validated import template.</div></div></div><Button variant="secondary" size="sm" onClick={downloadTemplate}><Download className="h-4 w-4" />Template</Button></div></Card> : <Card className="overflow-hidden"><div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4"><div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-5 w-5" /></div><div className="min-w-0"><div className="truncate text-sm font-semibold text-ink">{fileName} is ready for review</div><div className="text-xs text-ink-soft">{rows.length} posts found{invalidCount ? ` · ${invalidCount} need attention` : ""}</div></div></div><Button variant="ghost" size="icon" onClick={() => { setRows([]); setFileName(""); setPreviewPage(1); }}><X className="h-4 w-4" /></Button></div><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-gray-100 bg-gray-50/50 text-left text-xs uppercase tracking-wider text-ink-soft"><th className="p-3 font-semibold">Caption</th><th className="p-3 font-semibold"><span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Date</span></th><th className="p-3 font-semibold"><span className="flex items-center gap-1"><Clock className="h-3 w-3" />Time</span></th><th className="p-3 font-semibold">Platforms</th><th className="p-3 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-gray-100">{previewRows.map((row, index) => <tr key={(previewPagination.page - 1) * DASHBOARD_PAGE_SIZE + index} className="hover:bg-gray-50/50"><td className="max-w-xs truncate p-3 font-medium text-ink">{row.caption || "—"}</td><td className="p-3 text-ink-soft">{row.date || "Queue now"}</td><td className="p-3 text-ink-soft">{row.time || "—"}</td><td className="p-3"><Badge variant="brand">{row.platforms.join(", ") || "—"}</Badge></td><td className="p-3">{row.error ? <span className="text-xs text-red-600">{row.error}</span> : <Badge variant="success">Ready</Badge>}</td></tr>)}</tbody></table></div><Pagination pagination={previewPagination} onPageChange={setPreviewPage} itemLabel="import rows" /><div className="flex flex-col gap-3 border-t border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-ink-soft">Only valid rows ({rows.length - invalidCount}) will be queued.</p><div className="flex gap-2"><Button variant="secondary" size="sm" onClick={() => { setRows([]); setFileName(""); setPreviewPage(1); }}>Cancel</Button><Button size="sm" disabled={queueing || rows.length === invalidCount} onClick={() => void queuePosts()}>{queueing ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Queue {rows.length - invalidCount} Posts <ArrowRight className="h-4 w-4" /></>}</Button></div></div></Card>}
    </div>
  );
}
