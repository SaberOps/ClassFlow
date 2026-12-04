import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RequestDocumentsAdminService } from './request-documents.service';

describe('RequestDocumentsAdminService', () => {
  let service: RequestDocumentsAdminService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RequestDocumentsAdminService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uploads files through the shared authenticated storage endpoint', () => {
    const file = new File(['form'], 'form.pdf', { type: 'application/pdf' });

    service.upload(file).subscribe();

    const request = http.expectOne('/api/files');
    expect(request.request.method).toBe('POST');
    expect(request.request.body instanceof FormData).toBeTrue();
    expect((request.request.body as FormData).get('file')).toBe(file);
    request.flush({ id: 41, fileName: 'form.pdf', url: '/api/files/41' });
  });

  it('creates and deletes administrator-managed documents', () => {
    service.create({ title: 'Formulaire', description: 'Demande', fileUrl: '/api/files/41' }).subscribe();
    const create = http.expectOne('/api/admin/request-documents');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({
      title: 'Formulaire',
      description: 'Demande',
      fileUrl: '/api/files/41',
    });
    create.flush({
      id: 3, title: 'Formulaire', description: 'Demande', fileName: 'form.pdf',
      fileUrl: '/api/files/41', publishedAt: '2026-12-04T10:00:00Z',
    });

    service.delete(3).subscribe();
    const remove = http.expectOne('/api/admin/request-documents/3');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
