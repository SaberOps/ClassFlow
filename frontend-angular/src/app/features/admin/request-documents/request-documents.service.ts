import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface AdminRequestDocument {
  id: number;
  title: string;
  description?: string | null;
  fileName: string;
  fileUrl: string;
  publishedAt: string;
}

export interface UploadedFile {
  id: number;
  fileName: string;
  contentType?: string;
  url: string;
}

@Injectable({ providedIn: 'root' })
export class RequestDocumentsAdminService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/admin/request-documents';

  list() {
    return this.http.get<AdminRequestDocument[]>(this.base);
  }

  upload(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<UploadedFile>('/api/files', form);
  }

  create(body: { title: string; description: string; fileUrl: string }) {
    return this.http.post<AdminRequestDocument>(this.base, body);
  }

  update(id: number, body: { title: string; description: string; fileUrl: string }) {
    return this.http.put<AdminRequestDocument>(`${this.base}/${id}`, body);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
