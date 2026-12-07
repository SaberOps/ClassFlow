import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { StudentApiService } from '../../../core/services/student-api.service';
import { RequestDocumentsComponent } from './request-documents.component';

describe('RequestDocumentsComponent', () => {
  let fixture: ComponentFixture<RequestDocumentsComponent>;
  let api: jasmine.SpyObj<StudentApiService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<StudentApiService>('StudentApiService', ['requestDocuments']);
    api.requestDocuments.and.returnValue(of([{
      id: 1,
      title: 'Demande d’attestation',
      description: 'Formulaire à remettre au secrétariat.',
      fileName: 'attestation.pdf',
      fileUrl: '/api/files/1',
      publishedAt: '2026-11-17T10:00:00Z'
    }]));
    TestBed.configureTestingModule({
      imports: [RequestDocumentsComponent],
      providers: [
        { provide: StudentApiService, useValue: api },
        { provide: ActivatedRoute, useValue: { queryParamMap: of(convertToParamMap({ q: 'chapitre' })) } }
      ]
    });
    fixture = TestBed.createComponent(RequestDocumentsComponent);
    fixture.detectChanges();
  });

  it('loads and labels administrative request documents', () => {
    expect(api.requestDocuments).toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Demande d’attestation');
    expect(fixture.nativeElement.textContent).toContain('Formulaire à remettre au secrétariat.');
    expect(fixture.nativeElement.textContent).toContain('DÉMARCHES ADMINISTRATIVES');
  });
});
