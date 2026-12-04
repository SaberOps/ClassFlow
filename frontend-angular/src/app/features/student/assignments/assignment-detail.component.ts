import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { StudentApiService } from '../../../core/services/student-api.service';
import { AssignmentDetail } from '../../../shared/models/student.model';

@Component({
  selector: 'app-assignment-detail',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    @if (item(); as a) {
      <h1>{{ a.title }}</h1>
      <p>{{ a.courseTitle }} · {{ a.dueAt | date:'short' }}</p>
      <p>{{ a.instructions }}</p>
      <ul>@for (f of a.attachments; track f.id) { <li><a [href]="f.fileUrl" [download]="f.fileName">{{ f.fileName }}</a></li> }</ul>
      @if (a.submission) {
        <p>Déposé le {{ a.submission.submittedAt | date:'short' }} — {{ a.submission.status }}</p>
        @if (a.submission.fileUrl) {
          <a [href]="a.submission.fileUrl" [download]="a.submission.fileName">Consulter le fichier envoyé</a>
        }
        @if (a.submission.score != null) { <p>Note : {{ a.submission.score }} — {{ a.submission.teacherFeedback }}</p> }
      }
      <form (ngSubmit)="send()">
        <label>
          Fichier à déposer (PDF, DOCX, PPTX, JPG ou PNG, 10 Mio maximum)
          <input type="file" name="submissionFile" accept=".pdf,.docx,.pptx,.jpg,.png"
            (change)="selectFile($event)" required />
        </label>
        <textarea name="comment" [(ngModel)]="comment"></textarea>
        <button type="submit" [disabled]="uploading() || !selectedFile()">Déposer le fichier</button>
      </form>
      @if (selectedFile(); as file) { <p>Fichier choisi : {{ file.name }}</p> }
      @if (error()) { <p role="status">{{ error() }}</p> }
    }
  `
})
export class AssignmentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(StudentApiService);
  readonly item = signal<AssignmentDetail | null>(null);
  readonly error = signal('');
  readonly selectedFile = signal<File | null>(null);
  readonly uploading = signal(false);
  comment = '';
  private id = 0;
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.assignment(this.id).subscribe(a => this.item.set(a));
  }
  selectFile(event: Event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.[0] ?? null;
    const extension = file?.name.split('.').pop()?.toLowerCase();
    if (file && file.size > 10 * 1024 * 1024) {
      this.selectedFile.set(null);
      this.error.set('Le fichier ne doit pas dépasser 10 Mio.');
      input.value = '';
      return;
    }
    if (file && !['pdf', 'docx', 'pptx', 'jpg', 'png'].includes(extension ?? '')) {
      this.selectedFile.set(null);
      this.error.set('Format refusé. Utilisez un fichier PDF, DOCX, PPTX, JPG ou PNG.');
      input.value = '';
      return;
    }
    this.selectedFile.set(file);
    this.error.set('');
  }
  send() {
    const file = this.selectedFile();
    if (!file || this.uploading() || file.size > 10 * 1024 * 1024) return;
    this.error.set('');
    this.uploading.set(true);
    this.api.uploadFile(file).subscribe({
      next: uploaded => this.api.submit(this.id, {
        fileName: uploaded.fileName,
        fileUrl: uploaded.url,
        comment: this.comment
      }).subscribe({
        next: () => this.api.assignment(this.id).subscribe({
          next: assignment => {
            this.item.set(assignment);
            this.selectedFile.set(null);
            this.comment = '';
            this.error.set('Dépôt enregistré.');
            this.uploading.set(false);
          },
          error: () => {
            this.error.set('Le dépôt est enregistré, mais le devoir n’a pas pu être actualisé.');
            this.uploading.set(false);
          }
        }),
        error: () => {
          this.error.set('Dépôt refusé. Vérifiez la date limite et les règles de remplacement.');
          this.uploading.set(false);
        }
      }),
      error: () => {
        this.error.set('Téléversement refusé. Vérifiez le format et la taille du fichier.');
        this.uploading.set(false);
      }
    });
  }
}
