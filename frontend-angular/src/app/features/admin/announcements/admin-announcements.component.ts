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
    <main>
      <h1>Annonces</h1>
      @if (error()) { <p role="alert">{{ error() }}</p> }
      <form (ngSubmit)="save()">
        <label>Titre <input name="title" [(ngModel)]="title" required maxlength="200" /></label>
        <label>Contenu <textarea name="body" [(ngModel)]="body" required></textarea></label>
        <label>Audience
          <select name="targetType" [(ngModel)]="targetType">
            <option value="ALL">Tout le monde</option><option value="DEPARTMENT">Filière</option><option value="CLASS">Classe</option>
          </select>
        </label>
        @if (targetType !== 'ALL') {
          <label>ID de la cible <input name="targetId" type="number" [(ngModel)]="targetId" required min="1" /></label>
        }
        <button type="submit" [disabled]="saving()">{{ editingId() ? 'Enregistrer' : 'Publier' }}</button>
        @if (editingId()) { <button type="button" (click)="cancelEdit()">Annuler</button> }
      </form>
      @if (loading()) { <p role="status">Chargement…</p> }
      <ul>
        @for (item of items(); track item.id) {
          <li><h2>{{ item.title }}</h2><p>{{ item.body }}</p>
            <p>{{ item.targetType }} · {{ item.publishedAt | date:'short' }}</p>
            <button type="button" (click)="edit(item)">Modifier</button>
            <button type="button" (click)="remove(item)">Supprimer</button>
          </li>
        }
      </ul>
    </main>
  `,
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