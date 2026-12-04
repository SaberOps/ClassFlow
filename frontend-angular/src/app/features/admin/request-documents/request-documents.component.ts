import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';
import {
  AdminRequestDocument,
  RequestDocumentsAdminService,
} from './request-documents.service';

@Component({
  selector: 'app-request-documents-admin',
  standalone: true,
  imports: [DatePipe, FormsModule, ConfirmDialogComponent],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">DOCUMENTS À LA DEMANDE</p>
          <h1>Documents administratifs</h1>
          <p>Publiez et gérez les documents disponibles dans l’espace étudiant.</p>
        </div>
        <button type="button" class="button primary" (click)="startCreate()" [disabled]="saving()">
          Nouveau document
        </button>
      </header>

      @if (message()) {
        <p class="notice" [class.error]="messageType() === 'error'" role="status">{{ message() }}</p>
      }

      @if (formOpen()) {
        <form class="editor" (ngSubmit)="save()" #documentForm="ngForm">
          <h2>{{ editing() ? 'Modifier le document' : 'Ajouter un document' }}</h2>
          <label>
            Titre
            <input name="title" [(ngModel)]="title" required maxlength="200" />
          </label>
          <label>
            Description
            <textarea name="description" [(ngModel)]="description" rows="3" maxlength="4000"></textarea>
          </label>
          <label>
            Fichier {{ editing() ? '(facultatif pour conserver le fichier actuel)' : '' }}
            <input
              #fileInput
              type="file"
              name="file"
              accept=".pdf,.docx,.pptx,.jpg,.png"
              [required]="!editing()"
              (change)="selectFile($event)"
            />
          </label>
          @if (selectedFile()) { <p class="file-note">Fichier choisi : {{ selectedFile()?.name }}</p> }
          @if (editing(); as current) { <p class="file-note">Fichier actuel : {{ current.fileName }}</p> }
          @if (fileError()) { <p class="error" role="alert">{{ fileError() }}</p> }
          <div class="actions">
            <button type="submit" class="button primary"
              [disabled]="saving() || documentForm.invalid || fileError() || (!editing() && !selectedFile())">
              {{ saving() ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
            <button type="button" class="button" (click)="cancelEdit()" [disabled]="saving()">Annuler</button>
          </div>
        </form>
      }

      @if (loading()) {
        <p role="status">Chargement des documents…</p>
      } @else {
        <div class="documents">
          @for (document of documents(); track document.id) {
            <article>
              <div class="document-copy">
                <h2>{{ document.title }}</h2>
                @if (document.description) { <p>{{ document.description }}</p> }
                <a [href]="document.fileUrl" [download]="document.fileName">{{ document.fileName }}</a>
                <small>Publié le {{ document.publishedAt | date:'mediumDate' }}</small>
              </div>
              <div class="actions row-actions">
                <button type="button" class="button" (click)="startEdit(document)" [disabled]="saving()">Modifier</button>
                <button type="button" class="button danger" (click)="askDelete(document)" [disabled]="saving()">Supprimer</button>
              </div>
            </article>
          } @empty {
            <p class="empty">Aucun document publié pour le moment.</p>
          }
        </div>
      }
    </section>

    @if (pendingDelete(); as document) {
      <app-confirm-dialog
        title="Supprimer le document ?"
        [message]="'« ' + document.title + ' » ne sera plus disponible pour les étudiants.'"
        confirmLabel="Supprimer"
        [danger]="true"
        [busy]="saving()"
        (confirmed)="confirmDelete()"
        (cancelled)="pendingDelete.set(null)"
      />
    }
  `,
  styles: [`
    :host{display:block;color:#29284c;font-family:Arial,sans-serif}
    *{box-sizing:border-box}
    .page{max-width:1000px;margin:0 auto;padding:10px 0 42px}
    .page-header{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:22px 24px;margin-bottom:16px;border:1px solid #e6e2fb;border-radius:16px;background:linear-gradient(115deg,#eeecff,#f8f5ff 60%,#f2f7ff)}
    .eyebrow{margin:0;color:#7165bd;font-size:.68rem;font-weight:800;letter-spacing:.13em}
    h1{margin:6px 0;font-size:clamp(1.5rem,4vw,2rem)}
    .page-header p:last-child{margin:0;color:#77788b}
    .editor,.documents article{padding:18px;margin:0 0 13px;border:1px solid #e5e7eb;border-radius:13px;background:#fff}
    .editor{display:grid;gap:12px}
    .editor h2,.documents h2{margin:0;font-size:1.05rem}
    .editor label{display:grid;gap:5px;color:#4b4967;font-size:.8rem;font-weight:700}
    input,textarea{width:100%;min-width:0;padding:9px 10px;border:1px solid #d1d5db;border-radius:7px;background:#fff;color:#29284c;font:inherit;font-weight:400}
    input:focus,textarea:focus{outline:2px solid #5145a833;border-color:#8176cc}
    .actions{display:flex;flex-wrap:wrap;gap:8px}
    .button{padding:8px 11px;border:1px solid #d1d5db;border-radius:7px;background:#fff;color:#29284c;font:inherit;font-size:.85rem;cursor:pointer}
    .button:disabled{opacity:.55;cursor:not-allowed}
    .primary{border-color:#5145a8;background:#5145a8;color:#fff}
    .danger{border-color:#fecaca;color:#b91c1c}
    .documents{display:grid;gap:12px}
    .documents article{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin:0}
    .document-copy{display:grid;min-width:0;gap:7px}
    .document-copy p{margin:0;color:#55556c;white-space:pre-wrap;overflow-wrap:anywhere}
    .document-copy a{overflow-wrap:anywhere;color:#5145a8}
    .document-copy small,.file-note{color:#77788b;font-size:.78rem}
    .row-actions{flex:none}
    .notice{padding:10px 12px;border:1px solid #a7f3d0;border-radius:8px;color:#065f46;background:#ecfdf5}
    .error{color:#991b1b}
    .empty{padding:22px;color:#77788b;text-align:center;background:#fff;border-radius:12px}
    @media(max-width:600px){.page{padding-top:0}.page-header{align-items:flex-start;flex-direction:column;padding:18px}.documents article{flex-direction:column}.row-actions{width:100%}.row-actions .button{flex:1}}
  `],
})
export class RequestDocumentsAdminComponent implements OnInit {
  private readonly api = inject(RequestDocumentsAdminService);
  readonly documents = signal<AdminRequestDocument[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly editing = signal<AdminRequestDocument | null>(null);
  readonly selectedFile = signal<File | null>(null);
  readonly fileError = signal('');
  readonly pendingDelete = signal<AdminRequestDocument | null>(null);
  readonly message = signal('');
  readonly messageType = signal<'success' | 'error'>('success');
  title = '';
  description = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.list().subscribe({
      next: documents => {
        this.documents.set(documents);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showMessage('Impossible de charger les documents.', 'error');
      },
    });
  }

  startCreate(): void {
    this.editing.set(null);
    this.title = '';
    this.description = '';
    this.selectedFile.set(null);
    this.fileError.set('');
    this.formOpen.set(true);
  }

  startEdit(document: AdminRequestDocument): void {
    this.editing.set(document);
    this.title = document.title;
    this.description = document.description ?? '';
    this.selectedFile.set(null);
    this.fileError.set('');
    this.formOpen.set(true);
  }

  selectFile(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const file = input.files?.[0] ?? null;
    const extension = file?.name.split('.').pop()?.toLowerCase();
    if (file && file.size > 10 * 1024 * 1024) {
      this.selectedFile.set(null);
      this.fileError.set('Le fichier ne doit pas dépasser 10 Mio.');
      input.value = '';
      return;
    }
    if (file && !['pdf', 'docx', 'pptx', 'jpg', 'png'].includes(extension ?? '')) {
      this.selectedFile.set(null);
      this.fileError.set('Format refusé. Utilisez un fichier PDF, DOCX, PPTX, JPG ou PNG.');
      input.value = '';
      return;
    }
    this.selectedFile.set(file);
    this.fileError.set('');
  }

  save(): void {
    if (this.saving()) return;
    const current = this.editing();
    const file = this.selectedFile();
    if (!this.title.trim() || (!current && !file) || this.fileError()) return;
    this.saving.set(true);
    if (file) {
      this.api.upload(file).subscribe({
        next: uploaded => this.persist(current, uploaded.url),
        error: () => this.finishError('Le téléversement du fichier a échoué.'),
      });
      return;
    }
    if (current) this.persist(current, current.fileUrl);
  }

  cancelEdit(): void {
    if (this.saving()) return;
    this.formOpen.set(false);
    this.editing.set(null);
    this.selectedFile.set(null);
    this.fileError.set('');
  }

  askDelete(document: AdminRequestDocument): void {
    this.pendingDelete.set(document);
  }

  confirmDelete(): void {
    const document = this.pendingDelete();
    if (!document || this.saving()) return;
    this.saving.set(true);
    this.api.delete(document.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.saving.set(false);
        this.showMessage('Document supprimé.', 'success');
        this.load();
      },
      error: () => this.finishError('La suppression du document a échoué.'),
    });
  }

  private persist(current: AdminRequestDocument | null, fileUrl: string): void {
    const request = {
      title: this.title.trim(),
      description: this.description.trim(),
      fileUrl,
    };
    const operation = current
      ? this.api.update(current.id, request)
      : this.api.create(request);
    operation.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.editing.set(null);
        this.selectedFile.set(null);
        this.showMessage(current ? 'Document mis à jour.' : 'Document publié.', 'success');
        this.load();
      },
      error: () => this.finishError('L’enregistrement du document a échoué.'),
    });
  }

  private finishError(message: string): void {
    this.saving.set(false);
    this.showMessage(message, 'error');
  }

  private showMessage(message: string, type: 'success' | 'error'): void {
    this.message.set(message);
    this.messageType.set(type);
  }
}
