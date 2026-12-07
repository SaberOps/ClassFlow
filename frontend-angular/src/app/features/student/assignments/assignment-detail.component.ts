import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { StudentApiService } from '../../../core/services/student-api.service';
import { AssignmentDetail } from '../../../shared/models/student.model';
import { validateUploadFile } from '../../../shared/validation/file-upload.validation';

@Component({
  selector: 'app-assignment-detail',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <main class="assignment-page">
      @if (loading()) { <p class="state" role="status">Chargement du devoir…</p> }
      @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }
      @if (notice()) { <p class="notice" role="status">{{ notice() }}</p> }
      @if (item(); as a) {
        <header class="hero">
          <a class="back" routerLink="/student/assignments">← Tous mes devoirs</a>
          <p class="eyebrow">{{ a.courseTitle }} · TRAVAIL À RENDRE</p>
          <h1>{{ a.title }}</h1>
          <div class="deadline"><span class="deadline-dot" aria-hidden="true"></span><span>À rendre le</span><strong>{{ a.dueAt | date:'EEEE d MMMM, HH:mm' }}</strong></div>
        </header>

        <div class="content-grid">
          <section class="card instructions">
            <p class="eyebrow">CONSIGNES</p>
            <h2>Votre travail</h2>
            <p class="body-copy">{{ a.instructions || 'Aucune consigne complémentaire.' }}</p>
            @if (a.attachments.length) {
              <h3>Documents du cours</h3>
              <ul class="file-list">@for (file of a.attachments; track file.id) {
                <li><a [href]="file.fileUrl" [download]="file.fileName"><span class="file-icon">↧</span><span>{{ file.fileName }}</span><span class="download-label">Télécharger</span></a></li>
              }</ul>
            }
          </section>

          <aside class="card score-card">
            <p class="eyebrow">BARÈME</p>
            <strong class="score-max">{{ a.maxScore }}<small> pts</small></strong>
            <p>La note et le commentaire s’afficheront ici après correction.</p>
          </aside>

          @if (a.submission; as submitted) {
            <section class="card receipt">
              <div class="receipt-heading"><span class="receipt-mark" aria-hidden="true">✓</span><div><p class="eyebrow">ACCUSÉ DE DÉPÔT</p><h2>Travail enregistré</h2></div></div>
              <p class="muted">Déposé le {{ submitted.submittedAt | date:'d MMMM yyyy à HH:mm' }} · {{ submitted.status }}</p>
              @if (submitted.fileUrl) { <a class="submitted-file" [href]="submitted.fileUrl" [download]="submitted.fileName">{{ submitted.fileName }} <span>↗</span></a> }
              @if (submitted.comment) { <p class="body-copy">{{ submitted.comment }}</p> }
              @if (submitted.score != null) { <div class="grade"><strong>{{ submitted.score }} / {{ a.maxScore }}</strong>@if (submitted.teacherFeedback) { <p>{{ submitted.teacherFeedback }}</p> }</div> }
            </section>
          }

          @if (canSubmit(a)) {
            <section class="card submit-card">
              <div><p class="eyebrow">{{ a.submission ? 'REMPLACER VOTRE TRAVAIL' : 'VOTRE DÉPÔT' }}</p><h2>{{ a.submission ? 'Envoyer une nouvelle version' : 'Déposer votre travail' }}</h2><p class="muted">PDF, DOCX, PPTX, JPG ou PNG · 10 Mio maximum. Le dépôt tardif est refusé.</p></div>
              <form (ngSubmit)="send()">
                <label class="upload" [class.has-file]="selectedFile()">
                  <span class="upload-icon" aria-hidden="true">↑</span>
                  <strong>{{ selectedFile()?.name || 'Choisir un fichier' }}</strong>
                  <small>{{ selectedFile() ? 'Fichier prêt à envoyer' : 'Parcourir votre appareil' }}</small>
                  <input type="file" accept=".pdf,.docx,.pptx,.jpg,.jpeg,.png" (change)="selectFile($event)" />
                </label>
                <label class="comment-label">Commentaire <span>(facultatif)</span><textarea name="comment" [(ngModel)]="comment" maxlength="5000" rows="3" placeholder="Ajoutez un mot pour votre enseignant…"></textarea></label>
                <button class="submit-button" type="submit" [disabled]="saving() || !selectedFile()">{{ saving() ? 'Envoi en cours…' : (a.submission ? 'Remplacer le dépôt' : 'Confirmer le dépôt') }} <span aria-hidden="true">→</span></button>
              </form>
            </section>
          } @else if (!a.submission) {
            <section class="card closed"><strong>La date limite est passée</strong><p>Le dépôt de ce devoir est fermé.</p></section>
          }
        </div>
      }
    </main>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:#f5f6fa;color:#21263b;font-family:"Onest","Segoe UI",sans-serif}
    .assignment-page{width:min(1040px,100% - 40px);margin:0 auto;padding:32px 0 64px}
    .hero{position:relative;overflow:hidden;padding:clamp(24px,5vw,46px);border-radius:24px;color:#fff;background:radial-gradient(ellipse at 90% 0%,#8578de 0,transparent 42%),linear-gradient(125deg,#22274f,#3d4279 62%,#5e67a2);box-shadow:0 18px 44px #26294928}
    .hero:after{position:absolute;right:-80px;bottom:-150px;width:370px;height:370px;border:1px solid #ffffff24;border-radius:50%;content:"";box-shadow:0 0 0 42px #ffffff0a,0 0 0 84px #ffffff08;pointer-events:none}
    .back{position:relative;z-index:1;display:inline-block;margin-bottom:32px;color:#e5e5ff;text-decoration:none;font-size:.8rem}.back:hover{text-decoration:underline}
    .eyebrow{margin:0;color:#8177cd;font-size:.66rem;font-weight:850;letter-spacing:.15em}.hero .eyebrow{color:#c7c9fa}
    h1{position:relative;z-index:1;max-width:720px;margin:10px 0 20px;font-size:clamp(2rem,5vw,3.25rem);line-height:1.06;letter-spacing:-.045em}
    .deadline{position:relative;z-index:1;display:flex;align-items:center;gap:9px;color:#dedfff;font-size:.84rem}.deadline strong{color:#fff}.deadline-dot{width:8px;height:8px;border-radius:50%;background:#8fe0cb;box-shadow:0 0 0 5px #8fe0cb24}
    .content-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(220px,.75fr);gap:16px;margin-top:18px;align-items:start}
    .card{min-width:0;padding:24px;border:1px solid #e7e8ef;border-radius:18px;background:#fff;box-shadow:0 5px 20px #22294908}
    h2{margin:6px 0 13px;font-size:1.2rem;letter-spacing:-.025em}.body-copy{color:#50566b;font-size:.9rem;line-height:1.7;white-space:pre-wrap}
    .instructions h3{margin:24px 0 10px;font-size:.83rem}.file-list{list-style:none;margin:0;padding:0}.file-list li+li{margin-top:8px}.file-list a{display:flex;align-items:center;gap:10px;padding:11px;border:1px solid #ededf4;border-radius:11px;color:#383c61;text-decoration:none;font-size:.78rem}.file-list a:hover{border-color:#aaa4dd;background:#faf9ff}.file-icon{display:grid;width:30px;height:30px;place-items:center;border-radius:9px;background:#efedfa;color:#635ba5}.download-label{margin-left:auto;color:#7069ac;font-size:.68rem;font-weight:750}
    .score-card{background:linear-gradient(145deg,#fff,#f8f8ff)}.score-max{display:block;margin:12px 0;color:#35396b;font-size:2.5rem;letter-spacing:-.06em}.score-max small{font-size:.9rem;letter-spacing:0}.score-card>p:last-child,.muted{color:#797e91;font-size:.76rem;line-height:1.55}
    .receipt,.submit-card{grid-column:1/-1}.receipt{border-color:#dceee6;background:linear-gradient(120deg,#f7fcf9,#fff 72%)}.receipt-heading{display:flex;align-items:center;gap:12px}.receipt-heading h2{margin:4px 0}.receipt-mark{display:grid;width:38px;height:38px;place-items:center;border-radius:50%;color:#28744e;background:#e4f5eb;font-weight:900}.receipt .muted{margin:6px 0 12px 50px}.submitted-file{display:inline-block;margin:0 0 6px 50px;color:#3e527c;font-size:.83rem;font-weight:750;text-decoration:none}.submitted-file:hover{text-decoration:underline}.grade{margin:15px 0 0 50px;padding:12px;border-radius:10px;background:#f1f0fb;color:#393d75}.grade p{margin:5px 0 0;font-size:.83rem}
    .submit-card{display:grid;grid-template-columns:minmax(210px,.8fr) minmax(0,1.2fr);gap:24px;background:#fcfbff}.submit-card h2{margin-bottom:6px}.submit-card form{display:grid;gap:13px}.upload{position:relative;display:grid;min-height:118px;place-content:center;justify-items:center;gap:5px;border:1px dashed #bcb8dc;border-radius:13px;background:#fff;color:#42456e;cursor:pointer;text-align:center}.upload:hover,.upload.has-file{border-color:#7168b4;background:#f9f8ff}.upload input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.upload-icon{display:grid;width:30px;height:30px;place-items:center;border-radius:9px;background:#efedfa;color:#655ca8;font-weight:900}.upload strong{max-width:100%;padding:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.78rem}.upload small{color:#85869a;font-size:.67rem}.comment-label{display:grid;gap:6px;color:#444960;font-size:.75rem;font-weight:750}.comment-label span{color:#85869a;font-weight:450}.comment-label textarea{resize:vertical;padding:10px 12px;border:1px solid #e0e1ea;border-radius:10px;color:inherit;font:inherit;font-size:.8rem}.comment-label textarea:focus-visible{outline:3px solid #746bb82b;border-color:#746bb8}.submit-button{display:flex;min-height:44px;align-items:center;justify-content:space-between;padding:0 15px;border:0;border-radius:10px;color:#fff;background:#444a82;font:inherit;font-size:.8rem;font-weight:800;cursor:pointer}.submit-button:hover:not(:disabled){background:#333966}.submit-button:disabled{opacity:.5;cursor:not-allowed}.closed{grid-column:1/-1;color:#875c40;background:#fff8f0}.closed p{margin:6px 0 0;color:#8b7a6d;font-size:.8rem}.state,.alert{padding:12px 15px;border-radius:10px}.alert{color:#903a3a;background:#fff0ef}
    @media(max-width:700px){.assignment-page{width:calc(100% - 28px);padding:18px 0 36px}.hero{border-radius:18px}.content-grid{grid-template-columns:1fr}.submit-card{grid-template-columns:1fr;gap:12px}.score-card{grid-row:auto}.receipt,.submit-card,.closed{grid-column:auto}}
    @media(max-width:420px){.assignment-page{width:calc(100% - 22px)}.card{padding:18px}.deadline{align-items:flex-start;flex-wrap:wrap}.back{margin-bottom:24px}}
    @media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}
  `]
})
export class AssignmentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(StudentApiService);
  readonly item = signal<AssignmentDetail | null>(null);
  readonly selectedFile = signal<File | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  comment = '';
  private id = 0;

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  canSubmit(assignment: AssignmentDetail): boolean {
    if (new Date(assignment.dueAt).getTime() < Date.now()) return false;
    return !assignment.submission || !['GRADED', 'IN_REVIEW'].includes(assignment.submission.status);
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

  send() {
    const file = this.selectedFile();
    if (!file || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.notice.set('');
    this.api.uploadFile(file).subscribe({
      next: uploaded => this.api.submit(this.id, {
        fileName: uploaded.fileName,
        fileUrl: uploaded.url,
        comment: this.comment.trim() || undefined
      }).subscribe({
        next: () => {
          this.selectedFile.set(null);
          this.comment = '';
          this.load('Dépôt enregistré. Vous pouvez remplacer votre fichier avant l’échéance.');
        },
        error: () => {
          this.error.set('Le dépôt a été refusé. Vérifiez que le cours et la date limite vous autorisent à rendre ce devoir.');
          this.saving.set(false);
        }
      }),
      error: () => {
        this.error.set('Téléversement impossible. Utilisez un PDF, DOCX, PPTX ou une image de 10 Mio maximum.');
        this.saving.set(false);
      }
    });
  }

  private load(notice = '') {
    this.loading.set(true);
    this.api.assignment(this.id).subscribe({
      next: value => {
        this.item.set(value);
        this.loading.set(false);
        this.saving.set(false);
        this.notice.set(notice);
      },
      error: () => {
        this.loading.set(false);
        this.saving.set(false);
        this.error.set('Impossible de charger ce devoir.');
      }
    });
  }
}
