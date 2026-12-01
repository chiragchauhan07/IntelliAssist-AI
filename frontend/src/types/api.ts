export type DocumentInfo = { id: string; name: string; size: number; status?: string; chunks?: number };
export type Citation = { source: string | null; page: number | null };
export type ChatResult = { answer: string; sources: Citation[]; status: string };

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}
