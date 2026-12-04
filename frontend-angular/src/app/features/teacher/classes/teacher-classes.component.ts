import { Component, OnInit, inject, signal } from '@angular/core';
import { TeacherApiService, TeacherClass } from '../../../core/services/teacher-api.service';

@Component({
  selector: 'app-teacher-classes',
  standalone: true,
  template: `
    <section class="page">
      <header>
        <p class="eyebrow">ESPACE ENSEIGNANT</p>
        <h1>Mes classes</h1>
        <p>Les classes qui vous sont attribuées par l’administration.</p>
      </header>
      @if (error()) { <p class="notice" role="alert">{{ error() }}</p> }
      @if (loading()) {
        <p role="status">Chargement des classes…</p>
      } @else {
        <div class="class-list">
          @for (academicClass of classes(); track academicClass.id) {
            <article>
              <div>
                <p class="eyebrow">{{ academicClass.filiereName }}</p>
                <h2>{{ academicClass.name }}</h2>
              </div>
              <span>{{ academicClass.studentCount }} étudiant{{ academicClass.studentCount === 1 ? '' : 's' }}</span>
            </article>
          } @empty {
            <p class="empty">Aucune classe ne vous est attribuée pour le moment.</p>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    :host{display:block;color:#292a4d;font-family:Inter,"Segoe UI",Arial,sans-serif}
    *{box-sizing:border-box}
    .page{max-width:900px;margin:0 auto}
    header{padding:22px 24px;margin-bottom:18px;border:1px solid #e6e2fb;border-radius:16px;background:linear-gradient(115deg,#eeecff,#f8f5ff 60%,#f2f7ff)}
    .eyebrow{margin:0;color:#7165bd;font-size:.68rem;font-weight:800;letter-spacing:.13em}
    h1{margin:6px 0;font-size:clamp(1.6rem,4vw,2rem)}
    header>p:last-child{margin:0;color:#77788b}
    .class-list{display:grid;gap:12px}
    article{display:flex;justify-content:space-between;align-items:center;gap:12px;min-width:0;padding:16px;border:1px solid #e5e7eb;border-radius:12px;background:#fff}
    article h2{margin:4px 0 0;font-size:1.05rem;overflow-wrap:anywhere}
    article>span{flex:none;padding:6px 9px;border-radius:99px;background:#eef5f2;color:#41725d;font-size:.78rem;font-weight:700}
    .empty{padding:22px;color:#77788b;text-align:center;background:#fff;border-radius:12px}
    .notice{padding:10px 12px;border:1px solid #fecaca;border-radius:8px;color:#991b1b;background:#fef2f2}
    @media(max-width:420px){header{padding:18px 16px}article{align-items:flex-start;flex-direction:column}}
  `],
})
export class TeacherClassesComponent implements OnInit {
  private readonly api = inject(TeacherApiService);
  readonly classes = signal<TeacherClass[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.api.classes().subscribe({
      next: classes => {
        this.classes.set(classes);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les classes attribuées.');
        this.loading.set(false);
      },
    });
  }
}
