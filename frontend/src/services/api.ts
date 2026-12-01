import { ApiError, type ChatResult, type DocumentInfo } from "@/types/api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";
const storedSession = localStorage.getItem("intelliassist-session");
export const sessionId = storedSession ?? crypto.randomUUID();
if (!storedSession) localStorage.setItem("intelliassist-session", sessionId);

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "X-Session-ID": sessionId, ...init.headers },
    });
  } catch {
    throw new ApiError("The IntelliAssist backend could not be reached. Start the API and try again.", 0);
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(body.detail ?? `Request failed (${response.status}).`, response.status);
  return body as T;
}

export const api = {
  health: () => request<{ status: string }>("/api/health"),
  documents: async () => (await request<{ documents: DocumentInfo[] }>("/api/documents")).documents,
  upload: async (files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append("files", file));
    return request<{ documents: DocumentInfo[] }>("/api/documents/upload", { method: "POST", body: form });
  },
  remove: (id: string) => request<{ removed: string }>(`/api/documents/${id}`, { method: "DELETE" }),
  chat: (question: string) => request<ChatResult>("/api/chat", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }),
  }),
  summarize: (documentId: string, summaryType: string) => request<{ summary: string }>("/api/summarize", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ document_id: documentId, summary_type: summaryType }),
  }),
  analyze: (text: string, analysisType: string) => request<{ result: string }>("/api/analyze", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, analysis_type: analysisType }),
  }),
};
