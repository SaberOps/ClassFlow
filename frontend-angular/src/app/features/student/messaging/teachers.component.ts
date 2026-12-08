import { Component, OnInit, inject, signal } from '@angular/core';
import { StudentApiService } from '../../../core/services/student-api.service';
import { TeacherContact } from '../../../shared/models/student.model';

@Component({
  selector: 'app-teachers',
  standalone: true,
  template: `
    <main class="teachers-page">
      <header class="page-heading"><div><p class="eyebrow">CONTACTS PÃ‰DAGOGIQUES</p><h1>Mes enseignants</h1><p>Retrouvez les coordonnÃ©es des enseignants de vos cours.</p></div><span class="count">{{ teachers().length }} contact{{ teachers().length === 1 ? '' : 's' }}</span></header>
      @if (error()) { <div class="alert" role="alert"><span>{{ error() }}</span><button type="button" (click)="load()">RÃ©essayer</button></div> }
      @if (loading()) { <section class="state-card" role="status">Chargement de vos contactsâ€¦</section> }
      @else if (!error() && teachers().length === 0) { <section class="empty"><span aria-hidden="true">&#64;</span><h2>Aucun enseignant Ã  afficher</h2><p>Vos enseignants apparaÃ®tront ici une fois vos cours affectÃ©s Ã  votre classe.</p></section> }
      @else if (teachers().length > 0) {
        <ul class="teacher-list">
          @for (teacher of teachers(); track teacher.id) {
            <li class="teacher-card"><div class="avatar" aria-hidden="true">{{ initials(teacher) }}</div><div class="teacher-info"><h2>{{ teacher.firstName }} {{ teacher.lastName }}</h2><a class="email" [href]="'mailto:' + teacher.email">{{ teacher.email }}</a>
              @if (teacher.courses.length > 0) { <div class="course-list" aria-label="Cours enseignÃ©s"><span class="list-label">Vos cours</span>@for (course of teacher.courses; track course) { <span class="course-chip">{{ course }}</span> }</div> }
            </div><a class="contact-action" [href]="'mailto:' + teacher.email">Ã‰crire <span aria-hidden="true">â†’</span></a></li>
          }
        </ul>
      }
    </main>
  `,
  styles: [`
    :host{display:block;width:100%;max-width:1160px;margin:0 auto;color:var(--cf-ink,#182230);font-family:Onest,"Segoe UI",sans-serif}*{box-sizing:border-box}.teachers-page{display:grid;gap:18px;padding-bottom:24px}.page-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:18px}.eyebrow{margin:0 0 7px;color:#175cd3;font-size:12px;font-weight:800;letter-spacing:.09em}h1{margin:0;font-size:clamp(27px,3vw,34px);letter-spacing:-.04em}.page-heading p:not(.eyebrow){margin:8px 0 0;color:#475467;font-size:14px;line-height:1.6}.count{flex:none;padding:8px 11px;border:1px solid #dbe8fb;border-radius:99px;color:#174ea6;background:#edf4ff;font-size:12px;font-weight:700}
    .alert{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid #fecdca;border-radius:10px;color:#912018;background:#fff5f4;font-size:14px}.alert button{min-height:44px;padding:0 13px;border:1px solid #f0a7a1;border-radius:8px;color:#912018;background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.state-card{padding:25px;border:1px solid #e4e7ec;border-radius:13px;color:#667085;background:#fff;font-size:14px}
    .teacher-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin:0;padding:0;list-style:none}.teacher-card{display:flex;min-width:0;align-items:flex-start;gap:13px;padding:18px;border:1px solid #e4e7ec;border-radius:14px;background:#fff;box-shadow:0 3px 12px rgb(16 24 40 / 3%)}.avatar{display:grid;width:44px;height:44px;flex:none;place-items:center;border:1px solid #dbe8fb;border-radius:13px;color:#174ea6;background:#edf4ff;font-size:14px;font-weight:800}.teacher-info{display:grid;min-width:0;gap:4px;flex:1}.teacher-info h2{margin:0;color:#182230;font-size:16px;font-weight:700;line-height:1.4}.email{overflow-wrap:anywhere;color:#175cd3;font-size:13px;text-decoration:none}.email:hover{text-decoration:underline;text-underline-offset:3px}.course-list{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:9px}.list-label{width:100%;color:#667085;font-size:12px;font-weight:650}.course-chip{max-width:100%;padding:5px 8px;border:1px solid #eaecf0;border-radius:99px;color:#475467;background:#f9fafb;font-size:12px}.contact-action{display:inline-flex;min-height:44px;flex:none;align-items:center;gap:6px;padding:0 11px;border:1px solid #d0d5dd;border-radius:9px;color:#344054;background:#fff;font-size:13px;font-weight:700;text-decoration:none}.contact-action:hover{border-color:#b2ccf3;color:#174ea6;background:#f8faff}.empty{display:grid;justify-items:center;padding:45px 18px;border:1px dashed #d0d5dd;border-radius:14px;background:#fff;text-align:center}.empty>span{display:grid;width:44px;height:44px;place-items:center;border-radius:13px;color:#175cd3;background:#edf4ff;font-size:22px;font-weight:700}.empty h2{margin:12px 0 4px;font-size:16px}.empty p{max-width:44ch;margin:0;color:#667085;font-size:13px;line-height:1.55}a:focus-visible,button:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    @media(max-width:780px){.teacher-list{grid-template-columns:1fr}}@media(max-width:520px){.page-heading{align-items:flex-start;flex-direction:column}.teacher-card{gap:10px;padding:14px}.contact-action{width:100%;justify-content:center;order:3}.teacher-card{flex-wrap:wrap}.teacher-info{min-width:calc(100% - 58px);flex:1}.teacher-list{gap:10px}}
  `]
})
export class TeachersComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly teachers = signal<TeacherContact[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.teachers().subscribe({
      next: list => this.teachers.set(list),
      error: () => { this.error.set('Impossible de charger vos enseignants.'); this.loading.set(false); },
      complete: () => this.loading.set(false),
    });
  }

  initials(teacher: TeacherContact): string {
    return `${teacher.firstName.charAt(0)}${teacher.lastName.charAt(0)}`.toLocaleUpperCase();
  }
}
