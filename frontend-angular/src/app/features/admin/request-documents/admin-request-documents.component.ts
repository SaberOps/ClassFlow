import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RequestDocument } from '../../../shared/models/student.model';
import { validateUploadFile } from '../../../shared/validation/file-upload.validation';
import { AdminRequestDocumentService } from './admin-request-document.service';

@Component({
  selector: 'app-admin-request-documents',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <main class="page">
      <header class="hero">
        <p class="eyebrow">ESPACE ADMINISTRATIF · RESSOURCES</p>
        <h1>Documents de demandes</h1>
        <p>Maintenez à jour les formulaires et pièces utiles aux démarches étudiantes.</p>
        <span class="hero-count">{{ items().length }} document{{ items().length === 1 ? '' : 's' }} publié{{ items().length === 1 ? '' : 's' }}</span>
      </header>

      @if (error()) { <p class="message error" role="alert">{{ error() }}</p> }
      @if (notice()) { <p class="message success" role="status">{{ notice() }}</p> }

      <section class="workspace">
        <section class="editor card">
          <div class="section-heading">
            <div><p class="eyebrow">{{ editingId() ? 'MISE À JOUR' : 'NOUVEAU DOCUMENT' }}</p>
              <h2>{{ editingId() ? 'Modifier le document' : 'Ajouter un document' }}</h2></div>
            <span class="step">{{ editingId() ? '02' : '01' }}</span>
          </div>
          <form (ngSubmit)="save()">
            <label>Titre<input name="title" [(ngModel)]="title" maxlength="200" required placeholder="Ex. Demande d’attestation" /></label>
            <label>Description<textarea name="description" [(ngModel)]="description" maxlength="5000" rows="4" placeholder="À quoi sert ce document et comment le remplir ?"></textarea></label>
            @if (editingId() && currentFileName()) {
              <div class="current-file"><span class="file-glyph" aria-hidden="true">PDF</span><span><small>FICHIER PUBLIÉ</small><strong>{{ currentFileName() }}</strong></span></div>
            }
            <label class="upload-label">{{ editingId() ? 'Remplacer le fichier (facultatif)' : 'Fichier à publier' }}
              <span class="upload-zone" [class.ready]="selectedFile()">
                <span class="upload-icon" aria-hidden="true">↑</span>
                <strong>{{ selectedFile()?.name || (editingId() ? 'Choisir un nouveau fichier' : 'Choisir un fichier') }}</strong>
                <small>PDF, DOCX, PPTX, JPG ou PNG · 10 Mio maximum</small>
                <input type="file" accept=".pdf,.docx,.pptx,.jpg,.png" (change)="selectFile($event)" />
              </span>
            </label>
            <div class="form-actions">
              <button class="primary" type="submit" [disabled]="saving() || (!editingId() && !selectedFile())">
                {{ saving() ? 'Enregistrement…' : (editingId() ? 'Enregistrer les modifications' : 'Publier le document') }}
              </button>
              @if (editingId()) { <button class="secondary" type="button" (click)="cancelEdit()">Annuler</button> }
            </div>
            <p class="privacy-note">Après publication, le document est immédiatement disponible dans l’espace étudiant.</p>
          </form>
        </section>

        <section class="library card">
          <div class="section-heading library-heading"><div><p class="eyebrow">BIBLIOTHÈQUE</p><h2>Documents publiés</h2></div>
            <span class="library-total">{{ items().length }}</span></div>
          @if (loading()) { <p class="loading" role="status">Chargement des documents…</p> }
          @else if (!items().length) {
            <div class="empty"><span aria-hidden="true">▧</span><h3>La bibliothèque est vide</h3><p>Ajoutez un premier formulaire pour les étudiants.</p></div>
          } @else {
            <ul class="document-list">
              @for (item of items(); track item.id) {
                <li class="document-item">
                  <span class="doc-icon" aria-hidden="true">↧</span>
                  <div class="doc-copy"><strong>{{ item.title }}</strong><p>{{ item.description || 'Aucune description' }}</p>
                    <small>{{ item.fileName }} · Publié le {{ item.publishedAt | date:'d MMM y' }}</small></div>
                  <div class="item-actions"><a [href]="item.fileUrl" [download]="item.fileName" [attr.aria-label]="'Télécharger ' + item.fileName">↓</a>
                    <button type="button" (click)="edit(item)" [attr.aria-label]="'Modifier ' + item.title">Modifier</button>
                    <button type="button" class="delete" (click)="remove(item)" [attr.aria-label]="'Supprimer ' + item.title">Supprimer</button></div>
                </li>
              }
            </ul>
          }
        </section>
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:#f4f5fa;color:#20243a;font-family:"Onest","Segoe UI",sans-serif}
    .page{width:min(1180px,100% - 48px);margin:auto;padding:30px 0 60px}.hero{position:relative;overflow:hidden;padding:34px 38px;border-radius:23px;color:white;background:radial-gradient(ellipse at 90% 5%,#8e7cdb 0,transparent 40%),linear-gradient(118deg,#232847,#414675 68%,#57598d);box-shadow:0 18px 44px #26294925}
    .hero:after{position:absolute;right:-55px;bottom:-165px;width:340px;height:340px;border:1px solid #ffffff25;border-radius:50%;content:"";box-shadow:0 0 0 42px #ffffff09,0 0 0 84px #ffffff07;pointer-events:none}.eyebrow{margin:0 0 8px;color:#7972ba;font-size:.63rem;font-weight:850;letter-spacing:.15em}.hero .eyebrow{color:#c9cbf6}.hero h1{position:relative;z-index:1;margin:0;font-size:clamp(1.8rem,4vw,2.7rem);letter-spacing:-.045em}.hero>p:not(.eyebrow){position:relative;z-index:1;max-width:640px;margin:10px 0 0;color:#e0e2fb;font-size:.9rem;line-height:1.55}.hero-count{position:absolute;right:34px;bottom:31px;z-index:1;padding:9px 13px;border:1px solid #ffffff35;border-radius:100px;background:#ffffff12;font-size:.7rem;font-weight:750}
    .workspace{display:grid;grid-template-columns:minmax(300px,.86fr) minmax(0,1.3fr);gap:17px;margin-top:18px;align-items:start}.card{min-width:0;border:1px solid #e7e8f0;border-radius:18px;background:#fff;box-shadow:0 6px 24px #22294908}.editor{padding:23px}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}.section-heading h2{margin:0;font-size:1.08rem;letter-spacing:-.025em}.section-heading .eyebrow{margin-bottom:5px}.step,.library-total{display:grid;width:36px;height:36px;place-items:center;border-radius:11px;color:#5e589e;background:#f0effb;font-size:.72rem;font-weight:850}.editor form{display:grid;gap:13px}.editor label{display:grid;gap:6px;color:#42475b;font-size:.75rem;font-weight:750}.editor input:not([type=file]),.editor textarea{width:100%;box-sizing:border-box;padding:10px 11px;border:1px solid #dfe1ea;border-radius:9px;color:#2d3146;background:#fcfcfe;font:inherit;font-size:.78rem}.editor textarea{resize:vertical;line-height:1.55}.editor input:focus-visible,.editor textarea:focus-visible{outline:3px solid #7068b52b;border-color:#7068b5}.upload-label{margin-top:2px}.upload-zone{position:relative;display:grid;min-height:116px;place-content:center;justify-items:center;gap:5px;border:1px dashed #bdb9dc;border-radius:12px;background:#fbfaff;color:#42456e;cursor:pointer;text-align:center}.upload-zone:hover,.upload-zone.ready{border-color:#7068b5;background:#f7f6ff}.upload-zone input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.upload-icon{display:grid;width:28px;height:28px;place-items:center;border-radius:8px;color:#61599f;background:#eeecfa;font-weight:900}.upload-zone strong{max-width:100%;padding:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.74rem}.upload-zone small{color:#7e8093;font-size:.64rem}.current-file{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #e8e6f1;border-radius:10px;background:#fafaff}.file-glyph{display:grid;width:34px;height:36px;place-items:center;border-radius:8px;color:#655da6;background:#f0eefb;font-size:.56rem;font-weight:900}.current-file small,.current-file strong{display:block}.current-file small{margin-bottom:3px;color:#818197;font-size:.56rem;font-weight:850;letter-spacing:.1em}.current-file strong{font-size:.73rem}.form-actions{display:flex;gap:8px}.primary,.secondary{min-height:42px;padding:0 14px;border:0;border-radius:9px;font:inherit;font-size:.73rem;font-weight:800;cursor:pointer}.primary{color:#fff;background:#47477e}.primary:hover:not(:disabled){background:#343663}.primary:disabled{opacity:.5;cursor:not-allowed}.secondary{border:1px solid #e2e2ed;color:#555a6d;background:#fff}.privacy-note{margin:0;color:#7b7e91;font-size:.66rem;line-height:1.5}
    .library{padding:23px}.library-heading{margin-bottom:9px}.library-total{width:31px;height:31px}.document-list{list-style:none;padding:0;margin:0}.document-item{display:flex;align-items:flex-start;gap:11px;padding:14px 0;border-top:1px solid #efeff5}.doc-icon{display:grid;width:33px;height:33px;flex:none;place-items:center;border-radius:9px;color:#605a9e;background:#f0eefb;font-size:1rem}.doc-copy{min-width:0;flex:1}.doc-copy>strong{display:block;overflow-wrap:anywhere;font-size:.79rem}.doc-copy p{margin:4px 0;color:#6d7183;font-size:.7rem;line-height:1.45;white-space:pre-line}.doc-copy small{color:#86899a;font-size:.61rem}.item-actions{display:flex;align-items:center;gap:5px;flex:none}.item-actions a,.item-actions button{display:grid;min-height:31px;place-items:center;padding:0 8px;border:1px solid #e4e4ee;border-radius:7px;color:#555a72;background:#fff;font:inherit;font-size:.61rem;text-decoration:none;cursor:pointer}.item-actions a{color:#595495;font-size:.9rem}.item-actions button:hover,.item-actions a:hover{background:#f6f5fc}.item-actions .delete{color:#a14b4b}.loading,.empty{padding:25px 8px;color:#777b8e;text-align:center;font-size:.78rem}.empty>span{display:block;color:#8a82c7;font-size:1.7rem}.empty h3{margin:8px 0 4px;color:#484b62;font-size:.88rem}.empty p{margin:0;color:#797d8f;font-size:.71rem}.message{margin:12px 0 0;padding:11px 14px;border-radius:9px;font-size:.78rem}.error{color:#943c3c;background:#fff0ef}.success{color:#28704d;background:#edf8f1}
    @media(max-width:850px){.workspace{grid-template-columns:1fr}.hero-count{position:relative;right:auto;bottom:auto;display:inline-block;margin-top:18px}}
    @media(max-width:600px){.page{width:calc(100% - 26px);padding:16px 0 35px}.hero{padding:25px 22px;border-radius:17px}.editor,.library{padding:17px}.document-item{flex-wrap:wrap}.doc-copy{flex-basis:calc(100% - 48px)}.item-actions{width:100%;margin-left:44px}.primary{flex:1}}
    @media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}
  `]
})
export class AdminRequestDocumentsComponent implements OnInit {
  private readonly api = inject(AdminRequestDocumentService);
  readonly items = signal<RequestDocument[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly editingId = signal<number | null>(null);
  readonly currentFileName = signal('');
  readonly selectedFile = signal<File | null>(null);
  title = '';
  description = '';

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.list().subscribe({
      next: items => { this.items.set(items); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les documents.'); this.loading.set(false); }
    });
  }

  selectFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    const problem = file ? validateUploadFile(file) : null;
    if (problem) {
      this.error.set(problem);
      this.selectedFile.set(null);
      input.value = '';
      return;
    }
    this.error.set('');
    this.selectedFile.set(file);
  }

  save() {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.notice.set('');
    const persist = (fileName?: string, fileUrl?: string) => {
      const id = this.editingId();
      const request = { title: this.title.trim(), description: this.description.trim(),
        fileName: fileName ?? (id ? undefined : ''), fileUrl: fileUrl ?? (id ? undefined : '') };
      const operation = id == null ? this.api.create(request) : this.api.update(id, request);
      operation.subscribe({
        next: () => {
          this.reset();
          this.saving.set(false);
          this.notice.set(id == null ? 'Document publié.' : 'Document mis à jour.');
          this.load();
        },
        error: () => { this.saving.set(false); this.error.set('Enregistrement refusé. Vérifiez le titre, le fichier et le type de document.'); }
      });
    };

    const selected = this.selectedFile();
    if (selected) {
      this.api.upload(selected).subscribe({
        next: uploaded => persist(uploaded.fileName, uploaded.url),
        error: () => { this.saving.set(false); this.error.set('Téléversement impossible. Vérifiez le format et la taille du fichier.'); }
      });
    } else if (this.editingId() != null) {
      persist();
    } else {
      this.saving.set(false);
      this.error.set('Choisissez un fichier avant de publier le document.');
    }
  }

  edit(item: RequestDocument) {
    this.editingId.set(item.id);
    this.title = item.title;
    this.description = item.description ?? '';
    this.currentFileName.set(item.fileName);
    this.selectedFile.set(null);
    this.error.set('');
    this.notice.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(item: RequestDocument) {
    if (!window.confirm(`Supprimer « ${item.title} » ?`)) return;
    this.api.delete(item.id).subscribe({
      next: () => { this.notice.set('Document supprimé.'); this.load(); },
      error: () => this.error.set('Suppression impossible.')
    });
  }

  cancelEdit() { this.reset(); }

  private reset() {
    this.editingId.set(null);
    this.currentFileName.set('');
    this.selectedFile.set(null);
    this.title = '';
    this.description = '';
  }
}
