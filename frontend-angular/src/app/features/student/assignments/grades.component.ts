import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { StudentApiService } from '../../../core/services/student-api.service';
import { GradeItem } from '../../../shared/models/student.model';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  template: `
    <main class="grades-page">
      <header class="page-heading"><div><p class="eyebrow">RÉSULTATS PÉDAGOGIQUES</p><h1>Mes notes</h1><p>Consultez les évaluations publiées et les retours de vos enseignants.</p></div><span class="count">{{ grades().length }} résultat{{ grades().length === 1 ? '' : 's' }}</span></header>
      @if (averages().length) { <section class="grade-panel averages"><div class="panel-heading"><h2>Moyenne par matière</h2><p>Moyenne pondérée sur le barème de chaque note publiée.</p></div><div class="average-grid">@for(a of averages();track a.courseTitle){<article><span>{{a.courseTitle}}</span><strong>{{a.percentage|number:'1.0-2'}} %</strong><small>{{a.publishedGradeCount}} note{{a.publishedGradeCount===1?'':'s'}} publiée{{a.publishedGradeCount===1?'':'s'}}</small></article>}</div></section> }
      @if (error()) { <div class="alert" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">Réessayer</button></div> }
      <section class="grade-panel" aria-labelledby="grade-list-title" [attr.aria-busy]="loading()">
        <div class="panel-heading"><h2 id="grade-list-title">Évaluations publiées</h2><p>Les notes visibles sont celles communiquées par vos enseignants.</p></div>
        @if (loading()) { <p class="state" role="status">Chargement de vos résultats…</p> }
        @else if (!error() && grades().length === 0) { <div class="empty"><span class="empty-mark" aria-hidden="true">—</span><h3>Aucune note publiée</h3><p>Vos résultats apparaîtront ici dès leur publication.</p></div> }
        @else if (grades().length > 0) {
          <div class="table-wrap" role="region" aria-label="Résultats, défilement horizontal possible" tabindex="0">
            <table><thead><tr><th scope="col">Cours</th><th scope="col">Évaluation</th><th scope="col">Note</th><th scope="col">Commentaire</th></tr></thead>
              <tbody>@for (grade of grades(); track grade.assignmentId) {
                <tr><td data-label="Cours">{{ grade.courseTitle }}</td><td data-label="Évaluation"><strong>{{ grade.title }}</strong><small>{{ grade.gradedAt ? ('Publiée le ' + (grade.gradedAt | date:'d MMM yyyy')) : '' }}</small></td><td data-label="Note"><span class="score">{{ grade.score ?? '—' }}</span></td><td data-label="Commentaire">{{ grade.teacherFeedback || 'Aucun commentaire' }}</td></tr>
              }</tbody>
            </table>
          </div>
        }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;width:100%;max-width:1160px;margin:0 auto;color:var(--cf-ink,#182230);font-family:Onest,"Segoe UI",sans-serif}*{box-sizing:border-box}.grades-page{display:grid;gap:18px;padding-bottom:24px}.average-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;padding:14px}.average-grid article{display:grid;gap:6px;padding:14px;border:1px solid #e4e7ec;border-radius:11px;background:#fcfcff}.average-grid span,.average-grid small{color:#667085;font-size:12px}.average-grid strong{font-size:24px;color:#315be8}
    .page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:18px}.eyebrow{margin:0 0 7px;color:#175cd3;font-size:12px;font-weight:800;letter-spacing:.09em}h1{margin:0;font-size:clamp(27px,3vw,34px);letter-spacing:-.04em}.page-heading p:not(.eyebrow){max-width:62ch;margin:8px 0 0;color:#475467;font-size:14px;line-height:1.6}.count{flex:none;padding:8px 11px;border:1px solid #dbe8fb;border-radius:99px;color:#174ea6;background:#edf4ff;font-size:12px;font-weight:700}
    .alert{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid #fecdca;border-radius:10px;color:#912018;background:#fff5f4;font-size:14px}.alert button{min-height:44px;padding:0 13px;border:1px solid #f0a7a1;border-radius:8px;color:#912018;background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
    .grade-panel{overflow:hidden;border:1px solid #e4e7ec;border-radius:15px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.panel-heading{padding:19px 20px;border-bottom:1px solid #eaecf0}.panel-heading h2{margin:0;font-size:17px}.panel-heading p{margin:5px 0 0;color:#667085;font-size:13px;line-height:1.5}.state{margin:0;padding:28px 20px;color:#667085;font-size:14px}
    .table-wrap{overflow:auto;overscroll-behavior-inline:contain}table{width:100%;border-collapse:collapse;text-align:left}th{padding:12px 16px;color:#667085;background:#f9fafb;font-size:12px;font-weight:700;white-space:nowrap}td{padding:15px 16px;border-top:1px solid #eaecf0;color:#344054;font-size:13px;line-height:1.5}tbody tr:hover{background:#f8faff}td strong{display:block;color:#182230;font-size:13px}td small{display:block;margin-top:4px;color:#667085;font-size:12px}.score{display:inline-grid;min-width:42px;min-height:34px;place-items:center;padding:3px 8px;border:1px solid #dbe8fb;border-radius:9px;color:#174ea6;background:#edf4ff;font-size:14px;font-weight:800}
    .empty{display:grid;justify-items:center;padding:42px 18px;text-align:center}.empty-mark{display:grid;width:44px;height:44px;place-items:center;border:1px solid #eaecf0;border-radius:13px;color:#667085;background:#f9fafb;font-size:20px}.empty h3{margin:12px 0 4px;font-size:16px}.empty p{max-width:38ch;margin:0;color:#667085;font-size:13px;line-height:1.55}.table-wrap:focus-visible,button:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    @media(max-width:680px){.page-heading{align-items:flex-start;flex-direction:column}.panel-heading{padding:16px}.table-wrap{overflow:visible}table,tbody,tr,td{display:block;width:100%}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}tbody{display:grid;gap:10px;padding:10px}tr{padding:11px 13px;border:1px solid #eaecf0;border-radius:11px;background:#fff}td{display:grid;grid-template-columns:minmax(92px,.4fr) minmax(0,1fr);gap:10px;padding:7px 0;border:0;overflow-wrap:anywhere}td::before{content:attr(data-label);color:#667085;font-size:12px;font-weight:650}.score{justify-self:start}}
  `]
})
export class GradesComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly grades = signal<GradeItem[]>([]);
  readonly averages = signal<{ courseTitle: string; percentage: number; publishedGradeCount: number }[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.grades().subscribe({
      next: grades => this.grades.set(grades),
      error: () => { this.error.set('Impossible de charger les notes.'); this.loading.set(false); },
      complete: () => this.loading.set(false),
    });
    this.api.gradeAverages().subscribe({ next: value => this.averages.set(value) });
  }
}
