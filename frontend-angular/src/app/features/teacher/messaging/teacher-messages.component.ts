import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TeacherApiService, TeacherConversationSummary, TeacherCourse, TeacherCourseStudent, TeacherMessage } from '../../../core/services/teacher-api.service';

@Component({
  selector: 'app-teacher-messages',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">ÉCHANGES PÉDAGOGIQUES</p>
          <h1>Messages</h1>
          <p>Échangez directement avec les étudiants inscrits à vos cours.</p>
        </div>
        <label class="course-picker" for="message-course">
          <span>COURS</span>
          <select id="message-course" [ngModel]="selectedCourseId()" (ngModelChange)="selectCourse($event)"
            [disabled]="loadingCourses() || !courses().length">
            @for (course of courses(); track course.id) {
              <option [ngValue]="course.id">{{ course.title }} · {{ course.code }}</option>
            }
          </select>
        </label>
      </header>

      @if (error()) { <p class="error-banner" role="alert">{{ error() }}</p> }

      @if (loadingCourses()) {
        <section class="state-card" role="status"><span class="loader" aria-hidden="true"></span>Chargement de vos cours…</section>
      } @else if (!courses().length) {
        <section class="state-card empty-state">
          <span class="empty-icon" aria-hidden="true">✉</span>
          <h2>Aucun cours disponible</h2>
          <p>Vos cours apparaîtront ici dès qu’ils vous seront assignés.</p>
          <a routerLink="/teacher/courses">Consulter mes cours <span aria-hidden="true">→</span></a>
        </section>
      } @else {
        <section class="messaging-shell" aria-label="Messagerie enseignant">
          <aside class="students-panel" aria-label="Étudiants du cours sélectionné">
            <header class="panel-header">
              <div><p class="eyebrow">VOTRE CLASSE</p><h2>{{ mode() === 'history' ? 'Historique' : 'Nouvelle discussion' }}</h2></div>
              <span class="count">{{ mode() === 'history' ? history().length : newStudents().length }}</span>
            </header>
            <nav class="message-tabs" aria-label="Navigation des messages">
              <button type="button" [class.active]="mode() === 'history'" (click)="setMode('history')">Historique</button>
              <button type="button" [class.active]="mode() === 'new'" (click)="setMode('new')">＋ Nouvelle discussion</button>
            </nav>
            @if (loadingStudents()) {
              <p class="panel-state" role="status"><span class="loader small" aria-hidden="true"></span>Chargement…</p>
            } @else if (mode() === 'history' && !history().length) {
              <div class="panel-state panel-empty"><strong>Aucun échange pour l’instant</strong><span>Choisissez « Nouvelle discussion » pour écrire à un étudiant.</span></div>
            } @else if (mode() === 'new' && !newStudents().length) {
              <p class="panel-state">Tous les étudiants ont déjà un fil de discussion.</p>
            } @else {
              <ul class="student-list">
                @for (student of visibleStudents(); track student.id) {
                  <li>
                    <button type="button" class="student-button" [class.selected]="selectedStudentId() === student.id"
                      [attr.aria-current]="selectedStudentId() === student.id ? 'true' : null"
                      (click)="selectStudent(student.id)">
                      <span class="avatar" aria-hidden="true">{{ initials(student) }}</span>
                      <span class="student-copy"><strong>{{ student.firstName }} {{ student.lastName }}</strong><small>{{ mode() === 'history' ? historyPreview(student.id) : student.email }}</small></span>
                      <span class="student-arrow" aria-hidden="true">›</span>
                    </button>
                  </li>
                }
              </ul>
            }
          </aside>

          <section class="conversation-panel" aria-label="Conversation">
            @if (selectedStudent(); as student) {
              <header class="conversation-header">
                <span class="avatar large" aria-hidden="true">{{ initials(student) }}</span>
                <div><p class="eyebrow">{{ messages().length ? 'HISTORIQUE DES ÉCHANGES' : 'NOUVELLE DISCUSSION' }}</p><h2>{{ student.firstName }} {{ student.lastName }}</h2><span>{{ student.email }}</span></div>
              </header>

              <div class="message-list" aria-live="polite">
                @if (loadingConversation()) {
                  <p class="conversation-state" role="status"><span class="loader small" aria-hidden="true"></span>Chargement des messages…</p>
                } @else if (!messages().length) {
                  <div class="conversation-state"><span class="empty-icon" aria-hidden="true">✉</span><p>Aucun message pour le moment.</p><small>Écrivez le premier message à cet étudiant.</small></div>
                }
                @for (message of messages(); track message.id) {
                  <article class="message" [class.own-message]="message.senderId !== student.id">
                    <div class="message-meta"><strong>{{ message.senderId === student.id ? student.firstName : 'Vous' }}</strong><time>{{ message.sentAt | date:'dd/MM/yyyy, HH:mm' }}</time></div>
                    <p>{{ message.body }}</p>
                  </article>
                }
              </div>

              <form class="composer" (ngSubmit)="send()">
                <label class="sr-only" for="reply-message">Votre réponse</label>
                <textarea id="reply-message" name="replyMessage" [(ngModel)]="draft" rows="3" maxlength="4000"
                  required [disabled]="sending() || loadingConversation()"
                  placeholder="Écrire une réponse…"></textarea>
                <div class="composer-footer">
                  <small>{{ draft.length }}/4000 caractères</small>
                  <button type="submit" class="send-button" [disabled]="sending() || loadingConversation() || !draft.trim()">
                    {{ sending() ? 'Envoi…' : 'Envoyer' }} <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </form>
            } @else {
              <div class="conversation-state no-selection">
                <span class="empty-icon" aria-hidden="true">✉</span>
                <p>{{ loadingStudents() ? 'Chargement des étudiants…' : mode() === 'history' ? 'Sélectionnez une conversation dans votre historique.' : 'Choisissez un étudiant pour démarrer votre échange.' }}</p>
              </div>
            }
          </section>
        </section>
      }
    </section>
  `,
  styles: [`
    :host{display:block;max-width:1180px;margin:0 auto;color:#292a4d}
    *{box-sizing:border-box}
    .page{display:grid;gap:16px}
    .page-header{display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
    .eyebrow{margin:0 0 6px;color:#7771b4;font-size:9px;font-weight:850;letter-spacing:1.2px}
    h1{margin:0;color:#292a4d;font-size:clamp(25px,3vw,34px);letter-spacing:-1px}
    .page-header>div>p:last-child{margin:7px 0 0;color:#77758d;font-size:12px;line-height:1.5}
    .course-picker{display:grid;min-width:220px;gap:5px;color:#7771b4;font-size:9px;font-weight:850;letter-spacing:1px}
    .course-picker select{max-width:360px;min-height:39px;padding:8px 11px;border:1px solid #e0deec;border-radius:9px;color:#373650;background:#fff;font:inherit;font-size:11px;letter-spacing:0}
    .course-picker select:focus-visible,.student-button:focus-visible,.composer textarea:focus-visible,.send-button:focus-visible{outline:3px solid rgb(139 130 207 / 30%);outline-offset:2px}
    .error-banner{margin:0;padding:11px 13px;border-radius:9px;color:#963c39;background:#fff0ef;font-size:11px}
    .messaging-shell{display:grid;min-height:560px;grid-template-columns:290px minmax(0,1fr);overflow:hidden;border:1px solid #e8e6f2;border-radius:16px;background:#fff;box-shadow:0 8px 28px rgb(48 43 112 / 4%)}
    .students-panel{min-width:0;border-right:1px solid #eeedf5;background:#fbfaff}
    .panel-header{display:flex;align-items:center;justify-content:space-between;padding:18px 17px 14px;border-bottom:1px solid #eeedf5}
    .panel-header h2,.conversation-header h2{margin:0;color:#36344f;font-size:15px;letter-spacing:-.2px}
    .count{display:grid;width:27px;height:27px;place-items:center;border:1px solid #e8e5f3;border-radius:8px;color:#625ba5;background:#f5f3fc;font-size:10px;font-weight:800}
    .student-list{display:grid;gap:4px;margin:0;padding:8px;list-style:none}
    .message-tabs{display:grid;grid-template-columns:1fr 1.2fr;gap:5px;padding:9px;border-bottom:1px solid #eeedf5}
    .message-tabs button{min-height:38px;padding:7px;border:1px solid transparent;border-radius:9px;color:#667085;background:transparent;font-size:10px;font-weight:750;cursor:pointer}
    .message-tabs button.active{border-color:#dbe7fb;color:#175cd3;background:#eaf2ff}
    .message-tabs button:focus-visible{outline:3px solid #84adff;outline-offset:2px}
    .panel-empty{display:grid;align-content:center;gap:7px;padding:22px;line-height:1.5}
    .panel-empty strong{color:#475467;font-size:11px}.panel-empty span{font-size:10px}
    .student-button{display:flex;width:100%;min-width:0;align-items:center;gap:10px;padding:10px;border:1px solid transparent;border-radius:10px;color:inherit;background:transparent;text-align:left;cursor:pointer;transition:background .15s ease,border-color .15s ease}
    .student-button:hover{border-color:#e9e6f3;background:#fff}
    .student-button.selected{border-color:#dcd8f0;background:#f0effb;box-shadow:inset 2px 0 #7068b5}
    .avatar{display:grid;width:35px;height:35px;flex:none;place-items:center;border:1px solid #e3e0f2;border-radius:11px;color:#5d569b;background:#f0effb;font-size:11px;font-weight:850}
    .student-copy{display:grid;min-width:0;gap:3px;flex:1}
    .student-copy strong{overflow:hidden;color:#3b3956;font-size:11px;text-overflow:ellipsis;white-space:nowrap}
    .student-copy small{overflow:hidden;color:#858297;font-size:9px;text-overflow:ellipsis;white-space:nowrap}
    .student-arrow{color:#a09bb6;font-size:18px}
    .conversation-panel{display:flex;min-width:0;min-height:560px;flex-direction:column}
    .conversation-header{display:flex;align-items:center;gap:11px;padding:15px 19px;border-bottom:1px solid #eeedf5;background:#fff}
    .avatar.large{width:39px;height:39px}
    .conversation-header .eyebrow{margin-bottom:3px}
    .conversation-header>div>span{display:block;margin-top:3px;color:#858297;font-size:10px}
    .message-list{display:flex;min-height:280px;max-height:calc(100vh - 300px);flex:1;flex-direction:column;gap:10px;overflow-y:auto;padding:17px;background:linear-gradient(180deg,#fcfbff,#f8f8fc)}
    .message{width:fit-content;max-width:min(78%,520px);padding:10px 12px;border:1px solid #e9e7f1;border-radius:13px 13px 13px 4px;background:#fff;box-shadow:0 3px 10px rgb(45 42 94 / 3%)}
    .message.own-message{align-self:flex-end;border-color:#e1ddf5;border-radius:13px 13px 4px 13px;background:#f0effb}
    .message-meta{display:flex;align-items:center;gap:12px}
    .message-meta strong{color:#5d569b;font-size:10px}
    .message-meta time{color:#9996a8;font-size:9px}
    .message p{margin:6px 0 0;color:#4f4d65;font-size:11px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
    .conversation-state{display:grid;flex:1;justify-items:center;align-content:center;gap:8px;padding:24px;color:#77758d;text-align:center}
    .conversation-state p{margin:0;font-size:11px;line-height:1.5}
    .conversation-state small{font-size:10px}
    .no-selection{min-height:360px}
    .empty-icon{display:grid;width:40px;height:40px;place-items:center;border:1px solid #e6e3f5;border-radius:13px;color:#6b63ab;background:#f2f0fc;font-size:18px}
    .composer{display:grid;gap:8px;padding:13px 16px 15px;border-top:1px solid #eeedf5;background:#fff}
    .composer textarea{width:100%;min-height:70px;resize:vertical;padding:10px 12px;border:1px solid #e0deea;border-radius:10px;color:#3c3a56;background:#fcfcfe;font:inherit;font-size:11px;line-height:1.5}
    .composer textarea:focus{border-color:#9991d3;outline:none}
    .composer textarea:disabled{opacity:.7}
    .composer-footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .composer-footer small{color:#9290a1;font-size:9px}
    .send-button{display:inline-flex;align-items:center;gap:8px;padding:9px 13px;border:0;border-radius:9px;color:#fff;background:#393575;font:inherit;font-size:10px;font-weight:750;cursor:pointer;transition:background .15s ease,transform .15s ease}
    .send-button:hover{transform:translateY(-1px);background:#2c2a61}
    .send-button:disabled{transform:none;opacity:.5;cursor:not-allowed}
    .panel-state{display:flex;min-height:120px;align-items:center;justify-content:center;gap:8px;margin:0;padding:20px;color:#858297;font-size:10px;text-align:center}
    .state-card{display:flex;min-height:220px;align-items:center;justify-content:center;gap:10px;border:1px solid #e8e6f2;border-radius:15px;color:#77758d;background:#fff;font-size:11px}
    .empty-state{flex-direction:column;gap:9px;padding:25px;text-align:center}
    .empty-state h2{margin:2px 0 0;color:#3b3956;font-size:15px}
    .empty-state p{margin:0;color:#77758d;font-size:11px}
    .empty-state a{margin-top:5px;color:#5e5897;font-size:11px;font-weight:750;text-decoration:none}
    .empty-state a:hover{text-decoration:underline;text-underline-offset:3px}
    .loader{width:16px;height:16px;border:2px solid #dedcf0;border-top-color:#6f67b2;border-radius:50%;animation:spin .8s linear infinite}
    .loader.small{width:13px;height:13px}
    @keyframes spin{to{transform:rotate(360deg)}}
    .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
    :host{color:var(--cf-ink)}.messaging-shell{border-color:var(--cf-line);box-shadow:var(--cf-shadow-sm)}.eyebrow{color:var(--cf-primary)}.student-button.selected{border-color:#c8dbff;background:var(--cf-primary-soft)}.avatar{color:var(--cf-primary);background:var(--cf-primary-soft)}.message.own-message{background:var(--cf-accent-soft)}.send-button{background:var(--cf-primary)}.send-button:hover{background:var(--cf-primary-strong)}
    @media(max-width:850px){.messaging-shell{grid-template-columns:240px minmax(0,1fr)}.message-list{max-height:calc(100vh - 280px)}}
    @media(max-width:620px){.page-header{align-items:stretch;flex-direction:column;gap:13px}.course-picker{min-width:0}.course-picker select{max-width:none}.messaging-shell{min-height:0;grid-template-columns:1fr}.students-panel{border-right:0;border-bottom:1px solid #eeedf5}.student-list{display:flex;overflow-x:auto}.student-list li{min-width:190px;flex:0 0 auto}.conversation-panel{min-height:470px}.message-list{min-height:250px;max-height:50vh;padding:12px}.message{max-width:90%}}
    @media(prefers-reduced-motion:reduce){.loader{animation-duration:2s}.student-button,.send-button{transition:none}}
  `]
})
export class TeacherMessagesComponent implements OnInit {
  private readonly api = inject(TeacherApiService);

  readonly courses = signal<TeacherCourse[]>([]);
  readonly students = signal<TeacherCourseStudent[]>([]);
  readonly messages = signal<TeacherMessage[]>([]);
  readonly history = signal<TeacherConversationSummary[]>([]);
  readonly mode = signal<'history' | 'new'>('history');
  readonly selectedCourseId = signal<number | null>(null);
  readonly selectedStudentId = signal<number | null>(null);
  readonly loadingCourses = signal(true);
  readonly loadingStudents = signal(false);
  readonly loadingConversation = signal(false);
  readonly sending = signal(false);
  readonly error = signal('');
  draft = '';

  ngOnInit() {
    this.api.courses().subscribe({
      next: courses => {
        this.courses.set(courses);
        this.loadingCourses.set(false);
        if (courses.length) this.selectCourse(courses[0].id);
      },
      error: () => {
        this.error.set('Impossible de charger vos cours.');
        this.loadingCourses.set(false);
      }
    });
  }

  selectedStudent() {
    return this.students().find(student => student.id === this.selectedStudentId()) ?? null;
  }

  visibleStudents() {
    const ids = this.mode() === 'history' ? new Set(this.history().map(item => item.studentId)) : new Set(this.newStudents().map(item => item.id));
    return this.students().filter(student => ids.has(student.id));
  }
  newStudents() {
    const active = new Set(this.history().map(item => item.studentId));
    return this.students().filter(student => !active.has(student.id));
  }
  historyPreview(studentId: number) {
    return this.history().find(item => item.studentId === studentId)?.lastMessage ?? 'Conversation';
  }
  setMode(mode: 'history' | 'new') {
    this.mode.set(mode);
    const choices = this.visibleStudents();
    if (!choices.some(student => student.id === this.selectedStudentId())) {
      if (choices.length) this.selectStudent(choices[0].id);
      else { this.selectedStudentId.set(null); this.messages.set([]); this.draft = ''; }
    }
  }

  initials(student: TeacherCourseStudent) {
    return `${student.firstName.charAt(0)}${student.lastName.charAt(0)}`.toLocaleUpperCase('fr');
  }

  selectCourse(courseId: number | null) {
    if (courseId == null || !this.courses().some(course => course.id === Number(courseId))) return;
    const id = Number(courseId);
    this.selectedCourseId.set(id);
    this.students.set([]);
    this.selectedStudentId.set(null);
    this.messages.set([]);
    this.draft = '';
    this.error.set('');
    this.loadingStudents.set(true);
    this.loadingConversation.set(false);
    this.api.courseStudents(id).subscribe({
      next: students => {
        if (this.selectedCourseId() !== id) return;
        this.students.set(students);
        this.api.teacherMessageHistory(id).subscribe({
          next: history => {
            if (this.selectedCourseId() !== id) return;
            this.history.set(history);
            const target = history[0]?.studentId;
            if (target != null) { this.mode.set('history'); this.selectStudent(target); }
            else { this.mode.set('new'); if (students.length) this.selectStudent(students[0].id); }
          },
          error: () => { if (this.selectedCourseId() === id) this.error.set('Impossible de charger l’historique des échanges.'); }
        });
      },
      error: () => {
        if (this.selectedCourseId() === id) this.error.set('Impossible de charger les étudiants de ce cours.');
        if (this.selectedCourseId() === id) this.loadingStudents.set(false);
      },
      complete: () => {
        if (this.selectedCourseId() === id) this.loadingStudents.set(false);
      }
    });
  }

  selectStudent(studentId: number) {
    const courseId = this.selectedCourseId();
    if (courseId == null || !this.students().some(student => student.id === Number(studentId))) return;
    const id = Number(studentId);
    this.selectedStudentId.set(id);
    this.messages.set([]);
    this.draft = '';
    this.error.set('');
    this.loadingConversation.set(true);
    this.api.teacherConversation(courseId, id).subscribe({
      next: messages => {
        if (this.selectedCourseId() === courseId && this.selectedStudentId() === id) this.messages.set(messages);
      },
      error: () => {
        if (this.selectedCourseId() === courseId && this.selectedStudentId() === id) {
          this.error.set('Impossible de charger cette conversation.');
          this.loadingConversation.set(false);
        }
      },
      complete: () => {
        if (this.selectedCourseId() === courseId && this.selectedStudentId() === id) this.loadingConversation.set(false);
      }
    });
  }

  send() {
    const courseId = this.selectedCourseId();
    const studentId = this.selectedStudentId();
    const body = this.draft.trim();
    if (courseId == null || studentId == null || !body || this.sending() || this.loadingConversation()) return;

    this.sending.set(true);
    this.error.set('');
    this.api.replyToStudent({ courseId, studentId, body }).subscribe({
      next: message => {
        if (this.selectedCourseId() === courseId && this.selectedStudentId() === studentId) {
          this.messages.update(messages => [...messages, message]);
          this.draft = '';
          this.api.teacherMessageHistory(courseId).subscribe({ next: history => this.history.set(history) });
          this.mode.set('history');
        }
      },
      error: () => {
        this.error.set('Le message n’a pas pu être envoyé. Réessayez.');
        this.sending.set(false);
      },
      complete: () => this.sending.set(false)
    });
  }
}
