import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StudentApiService } from '../../../core/services/student-api.service';
import { CourseSummary, StudentMessage, StudentMessageSummary } from '../../../shared/models/student.model';

@Component({
  selector: 'app-student-messages',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <header><p class="eyebrow">ÉCHANGES PÉDAGOGIQUES</p><h1>Mini-chat</h1><p>Échangez avec l'enseignant d'un cours auquel vous êtes inscrit.</p></header>
    <section class="chat">
      @if (mode() === 'new' || !historyCourses().length) {
        <label class="course">{{ mode() === 'new' ? 'Démarrer une discussion avec' : 'Choisir un cours' }}
          <select [ngModel]="courseId()" (ngModelChange)="selectCourse($event)">
            <option [ngValue]="null">Choisir un cours</option>
            @for (course of mode() === 'history' ? historyCourses() : newCourses(); track course.id) { <option [ngValue]="course.id">{{ course.title }} · {{ course.teacherName }}</option> }
          </select>
        </label>
      }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <nav class="message-tabs" aria-label="Navigation des messages">
        <button type="button" [class.active]="mode() === 'history'" (click)="setMode('history')">Historique <span>{{ historyCourses().length }}</span></button>
        <button type="button" [class.active]="mode() === 'new'" (click)="setMode('new')">＋ Nouvelle discussion</button>
      </nav>
      @if (mode() === 'new' && !newCourses().length) { <p class="no-history">Vous avez déjà démarré une discussion dans chacun de vos cours. Retrouvez vos échanges dans l’historique.</p> }
      @if (mode() === 'history' && historyCourses().length) {
        <div class="history-list" aria-label="Conversations récentes">
          @for (course of historyCourses(); track course.id) {
            <button type="button" [class.selected]="courseId() === course.id" (click)="selectCourse(course.id)">
              <span class="history-icon">{{ initials(course.title) }}</span><span><strong>{{ course.title }}</strong><small>{{ course.teacherName }}</small></span><span class="history-arrow">›</span>
            </button>
          }
        </div>
      }
      @if (mode() === 'history' && !historyCourses().length) { <p class="no-history">Aucun échange pour l’instant. Choisissez un cours ci-dessus pour écrire à son enseignant.</p> }
      @if (courseId()) {
        <div class="messages" aria-live="polite">
          @if (loading()) { <p class="muted">Chargement de la conversation…</p> }
          @if (!loading() && messages().length===0) { <p class="muted">Aucun message. Vous pouvez démarrer la conversation.</p> }
          @for (message of messages(); track message.id) {
            <article><strong>{{ message.senderName }}</strong><p>{{ message.body }}</p><small>{{ message.sentAt | date:'d MMM yyyy, HH:mm' }}</small></article>
          }
        </div>
        @if (mode() === 'new' && courseHasHistory(courseId())) { <p class="already-chat">Un historique existe déjà pour ce cours. Retrouvez-le dans l’onglet Historique.</p> }
        <form (ngSubmit)="send()">
          <textarea name="message" [(ngModel)]="draft" rows="3" maxlength="4000" required placeholder="Écrire un message à votre enseignant…"></textarea>
          <button type="submit" [disabled]="sending() || !draft.trim()">Envoyer</button>
        </form>
      } @else {
        <div class="empty">Sélectionnez un cours pour afficher votre conversation avec son enseignant.</div>
      }
    </section>
  `,
  styles: [`
    :host{display:block;max-width:900px;margin:auto;color:var(--cf-ink)}header{margin-bottom:22px}h1{font-size:2rem;margin:5px 0}.eyebrow{font-size:.72rem;letter-spacing:.12em;color:var(--cf-primary);font-weight:800}header p:last-child,.muted{color:var(--cf-muted)}.chat{background:var(--cf-surface);border:1px solid var(--cf-line);border-radius:var(--cf-radius-lg);padding:20px;box-shadow:var(--cf-shadow-sm)}.course{display:grid;gap:7px;font-weight:700}.course select{max-width:500px;padding:11px;border:1px solid var(--cf-line);border-radius:10px;background:white}.messages{min-height:250px;max-height:480px;overflow:auto;margin:18px 0;padding:14px;background:#f6f8fb;border-radius:12px}.messages article{max-width:85%;background:white;border:1px solid var(--cf-line);border-radius:12px;padding:12px 14px;margin:10px 0}.messages article p{margin:7px 0}.messages small{color:#8390a0}.messages strong{font-size:.88rem;color:var(--cf-primary-strong)}.chat form{display:grid;justify-items:end;gap:10px}.chat textarea{width:100%;box-sizing:border-box;resize:vertical;border:1px solid var(--cf-line);border-radius:12px;padding:12px;font:inherit}.chat button{background:var(--cf-primary);color:#fff;border:0;border-radius:10px;padding:11px 18px;font-weight:700;cursor:pointer}.chat button:disabled{opacity:.45}.empty{text-align:center;color:var(--cf-muted);padding:40px 10px}.error{color:#a3332b;background:#fff1f0;padding:10px;border-radius:9px}.message-tabs{display:flex;gap:8px;margin:0 0 18px;padding:5px;border:1px solid var(--cf-line);border-radius:12px;background:#f8faff}.message-tabs button{min-height:42px;padding:8px 14px;border:0;border-radius:9px;color:#667085;background:transparent;font-weight:700;cursor:pointer}.message-tabs button.active{color:var(--cf-primary-strong);background:#fff;box-shadow:var(--cf-shadow-sm)}.message-tabs button span{margin-left:5px;color:var(--cf-primary)}.history-list{display:grid;gap:7px;margin-bottom:15px}.history-list button{display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 12px;border:1px solid var(--cf-line);border-radius:12px;background:#fff;text-align:left;cursor:pointer}.history-list button.selected{border-color:#b2ccff;background:var(--cf-primary-soft)}.history-icon{display:grid;width:36px;height:36px;place-items:center;border-radius:12px;color:var(--cf-primary);background:var(--cf-primary-soft);font-weight:800}.history-list button>span:nth-child(2){display:grid;gap:3px;flex:1}.history-list strong{font-size:13px}.history-list small,.history-arrow,.no-history,.already-chat{color:var(--cf-muted);font-size:12px}.history-arrow{font-size:22px}.no-history,.already-chat{padding:12px 14px;border-radius:10px;background:#f8faff}.chat form textarea:focus-visible,.chat button:focus-visible,.history-list button:focus-visible{outline:3px solid var(--cf-focus);outline-offset:2px}@media(max-width:600px){.chat{padding:14px}.messages article{max-width:100%}}
  `]
})
export class MessagesComponent implements OnInit {
  private readonly api = inject(StudentApiService);
  readonly courses = signal<CourseSummary[]>([]);
  readonly messages = signal<StudentMessage[]>([]);
  readonly historyCourseIds = signal<Set<number>>(new Set());
  readonly history = signal<StudentMessageSummary[]>([]);
  readonly mode = signal<'history' | 'new'>('history');
  readonly courseId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly sending = signal(false);
  readonly error = signal('');
  draft = '';

  ngOnInit() {
    this.api.courses().subscribe({
      next: courses => {
        this.courses.set(courses);
        if (!courses.length) return;
        this.api.messageHistory().subscribe({
          next: history => {
          const active = new Set(history.map(item => item.courseId));
          this.history.set(history);
          this.historyCourseIds.set(active);
          const first = courses.find(course => active.has(course.id)) ?? courses.find(course => !active.has(course.id));
          this.mode.set(active.size ? 'history' : 'new');
          if (first) this.selectCourse(first.id);
          },
          error: () => this.error.set('Impossible de charger votre historique de messages.')
        });
      },
      error: () => this.error.set('Impossible de charger vos cours.')
    });
  }
  historyCourses() { return this.courses().filter(course => this.historyCourseIds().has(course.id)); }
  newCourses() { return this.courses().filter(course => !this.historyCourseIds().has(course.id)); }
  courseHasHistory(id: number | null) { return id != null && this.historyCourseIds().has(id); }
  initials(title: string) { return title.split(/\s+/).slice(0, 2).map(word => word[0] ?? '').join('').toLocaleUpperCase('fr'); }
  setMode(mode: 'history' | 'new') {
    this.mode.set(mode);
    const options = mode === 'history' ? this.historyCourses() : this.newCourses();
    if (!options.some(course => course.id === this.courseId())) this.selectCourse(options[0]?.id ?? null);
  }
  selectCourse(id: number | null) {
    this.courseId.set(id);
    this.messages.set([]);
    if (id == null) return;
    this.loading.set(true);
    this.api.messages(id).subscribe({
      next: list => this.messages.set(list),
      error: () => { this.error.set('Impossible de charger cette conversation.'); this.loading.set(false); },
      complete: () => this.loading.set(false)
    });
  }
  send() {
    const courseId = this.courseId();
    const body = this.draft.trim();
    if (courseId == null || !body || this.sending()) return;
    this.sending.set(true);
    this.api.sendMessage({ courseId, body }).subscribe({
      next: message => {
        this.messages.update(list => [...list, message]);
        this.historyCourseIds.update(ids => new Set(ids).add(courseId));
        this.history.update(items => [{ courseId, lastMessage: message.body, lastMessageAt: message.sentAt, messageCount: (items.find(item => item.courseId === courseId)?.messageCount ?? 0) + 1 }, ...items.filter(item => item.courseId !== courseId)]);
        this.mode.set('history'); this.draft = ''; this.error.set('');
      },
      error: () => { this.error.set('Le message n’a pas pu être envoyé.'); this.sending.set(false); },
      complete: () => this.sending.set(false)
    });
  }
}
