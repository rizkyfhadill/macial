"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/pagination";

function pageNumbers(page: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const numbers = new Set([1, totalPages, page - 1, page, page + 1]);
  const ordered = Array.from(numbers).filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  ordered.forEach((value, index) => {
    const previous = ordered[index - 1];
    if (previous && value - previous > 1) result.push("ellipsis");
    result.push(value);
  });
  return result;
}

export function Pagination({
  pagination,
  onPageChange,
  itemLabel = "items",
  className,
}: {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
}) {
  if (pagination.total <= pagination.pageSize) return null;

  const start = (pagination.page - 1) * pagination.pageSize + 1;
  const end = Math.min(pagination.page * pagination.pageSize, pagination.total);

  return (
    <nav className={cn("flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between", className)} aria-label="Pagination">
      <p className="text-xs text-ink-soft">
        Showing <span className="font-medium text-ink">{start}–{end}</span> of <span className="font-medium text-ink">{pagination.total}</span> {itemLabel}
      </p>
      <div className="flex items-center justify-between gap-1 sm:justify-end">
        <Button variant="secondary" size="sm" onClick={() => onPageChange(pagination.page - 1)} disabled={pagination.page <= 1} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>
        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers(pagination.page, pagination.totalPages).map((value, index) =>
            value === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="grid h-9 w-7 place-items-center text-gray-400"><MoreHorizontal className="h-4 w-4" /></span>
            ) : (
              <button
                key={value}
                type="button"
                onClick={() => onPageChange(value)}
                className={cn(
                  "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-xs font-medium transition-colors",
                  value === pagination.page ? "bg-ink text-white" : "text-ink-soft hover:bg-gray-100 hover:text-ink"
                )}
                aria-current={value === pagination.page ? "page" : undefined}
              >
                {value}
              </button>
            )
          )}
        </div>
        <span className="text-xs font-medium text-ink-soft sm:hidden">{pagination.page} / {pagination.totalPages}</span>
        <Button variant="secondary" size="sm" onClick={() => onPageChange(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages} aria-label="Next page">
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
