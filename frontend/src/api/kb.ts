import client from './client';

export interface DocumentInfo {
  id: string;
  filename: string;
  title: string | null;
  doc_type: string;
  size: number;
  status: string;
  chunk_count: number;
  created_at: string;
}

export interface KbStats {
  total_documents: number;
  ready_documents: number;
  processing_documents: number;
  failed_documents: number;
  total_chunks: number;
}

export const kbApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return client.post<DocumentInfo>('/kb/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  list: (params?: { skip?: number; limit?: number; status?: string }) =>
    client.get<{ total: number; items: DocumentInfo[] }>('/kb/documents', { params }),

  get: (id: string) =>
    client.get<DocumentInfo>(`/kb/documents/${id}`),

  delete: (id: string) =>
    client.delete(`/kb/documents/${id}`),

  stats: () =>
    client.get<KbStats>('/kb/stats'),
};
