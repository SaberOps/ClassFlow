import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Announcement {
  id: number; title: string; body: string; targetType: 'ALL' | 'DEPARTMENT' | 'CLASS';
  targetId: number | null; authorName: string; publishedAt: string;
}

@Component({
  selector: 'app-admin-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    :host{display:block;color:#29284c}
    *{box-sizing:border-box}
    main{max-width:1100px;margin:0 auto;padding:28px 20px 48px}
    .page-heading{padding:27px 30px;margin-bottom:20px;border:1px solid #e6e2fb;border-radius:20px;background:linear-gradient(115deg,#eeecff,#f8f5ff 60%,#f2f7ff)}
    .eyebrow,.card-kicker{margin:0;color:#7165bd;font-size:.68rem;font-weight:800;letter-spacing:.13em}
    h1{margin:7px 0 5px;font-size:clamp(1.7rem,3vw,2.2rem);letter-spacing:-.03em}
    .subtitle,.announcement-meta{color:#77788b;font-size:.84rem;line-height:1.5}
    .panel{padding:20px 22px;margin-bottom:20px;border:1px solid #e8e8f0;border-radius:15px;background:#fff;box-shadow:0 6px 20px #2828500b}
    h2{margin:0;font-size:1.15rem}
    form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin-top:16px}
    label{display:grid;gap:6px;color:#4b4967;font-size:.78rem;font-weight:700}
    input,textarea,select{width:100%;min-width:0;padding:10px 11px;border:1px solid #d1d5db;border-radius:7px;background:#fff;color:#29284c;font:inherit;font-weight:400}
    textarea{resize:vertical}
    input:focus,textarea:focus,select:focus{outline:2px solid #5145a833;border-color:#8176cc}
    .wide{grid-column:1/-1}
    .form-actions{display:flex;align-items:center;gap:8px}
    .form-toggle{margin:0 0 16px}
    button{padding:9px 12px;border:1px solid #d1d5db;border-radius:7px;background:#fff;color:#29284c;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}
    button:disabled{opacity:.55;cursor:not-allowed}
    button.primary{border-color:#5145a8;background:#5145a8;color:#fff}
    button.primary:hover:not(:disabled){background:#3e348a}
    .message{padding:11px 14px;margin:0 0 15px;border-radius:9px}
    .error{border:1px solid #fecaca;background:#fef2f2;color:#991b1b}
    .success{border:1px solid #a7f3d0;background:#ecfdf5;color:#065f46}
    .list-heading{display:flex;justify-content:space-between;align-items:end;margin:28px 0 12px}
    .list-heading h2{margin-top:5px}
    .count{padding:6px 10px;border-radius:99px;background:#efedff;color:#5145a8;font-size:.78rem;font-weight:700}
    .announcement-list{display:grid;gap:12px;padding:0;margin:0;list-style:none}
    .announcement-card{padding:18px;border:1px solid #e5e7eb;border-radius:13px;background:#fff;box-shadow:0 5px 18px #2828500a}
    .announcement-heading{display:flex;justify-content:space-between;gap:12px}
    .announcement-heading h3{margin:5px 0;color:#29284c;font-size:1rem}
    .announcement-card>p{margin:10px 0;white-space:pre-wrap;line-height:1.55}
    .announcement-meta{margin:0}
    .card-actions{display:flex;flex-wrap:wrap;gap:7px}
    .card-actions button{min-width:90px}
    .empty{padding:28px;border:1px dashed #d9d6e8;border-radius:12px;color:#77788b;text-align:center}
    @media(max-width:650px){main{padding:20px 14px 32px}.page-heading{padding:22px}form{grid-template-columns:1fr}.wide{grid-column:auto}.announcement-heading{flex-direction:column}.card-actions button{flex:1}.list-heading{align-items:flex-start;gap:8px}}
  `],
  template: `
    <main>
      <header class="page-heading">
        <p class="eyebrow">COMMUNICATION</p>
        <h1>Annonces</h1>
        <p class="subtitle">Publiez une information à l’échelle de l’établissement, d’une filière ou d’une classe.</p>
      </header>
      @if (error()) { <p class="message error" role="alert">{{ error() }}</p> }
      @if (notice()) { <p class="message success" role="status">{{ notice() }}</p> }
      <button
        type="button"
        class="primary form-toggle"
        aria-controls="announcement-form-panel"
        [attr.aria-expanded]="formOpen()"
        [disabled]="saving()"
        (click)="toggleForm()"
      >
        {{ formOpen() ? (editingId() ? 'Annuler la modification' : 'Fermer le formulaire') : 'Rédiger une annonce' }}
      </button>
      <div id="announcement-form-panel">
        @if (formOpen()) {
          <section class="panel" aria-labelledby="announcement-form-title">
            <p class="eyebrow">{{ editingId() ? 'MISE À JOUR' : 'NOUVELLE PUBLICATION' }}</p>
            <h2 id="announcement-form-title">{{ editingId() ? 'Modifier l’annonce' : 'Rédiger une annonce' }}</h2>
            <form (ngSubmit)="save()">
              <label class="wide">Titre <input name="title" [(ngModel)]="title" required maxlength="200" /></label>
              <label class="wide">Contenu <textarea name="body" [(ngModel)]="body" required maxlength="10000" rows="5"></textarea></label>
              <label>Audience
                <select name="targetType" [(ngModel)]="targetType">
                  <option value="ALL">Tout l’établissement</option><option value="DEPARTMENT">Une filière</option><option value="CLASS">Une classe</option>
                </select>
              </label>
              @if (targetType !== 'ALL') {
                <label>Identifiant de la cible <input name="targetId" type="number" [(ngModel)]="targetId" required min="1" /></label>
              }
              <div class="form-actions wide">
                <button class="primary" type="submit" [disabled]="saving() || !title.trim() || !body.trim()">
                  {{ saving() ? 'Publication…' : (editingId() ? 'Enregistrer' : 'Publier l’annonce') }}
                </button>
                @if (editingId()) { <button type="button" (click)="cancelEdit()" [disabled]="saving()">Annuler</button> }
              </div>
            </form>
          </section>
        }
      </div>
      <section aria-labelledby="announcement-list-title">
        <div class="list-heading">
          <div><p class="eyebrow">PUBLICATIONS</p><h2 id="announcement-list-title">Annonces récentes</h2></div>
          <span class="count">{{ items().length }} annonce{{ items().length === 1 ? '' : 's' }}</span>
        </div>
        @if (loading()) { <p role="status">Chargement des annonces…</p> }
        @else if (items().length === 0 && !error()) { <p class="empty">Aucune annonce publiée. Rédigez la première ci-dessus.</p> }
        @else {
          <ul class="announcement-list">
            @for (item of items(); track item.id) {
              <li class="announcement-card">
                <div class="announcement-heading">
                  <div><p class="card-kicker">{{ item.targetType === 'ALL' ? 'TOUT L’ÉTABLISSEMENT' : item.targetType === 'DEPARTMENT' ? 'FILIÈRE' : 'CLASSE' }}</p><h3>{{ item.title }}</h3></div>
                  <div class="card-actions">
                    <button type="button" (click)="edit(item)">Modifier</button>
                    <button type="button" (click)="remove(item)">Supprimer</button>
                  </div>
                </div>
                <p>{{ item.body }}</p>
                <p class="announcement-meta">{{ item.authorName }} · {{ item.publishedAt | date:'medium' }}</p>
              </li>
            }
          </ul>
        }
      </section>
    </main>
  `,
})
export class AdminAnnouncementsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly items = signal<Announcement[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly editingId = signal<number | null>(null);
  readonly formOpen = signal(false);
  title = ''; body = ''; targetType: Announcement['targetType'] = 'ALL'; targetId: number | null = null;

  ngOnInit() { this.load(); }
  toggleForm() {
    if (this.formOpen()) {
      this.reset();
      this.formOpen.set(false);
    } else {
      this.formOpen.set(true);
    }
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<Announcement[]>('/api/admin/announcements').subscribe({
      next: items => { this.items.set(items); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les annonces.'); this.loading.set(false); },
    });
  }
  save() {
    this.saving.set(true); this.error.set(''); this.notice.set('');
    const request = { title: this.title, body: this.body, targetType: this.targetType,
      targetId: this.targetType === 'ALL' ? null : this.targetId };
    const id = this.editingId();
    const operation = id == null
      ? this.http.post<Announcement>('/api/admin/announcements', request)
      : this.http.put<Announcement>(`/api/admin/announcements/${id}`, request);
    operation.subscribe({
      next: () => {
        this.notice.set(id == null ? 'Annonce publiée.' : 'Annonce mise à jour.');
        this.reset(); this.formOpen.set(false); this.saving.set(false); this.load();
      },
      error: () => { this.error.set('Échec de l’enregistrement de l’annonce.'); this.saving.set(false); },
    });
  }
  edit(item: Announcement) {
    this.formOpen.set(true);
    this.editingId.set(item.id); this.title = item.title; this.body = item.body;
    this.targetType = item.targetType; this.targetId = item.targetId;
  }
  remove(item: Announcement) {
    if (!confirm(`Supprimer l’annonce « ${item.title} » ?`)) return;
    this.error.set('');
    this.http.delete(`/api/admin/announcements/${item.id}`).subscribe({
      next: () => {
        this.notice.set('Annonce supprimée.');
        this.load();
      },
      error: () => this.error.set('Échec de la suppression de l’annonce.'),
    });
  }
  cancelEdit() { this.reset(); this.formOpen.set(false); }
  private reset() { this.editingId.set(null); this.title = ''; this.body = ''; this.targetType = 'ALL'; this.targetId = null; }
}