import type { PaginationMeta } from "@/lib/pagination";

export type PaginatedResponse<T> = {
  items: T[];
  pagination: PaginationMeta;
};
