import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { RequestDocument } from '../../../shared/models/student.model';

export interface RequestDocumentRequest {
  title: string;
  description: string;
  fileName?: string;
  fileUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminRequestDocumentService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/admin/request-documents';

  list() { return this.http.get<RequestDocument[]>(this.base); }
  create(request: RequestDocumentRequest) { return this.http.post<RequestDocument>(this.base, request); }
  update(id: number, request: RequestDocumentRequest) {
    return this.http.put<RequestDocument>(`${this.base}/${id}`, request);
  }
  delete(id: number) { return this.http.delete<void>(`${this.base}/${id}`); }
  upload(file: File) {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<{ id: number; fileName: string; contentType?: string; url: string }>('/api/files', body);
  }
}
