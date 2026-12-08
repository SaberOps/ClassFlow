import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudentApiService } from '../../../core/services/student-api.service';
import { AssignmentListItem, AssignmentStatus } from '../../../shared/models/student.model';

@Component({
  selector: 'app-assignments',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <main class="assignments-page">
      <header class="page-heading"><div><p class="eyebrow">TRAVAIL PERSONNEL</p><h1>Mes devoirs</h1><p>Consultez les consignes, suivez les échéances et vérifiez l’état de chaque rendu.</p></div><span class="count">{{ items().length }} devoir{{ items().length === 1 ? '' : 's' }}</span></header>
      @if (error()) { <div class="alert" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">Réessayer</button></div> }
      <section class="list-panel" aria-labelledby="assignment-list-title" [attr.aria-busy]="loading()">
        <div class="list-heading"><h2 id="assignment-list-title">Toutes les échéances</h2><span class="sort-note">Triées par date limite</span></div>
        @if (loading()) { <p class="state" role="status">Chargement de vos devoirs…</p> }
        @else if (!error() && items().length === 0) { <div class="empty"><span class="empty-mark" aria-hidden="true">✓</span><h3>Aucun devoir à afficher</h3><p>Les prochains devoirs de vos cours apparaîtront ici.</p></div> }
        @else if (items().length > 0) {
          <div class="table-wrap" role="region" aria-label="Liste des devoirs, défilement horizontal possible" tabindex="0">
            <table><thead><tr><th scope="col">Devoir</th><th scope="col">Cours</th><th scope="col">Date limite</th><th scope="col">Statut</th><th scope="col"><span class="sr-only">Détail</span></th></tr></thead>
              <tbody>@for (item of items(); track item.id) {
                <tr><td data-label="Devoir"><a class="assignment-link" [routerLink]="['/student/assignments', item.id]">{{ item.title }}</a></td><td data-label="Cours">{{ item.courseTitle }}</td>
                  <td data-label="Date limite"><time [attr.datetime]="item.dueAt">{{ item.dueAt | date:'d MMM yyyy · HH:mm' }}</time></td>
                  <td data-label="Statut"><span class="status-pill" [class.status-submitted]="item.status === 'SUBMITTED'" [class.status-graded]="item.status === 'GRADED'" [class.status-in_review]="item.status === 'IN_REVIEW'" [class.status-late]="item.status === 'LATE'">{{ statusLabel(item.status) }}</span></td>
                  <td class="action-cell"><a class="row-action" [routerLink]="['/student/assignments', item.id]">Ouvrir <span aria-hidden="true">→</span></a></td></tr>
              }</tbody>
            </table>
          </div>
        }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;width:100%;max-width:1160px;margin:0 auto;color:var(--cf-ink,#182230);font-family:Onest,"Segoe UI",sans-serif}*{box-sizing:border-box}
    .assignments-page{display:grid;gap:18px;padding-bottom:24px}.page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:18px}.eyebrow{margin:0 0 7px;color:#175cd3;font-size:12px;font-weight:800;letter-spacing:.09em}h1{margin:0;font-size:clamp(27px,3vw,34px);letter-spacing:-.04em} .page-heading p:not(.eyebrow){max-width:62ch;margin:8px 0 0;color:#475467;font-size:14px;line-height:1.6}.count{flex:none;padding:8px 11px;border:1px solid #dbe8fb;border-radius:99px;color:#174ea6;background:#edf4ff;font-size:12px;font-weight:700}
    .alert{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid #fecdca;border-radius:10px;color:#912018;background:#fff5f4;font-size:14px}.alert button{min-height:44px;padding:0 13px;border:1px solid #f0a7a1;border-radius:8px;color:#912018;background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
    .list-panel{overflow:hidden;border:1px solid #e4e7ec;border-radius:15px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.list-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid #eaecf0}.list-heading h2{margin:0;font-size:17px;letter-spacing:-.02em}.sort-note{color:#667085;font-size:12px}.state{margin:0;padding:28px 20px;color:#667085;font-size:14px}
    .table-wrap{overflow:auto;overscroll-behavior-inline:contain}table{width:100%;border-collapse:collapse;text-align:left}th{padding:12px 16px;color:#667085;background:#f9fafb;font-size:12px;font-weight:700;white-space:nowrap}td{padding:14px 16px;border-top:1px solid #eaecf0;color:#344054;font-size:13px;line-height:1.5}tbody tr:hover{background:#f8faff}.assignment-link{color:#175cd3;font-weight:700;text-decoration:none}.assignment-link:hover{text-decoration:underline;text-underline-offset:3px}.status-pill{display:inline-flex;min-height:27px;align-items:center;padding:3px 9px;border:1px solid #eaecf0;border-radius:99px;color:#475467;background:#f9fafb;font-size:12px;font-weight:700;white-space:nowrap}.status-submitted,.status-graded{border-color:#abefc6;color:#067647;background:#ecfdf3}.status-in_review{border-color:#b2ccf3;color:#174ea6;background:#edf4ff}.status-late{border-color:#fecdca;color:#b42318;background:#fff5f4}.row-action{display:inline-flex;min-height:40px;align-items:center;gap:5px;color:#175cd3;font-size:13px;font-weight:700;text-decoration:none;white-space:nowrap}.empty{display:grid;justify-items:center;padding:42px 18px;text-align:center}.empty-mark{display:grid;width:44px;height:44px;place-items:center;border:1px solid #abefc6;border-radius:13px;color:#067647;background:#ecfdf3;font-size:20px}.empty h3{margin:12px 0 4px;font-size:16px}.empty p{max-width:38ch;margin:0;color:#667085;font-size:13px;line-height:1.55}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}button:focus-visible,a:focus-visible,.table-wrap:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    @media(max-width:680px){.page-heading{align-items:flex-start;flex-direction:column}.list-heading{align-items:flex-start;flex-direction:column;gap:4px;padding:16px}.table-wrap{overflow:visible}table,tbody,tr,td{display:block;width:100%}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}tbody{display:grid;gap:10px;padding:10px}tr{padding:11px 13px;border:1px solid #eaecf0;border-radius:11px;background:#fff}td{display:grid;grid-template-columns:minmax(86px,.38fr) minmax(0,1fr);gap:10px;padding:7px 0;border:0;font-size:13px}td::before{content:attr(data-label);color:#667085;font-size:12px;font-weight:650}.action-cell{display:flex;justify-content:flex-end;border-top:1px solid #eaecf0;margin-top:5px;padding-top:5px}.action-cell::before{content:none}.status-pill{justify-self:start}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important}}
  `]
})
export class AssignmentsComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly items = signal<AssignmentListItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.assignments().subscribe({
      next: list => this.items.set([...list].sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))),
      error: () => { this.error.set('Impossible de charger les devoirs.'); this.loading.set(false); },
      complete: () => this.loading.set(false),
    });
  }

  statusLabel(status: AssignmentStatus): string {
    return ({ TODO: 'À rendre', SUBMITTED: 'Rendu', LATE: 'En retard', IN_REVIEW: 'En correction', GRADED: 'Noté' })[status];
  }
}
