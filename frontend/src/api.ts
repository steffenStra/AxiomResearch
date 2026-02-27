const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaperStatus = "uploaded" | "processed";

export interface Paper {
  id: string;
  title: string | null;
  authors: string[];
  abstract: string | null;
  file_path: string;
  status: PaperStatus;
  uploaded_at: string;
}

export interface UploadResponse {
  id: string;
  filename: string;
  status: PaperStatus;
}

export interface HealthResponse {
  status: string;
}

export interface AskQuestionResponse {
  question: string;
  answer: string;
}

// ─── Error ────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const isFormData = init.body instanceof FormData;
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      // Let the browser set Content-Type for multipart (it needs to add the boundary)
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new ApiError(response.status, text);
  }

  // 204 No Content
  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}

// ─── Endpoints ────────────────────────────────────────────────────────────────


export const api = {
  health: {
    get: () => request<HealthResponse>("/health"),
  },

  papers: {
    list: () => request<Paper[]>("/papers/fetch_all"),

    get: (id: string) => request<Paper>(`/papers/fetch_one/${id}`),

    upload: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return request<UploadResponse>("/papers", { method: "POST", body });
    },

    fileUrl: (id: string) => `${BASE_URL}/papers/file/${id}`,

    delete: (id: string) =>
      request<void>(`/papers/${id}`, { method: "DELETE" }),
  },

  chat: {
    askQuestion: (question: string, paper_id?: string) =>
      request<AskQuestionResponse>("/chat/ask_question", {
        method: "POST",
        body: JSON.stringify({ question, paper_id: paper_id || null }),
      }),

    research: (question: string) =>
      request<AskQuestionResponse>("/chat/research", {
        method: "POST",
        body: JSON.stringify({ question }),
      }),
  }
};