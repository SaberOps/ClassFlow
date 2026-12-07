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
  template: `
    <main class="announcement-page">
      <header class="page-heading"><div><p class="eyebrow">COMMUNICATION</p><h1>Annonces</h1><p class="intro">Diffusez les informations importantes aux bonnes personnes.</p></div><span class="count-pill">{{ items().length }} publication{{ items().length > 1 ? 's' : '' }}</span></header>
      @if (error()) { <p class="error-banner" role="alert">{{ error() }}</p> }
      <section class="composer" aria-labelledby="composer-title">
       <div class="section-heading"><div><p class="eyebrow">{{ editingId() ? 'MISE À JOUR' : 'NOUVELLE PUBLICATION' }}</p><h2 id="composer-title">{{ editingId() ? 'Modifier l’annonce' : 'Rédiger une annonce' }}</h2></div><span class="step">01</span></div>
      <form (ngSubmit)="save()">
        <label>Titre <input name="title" [(ngModel)]="title" required maxlength="200" placeholder="Ex. Changement de salle cette semaine" /></label>
        <label>Message <textarea name="body" [(ngModel)]="body" required rows="5" placeholder="Rédigez une information claire et utile…"></textarea></label>
        <label>Destinataires
          <select name="targetType" [(ngModel)]="targetType">
            <option value="ALL">Tout le monde</option><option value="DEPARTMENT">Filière</option><option value="CLASS">Classe</option>
          </select>
        </label>
        @if (targetType !== 'ALL') {
          <label>ID de la {{ targetType === 'CLASS' ? 'classe' : 'filière' }} <input name="targetId" type="number" [(ngModel)]="targetId" required min="1" placeholder="Sélectionnez une cible" /></label>
        }
        <div class="form-actions"><button class="primary-action" type="submit" [disabled]="saving()">{{ saving() ? 'Publication…' : editingId() ? 'Enregistrer les modifications' : 'Publier l’annonce' }}</button>
        @if (editingId()) { <button class="secondary-action" type="button" (click)="cancelEdit()">Annuler</button> }</div>
      </form>
      </section>
      <section class="publication-list" aria-labelledby="list-title"><div class="section-heading"><div><p class="eyebrow">ESPACE DE SUIVI</p><h2 id="list-title">Publications récentes</h2></div></div>
      @if (loading()) { <p class="status-card" role="status">Chargement des annonces…</p> }
      @if (!loading() && items().length === 0) { <div class="empty-state"><span aria-hidden="true">✦</span><h3>Aucune annonce pour le moment</h3><p>Les annonces publiées apparaîtront ici.</p></div> }
      <ul class="announcement-list">
        @for (item of items(); track item.id) {
          <li><div class="announcement-meta"><span class="audience-tag">{{ item.targetType === 'ALL' ? 'Toute la communauté' : item.targetType === 'CLASS' ? 'Classe ciblée' : 'Filière ciblée' }}</span><time>{{ item.publishedAt | date:'d MMM y · HH:mm' }}</time></div><h3>{{ item.title }}</h3><p class="announcement-body">{{ item.body }}</p>
            <div class="announcement-actions"><button class="text-action" type="button" (click)="edit(item)">Modifier</button><button class="text-action danger-action" type="button" (click)="remove(item)">Supprimer</button></div>
          </li>
        }
      </ul>
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;color:#182230;font-family:Onest,Arial,sans-serif}.announcement-page{max-width:1040px;margin:auto;padding:12px 0 42px}.page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:28px}.eyebrow{margin:0 0 8px;color:#175cd3;font-size:10px;font-weight:800;letter-spacing:1.2px}.page-heading h1{margin:0;font-size:clamp(26px,3vw,34px);letter-spacing:-1.1px}.intro{margin:8px 0 0;color:#667085;font-size:14px}.count-pill,.audience-tag{display:inline-flex;align-items:center;min-height:29px;padding:0 10px;border:1px solid #dbe8fb;border-radius:99px;color:#175cd3;background:#f1f6ff;font-size:11px;font-weight:700}.composer,.publication-list{margin-bottom:22px;padding:24px;border:1px solid #e4e7ec;border-radius:16px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.section-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}.section-heading h2{margin:0;font-size:18px;letter-spacing:-.35px}.step{display:grid;width:33px;height:33px;place-items:center;border-radius:10px;color:#175cd3;background:#eaf2ff;font-size:11px;font-weight:800}form{display:grid;grid-template-columns:1fr 1fr;gap:17px}label{display:grid;gap:7px;color:#344054;font-size:12px;font-weight:700}label:nth-child(2){grid-column:1/-1}input,textarea,select{width:100%;min-height:44px;padding:11px 12px;border:1px solid #d0d5dd;border-radius:9px;outline:0;color:#182230;background:#fff;font:inherit;font-size:13px}textarea{min-height:118px;resize:vertical}input:focus,textarea:focus,select:focus{border-color:#84adff;box-shadow:0 0 0 3px rgb(23 92 211 / 12%)}input::placeholder,textarea::placeholder{color:#98a2b3}.form-actions{display:flex;grid-column:1/-1;gap:9px}.primary-action,.secondary-action{min-height:44px;padding:0 17px;border-radius:9px;font:inherit;font-size:12px;font-weight:750;cursor:pointer}.primary-action{border:1px solid #175cd3;color:#fff;background:#175cd3}.primary-action:hover:not(:disabled){background:#0b4aa8}.primary-action:disabled{opacity:.65;cursor:wait}.secondary-action{border:1px solid #d0d5dd;color:#344054;background:#fff}.error-banner{padding:12px 14px;border:1px solid #fecdca;border-radius:10px;color:#b42318;background:#fff5f4;font-size:13px}.publication-list{padding-bottom:10px}.announcement-list{display:grid;gap:12px;margin:0;padding:0;list-style:none}.announcement-list li{padding:18px;border:1px solid #eaecf0;border-radius:12px;background:#fff}.announcement-meta{display:flex;align-items:center;justify-content:space-between;gap:12px}.announcement-meta time{color:#667085;font-size:11px}.announcement-list h3{margin:14px 0 6px;font-size:16px;letter-spacing:-.25px}.announcement-body{margin:0;color:#475467;font-size:13px;line-height:1.7;white-space:pre-wrap}.announcement-actions{display:flex;gap:14px;margin-top:14px;padding-top:12px;border-top:1px solid #f0f1f3}.text-action{min-height:36px;padding:0 3px;border:0;color:#175cd3;background:transparent;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.danger-action{color:#b42318}.empty-state,.status-card{padding:36px 16px;text-align:center;border:1px dashed #d0d5dd;border-radius:12px;color:#667085}.empty-state>span{color:#175cd3;font-size:24px}.empty-state h3{margin:10px 0 5px;color:#344054;font-size:15px}.empty-state p{margin:0;font-size:12px}button:focus-visible{outline:3px solid #84adff;outline-offset:2px}@media(max-width:640px){.announcement-page{padding-top:0}.page-heading{align-items:flex-start;flex-direction:column;margin-bottom:18px}.composer,.publication-list{padding:17px;border-radius:13px}form{grid-template-columns:1fr;gap:14px}label:nth-child(2),.form-actions{grid-column:auto}.primary-action{flex:1}.announcement-meta{align-items:flex-start;flex-direction:column;gap:8px}}
  `],
})
export class AdminAnnouncementsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly items = signal<Announcement[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly editingId = signal<number | null>(null);
  title = ''; body = ''; targetType: Announcement['targetType'] = 'ALL'; targetId: number | null = null;

  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true);
    this.http.get<Announcement[]>('/api/admin/announcements').subscribe({
      next: items => { this.items.set(items); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les annonces.'); this.loading.set(false); },
    });
  }
  save() {
    this.saving.set(true); this.error.set('');
    const request = { title: this.title, body: this.body, targetType: this.targetType,
      targetId: this.targetType === 'ALL' ? null : this.targetId };
    const id = this.editingId();
    const operation = id == null
      ? this.http.post<Announcement>('/api/admin/announcements', request)
      : this.http.put<Announcement>(`/api/admin/announcements/${id}`, request);
    operation.subscribe({
      next: () => { this.reset(); this.saving.set(false); this.load(); },
      error: () => { this.error.set('Échec de l’enregistrement de l’annonce.'); this.saving.set(false); },
    });
  }
  edit(item: Announcement) {
    this.editingId.set(item.id); this.title = item.title; this.body = item.body;
    this.targetType = item.targetType; this.targetId = item.targetId;
  }
  remove(item: Announcement) {
    if (!confirm(`Supprimer l’annonce « ${item.title} » ?`)) return;
    this.http.delete(`/api/admin/announcements/${item.id}`).subscribe({ next: () => this.load(),
      error: () => this.error.set('Échec de la suppression de l’annonce.') });
  }
  cancelEdit() { this.reset(); }
  private reset() { this.editingId.set(null); this.title = ''; this.body = ''; this.targetType = 'ALL'; this.targetId = null; }
}
