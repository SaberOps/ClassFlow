import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  TimetableDay,
  TimetableView,
  calendarDates,
  localDateKey,
  parseLocalDate,
  shiftTimetableDate,
  startOfTimetableWeek,
  timetableDays
} from '../../../shared/timetable/timetable-calendar';

import {
  AdminTimetableOptions,
  AdminTimetableSession,
  AdminTimetableService,
  TimetableSessionPayload
} from './admin-timetable.service';

type DayGroup = TimetableDay<AdminTimetableSession>;

const MIN_SESSION_INSTANT = Date.parse('1970-01-01T00:00:01Z');
const MAX_SESSION_INSTANT = Date.parse('2038-01-19T03:14:07Z');

interface SessionDraft {
  courseId: number | null;
  classId: number | null;
  teacherId: number | null;
  startsAt: string;
  endsAt: string;
  room: string;
}

function emptyDraft(): SessionDraft {
  return { courseId: null, classId: null, teacherId: null, startsAt: '', endsAt: '', room: '' };
}

@Component({
  selector: 'app-admin-timetable',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <main class="timetable-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">ORGANISATION ACADÉMIQUE</p>
          <h1>Emploi du temps</h1>
          <p class="intro">Planifiez les séances et coordonnez les classes, les enseignants et les salles.</p>
        </div>
        <div class="publication-note"><span class="live-dot" aria-hidden="true"></span>
          Les séances enregistrées sont publiées immédiatement
        </div>
      </header>

      @if (options(); as timetableOptions) {
        <section class="calendar-context" aria-label="Contexte du calendrier">
          <label for="filiere-context">Filière
            <select id="filiere-context" name="filiereId" [ngModel]="filiereId"
              [ngModelOptions]="{standalone:true}" (ngModelChange)="selectFiliere($event)">
              @for (filiere of timetableOptions.filieres; track filiere.id) {
                <option [ngValue]="filiere.id">{{ filiere.name }}</option>
              }
            </select>
          </label>
          <label for="calendar-date">Date de référence
            <input id="calendar-date" name="calendarDate" type="date" [(ngModel)]="selectedDate"
              [ngModelOptions]="{standalone:true}" (ngModelChange)="selectDate($event)">
          </label>
          <p>Agenda limité aux classes de la filière sélectionnée.</p>
        </section>
      }

      <div class="workspace">
        <section class="agenda panel" aria-labelledby="agenda-title">
          <div class="agenda-heading">
            <div>
              <p class="eyebrow">VUE {{ viewLabel() }}</p>
              <h2 id="agenda-title">Agenda · {{ selectedFiliereName() }}</h2>
            </div>
            <div class="agenda-toolbar-controls">
              <div class="view-switch" role="group" aria-label="Choisir la vue de l’emploi du temps">
                <button type="button" [attr.aria-pressed]="viewMode() === 'day'" (click)="setView('day')">Jour</button>
                <button type="button" [attr.aria-pressed]="viewMode() === 'week'" (click)="setView('week')">Semaine</button>
                <button type="button" [attr.aria-pressed]="viewMode() === 'month'" (click)="setView('month')">Mois</button>
              </div>
              <div class="week-controls" aria-label="Navigation dans l’agenda">
                <button type="button" class="icon-button" aria-label="Période précédente" (click)="movePeriod(-1)">←</button>
                <button type="button" class="today-button" (click)="goToday()">Aujourd’hui</button>
                <button type="button" class="icon-button" aria-label="Période suivante" (click)="movePeriod(1)">→</button>
              </div>
            </div>
          </div>
          <div class="week-range">{{ formatRange() }} <strong class="selected-date">Date choisie · {{ formatSelectedDate() }}</strong></div>

          @if (weekLoading()) {
            <p class="status loading" role="status">Chargement de l’agenda…</p>
          } @else if (weekError()) {
            <div class="status error" role="alert">
              <span>{{ weekError() }}</span>
              <button type="button" class="text-button" (click)="loadWeek()">Réessayer</button>
            </div>
          } @else if (viewMode() === 'month') {
            <div class="month-calendar">
              <div class="weekday-headings" aria-hidden="true">
                @for (weekday of weekdays; track weekday) { <span>{{ weekday }}</span> }
              </div>
              <div class="month-grid" role="group" aria-label="Emploi du temps du mois">
                @for (group of days(); track dayKey(group.date)) {
                  <section class="month-day" [class.outside-month]="!group.inCurrentMonth"
                    [class.today]="isToday(group.date)" [attr.aria-current]="isToday(group.date) ? 'date' : null">
                    <button type="button" class="month-date" [class.today-date]="isToday(group.date)"
                      [attr.aria-label]="formatDay(group.date) + (isToday(group.date) ? ', aujourd’hui' : '')"
                      (click)="openDay(group.date)">
                      <span>{{ group.date | date:'d' }}</span>
                      @if (isToday(group.date)) { <small>Aujourd’hui</small> }
                    </button>
                    <div class="month-events">
                      @for (session of group.visibleSessions; track session.id) {
                        <button type="button" class="month-event" [class.cancelled]="session.cancelled"
                          [title]="formatTime(session.startsAt) + ' · ' + session.courseTitle"
                          (click)="editSession(session)">
                          <time>{{ formatTime(session.startsAt) }}</time><span>{{ session.courseTitle }}</span>
                        </button>
                      }
                      @if (group.additionalCount > 0) {
                        <button type="button" class="more-events" (click)="openDay(group.date)">
                          +{{ group.additionalCount }} autre{{ group.additionalCount > 1 ? 's' : '' }}
                        </button>
                      }
                    </div>
                  </section>
                }
              </div>
            </div>
          } @else if (!sessions().length) {
            <div class="empty-state">
              <div class="empty-date-strip" aria-label="Jours de la période">
                @for (group of days(); track dayKey(group.date)) {
                  <span [class.today]="isToday(group.date)">{{ formatWeekday(group.date) }} {{ group.date | date:'d' }}</span>
                }
              </div>
              <span class="empty-mark" aria-hidden="true">▦</span>
              <h3>Aucune séance cette semaine</h3>
              <p>Les nouvelles séances apparaîtront ici après leur enregistrement.</p>
              <button type="button" class="text-button" (click)="openNewSession()">Créer une séance</button>
            </div>
          } @else {
            <div class="day-list">
              @for (group of days(); track dayKey(group.date)) {
                <section class="day-group" [class.today]="isToday(group.date)" [class.selected]="isSelected(group.date)"
                  [attr.aria-current]="isSelected(group.date) ? 'date' : null"
                  [attr.aria-label]="formatDay(group.date) + (isSelected(group.date) ? ' — Date sélectionnée' : '')">
                  <div class="day-marker">
                    <span>{{ formatWeekday(group.date) }}</span>
                    <strong>{{ group.date | date:'d' }}</strong>
                    <small>{{ formatMonth(group.date) }}</small>
                  </div>
                  <div class="day-sessions">
                    @for (session of group.sessions; track session.id) {
                      <article class="session-row" [class.cancelled]="session.cancelled">
                        <div class="session-time">
                          <strong>{{ formatTime(session.startsAt) }}</strong>
                          <span>{{ formatTime(session.endsAt) }}</span>
                        </div>
                        <div class="session-details">
                          <div class="course-line">
                            <h3>{{ session.courseTitle }}</h3>
                            @if (session.cancelled) { <span class="cancelled-tag">Annulée</span> }
                          </div>
                          <p>{{ session.className }} <span aria-hidden="true">·</span> {{ session.teacherName }}</p>
                          <small>{{ session.room || 'Salle à confirmer' }}</small>
                        </div>
                        <div class="session-actions">
                          <button type="button" class="edit-button" (click)="editSession(session)">Modifier</button>
                          <button type="button" class="delete-button" [disabled]="deletingId() !== null" (click)="deleteSession(session)">
                            {{ deletingId() === session.id ? 'Suppression…' : 'Supprimer' }}
                          </button>
                        </div>
                      </article>
                    }
                  </div>
                </section>
              }
            </div>
          }
        </section>

        <aside class="editor panel" aria-labelledby="editor-title">
          <div class="editor-heading">
            <div class="editor-icon" aria-hidden="true">{{ editingId() ? '✎' : '+' }}</div>
            <div>
              <p class="eyebrow">{{ editingId() ? 'MISE À JOUR' : 'NOUVELLE SÉANCE' }}</p>
              <h2 id="editor-title">{{ editingId() ? 'Modifier la séance' : 'Planifier une séance' }}</h2>
            </div>
          </div>
          <p class="editor-intro">Renseignez les informations de cours et son créneau.</p>
          <button
            type="button"
            class="save-button editor-toggle"
            aria-controls="timetable-session-form"
            [attr.aria-expanded]="sessionFormOpen()"
            [disabled]="saving() || optionsLoading() || !!optionsError()"
            (click)="toggleSessionForm()"
          >
            {{ sessionFormOpen() ? (editingId() ? 'Annuler la modification' : 'Fermer le formulaire') : 'Planifier une séance' }}
          </button>
          @if (formError()) { <p class="form-error" role="alert">{{ formError() }}</p> }
          @if (notice()) { <p class="form-success" role="status">{{ notice() }}</p> }

          @if (optionsLoading()) {
            <p class="status loading" role="status">Chargement des options…</p>
          } @else if (optionsError()) {
            <div class="status error" role="alert">
              <span>{{ optionsError() }}</span>
              <button type="button" class="text-button" (click)="loadOptions()">Réessayer</button>
            </div>
          } @else if (options()) {
            <div id="timetable-session-form">
              @if (sessionFormOpen()) {
                <form (ngSubmit)="save()" #sessionForm="ngForm">
                  <label for="class">Classe <span aria-hidden="true">*</span></label>
                  <select id="class" name="classId" required [(ngModel)]="draft.classId" (ngModelChange)="onClassChange()">
                    <option [ngValue]="null" disabled>Choisir une classe</option>
                    @for (classItem of classesForFiliere(); track classItem.id) {
                      <option [ngValue]="classItem.id">{{ classItem.name }}</option>
                    }
                  </select>

                  <label for="course">Cours <span aria-hidden="true">*</span></label>
                  <select id="course" name="courseId" required [(ngModel)]="draft.courseId" (ngModelChange)="onCourseChange()">
                    <option [ngValue]="null" disabled>Choisir un cours attribué à cette classe</option>
                    @for (course of coursesForClass(); track course.id) {
                      <option [ngValue]="course.id">{{ course.code }} · {{ course.title }}</option>
                    }
                  </select>

                  <label for="teacher">Enseignant <span aria-hidden="true">*</span></label>
                  <select id="teacher" name="teacherId" required [(ngModel)]="draft.teacherId" disabled>
                    <option [ngValue]="null" disabled>Choisir un enseignant</option>
                    @for (teacher of options()!.teachers; track teacher.id) {
                      <option [ngValue]="teacher.id">{{ teacher.firstName }} {{ teacher.lastName }}</option>
                    }
                  </select>
                  <p class="field-hint">L’enseignant responsable du cours est sélectionné automatiquement.</p>

                  <div class="time-fields">
                    <div>
                      <label for="startsAt">Début <span aria-hidden="true">*</span></label>
                      <input id="startsAt" name="startsAt" type="datetime-local" required [(ngModel)]="draft.startsAt">
                    </div>
                    <div>
                      <label for="endsAt">Fin <span aria-hidden="true">*</span></label>
                      <input id="endsAt" name="endsAt" type="datetime-local" required [(ngModel)]="draft.endsAt">
                    </div>
                  </div>

                  <label for="room">Salle</label>
                  <input id="room" name="room" type="text" maxlength="80" placeholder="Ex. Bâtiment A · Salle 204" [(ngModel)]="draft.room">

                  <div class="form-actions">
                    @if (editingId()) {
                      <button type="button" class="secondary-button" [disabled]="saving()" (click)="startNewSession()">Annuler</button>
                    }
                    <button type="submit" class="save-button" [disabled]="saving() || sessionForm.invalid">
                      {{ saving() ? 'Enregistrement…' : (editingId() ? 'Enregistrer les modifications' : 'Créer la séance') }}
                    </button>
                  </div>
                </form>
              }
            </div>
          }
        </aside>
      </div>
    </main>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:#f7f8fc;color:#292a4d;font-family:inherit}
    *{box-sizing:border-box}
    .timetable-page{width:min(1440px,100%);margin:0 auto;padding:34px clamp(18px,4vw,58px) 56px}
    .page-header{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:26px}
    .eyebrow{margin:0 0 7px;color:#7771b4;font-size:.7rem;font-weight:850;letter-spacing:.14em}
    h1{margin:0;color:#292a4d;font-size:clamp(1.75rem,3vw,2.25rem);letter-spacing:-.045em}
    .intro{margin:8px 0 0;color:#77758d;font-size:.88rem}
    .publication-note{display:flex;align-items:center;gap:9px;max-width:310px;padding:11px 14px;border:1px solid #e6e5f1;border-radius:10px;background:#fff;color:#5d5a77;font-size:.75rem;line-height:1.45}
    .calendar-context{display:flex;gap:12px;margin:0 0 16px;padding:12px;border:1px solid #e6e4f0;border-radius:12px;background:#fff}
    .calendar-context label{display:grid;gap:5px;margin:0;color:#55516e;font-size:.73rem;font-weight:750}
    .calendar-context p{margin:auto 0 0;color:#77758d;font-size:.72rem}
    .live-dot{width:8px;height:8px;flex:none;border-radius:50%;background:#56a881;box-shadow:0 0 0 4px #eaf5ef}
    .workspace{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(310px,.8fr);align-items:start;gap:20px}
    .panel{border:1px solid #e8e7f2;border-radius:15px;background:#fff;box-shadow:0 6px 24px rgb(48 43 112 / 3%)}
    .agenda{overflow:hidden}
    .agenda-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 22px 10px}
    .agenda-heading h2,.editor-heading h2{margin:0;font-size:1.04rem;letter-spacing:-.02em}
    .week-controls{display:flex;align-items:center;gap:7px}
    .icon-button,.today-button{height:34px;border:1px solid #e5e3ef;border-radius:8px;background:#fff;color:#57528f;cursor:pointer}
    .icon-button{width:34px;font-size:1.05rem}
    .today-button{padding:0 11px;font-size:.76rem;font-weight:750}
    button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #b9b4ec;outline-offset:2px}
    button:disabled{opacity:.55;cursor:not-allowed}
    .week-range{padding:0 22px 16px;color:#77758d;font-size:.76rem}.selected-date{margin-left:8px;color:#504a91}
    .day-list{padding:2px 22px 12px}
    .day-group{position:relative;display:grid;grid-template-columns:58px minmax(0,1fr);gap:14px;padding:14px 0;border-top:1px solid #efedf5}
    .day-group::before{position:absolute;top:14px;bottom:14px;left:25px;width:2px;border-radius:2px;background:#e8e5f7;content:""}
    .day-marker{position:relative;z-index:1;display:grid;align-content:start;justify-items:center;gap:2px;width:51px;height:66px;padding:6px 3px;border:1px solid #e7e4f5;border-radius:11px;background:#f2f1fc;color:#6b65aa;box-shadow:0 0 0 4px #fff}
    .day-group.today .day-marker{border-color:#d5d0f0;background:#eae8fa;color:#504a91}
    .day-group.selected .day-marker{border-color:#554da0;background:#554da0;color:#fff}
    .day-group.selected .day-marker small{color:#efedfc}
    .day-group.selected::before{background:#8179cd}
    .day-marker span{font-size:.75rem;font-weight:850;letter-spacing:.05em;text-transform:uppercase}
    .day-marker strong{font-size:1.2rem;line-height:1.15}
    .day-marker small{color:#7771a9;font-size:.75rem}
    .day-sessions{min-width:0}
    .session-row{display:grid;grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:12px;padding:0 0 13px;margin:0 0 13px;border-bottom:1px solid #f1eff6}
    .session-row:last-child{padding-bottom:0;margin-bottom:0;border-bottom:0}
    .session-time{display:grid;gap:3px;padding-left:9px;border-left:2px solid #dcd8f3;color:#4f4b77;font-variant-numeric:tabular-nums}
    .session-time strong{font-size:.8rem}
    .session-time span{color:#77758d;font-size:.75rem}
    .session-details{min-width:0}
    .course-line{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
    .course-line h3{overflow:hidden;margin:0;color:#32324f;font-size:.82rem;font-weight:780;text-overflow:ellipsis}
    .session-details p{margin:5px 0 2px;color:#6d6a80;font-size:.75rem}
    .session-details small{color:#77758d;font-size:.75rem}
    .cancelled-tag{padding:3px 6px;border-radius:5px;background:#fff0ef;color:#a3413d;font-size:.75rem;font-weight:750}
    .session-row.cancelled .session-details,.session-row.cancelled .session-time{opacity:.62}
    .session-actions{display:flex;gap:5px}
    .edit-button,.delete-button{padding:7px 9px;border:0;border-radius:7px;background:#f3f2fb;color:#5d5795;font-size:.75rem;font-weight:750;cursor:pointer}
    .edit-button:hover{background:#e8e6f8}
    .delete-button{background:#fff4f3;color:#a44945}
    .delete-button:hover{background:#ffe9e7}
    .empty-state{display:grid;justify-items:center;padding:56px 20px 62px;text-align:center}
    .empty-mark{display:grid;width:44px;height:44px;place-items:center;border-radius:13px;background:#f1f0fc;color:#7771b4;font-size:1.4rem}
    .empty-state h3{margin:13px 0 5px;color:#393953;font-size:.94rem}
    .empty-state p{max-width:270px;margin:0;color:#858298;font-size:.76rem;line-height:1.55}
    .text-button{padding:4px 0;border:0;background:transparent;color:#5f58a0;font-size:.75rem;font-weight:750;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
    .empty-state .text-button{margin-top:12px}
    .editor{padding:20px}
    .editor-heading{display:flex;align-items:center;gap:11px}
    .editor-heading .eyebrow{margin-bottom:4px}
    .editor-heading h2{font-size:.98rem}
    .editor-icon{display:grid;width:38px;height:38px;flex:none;place-items:center;border-radius:11px;background:#efedfc;color:#615ba5;font-size:1.25rem;font-weight:700}
    .editor-intro{margin:13px 0 18px;color:#77758d;font-size:.78rem;line-height:1.5}
    .editor-toggle{width:100%;margin-bottom:12px}
    form{display:grid}
    label{margin:12px 0 6px;color:#4e4b66;font-size:.78rem;font-weight:750}
    label span{color:#8b63ac}
    select,input{width:100%;min-width:0;height:41px;padding:0 10px;border:1px solid #e4e3ed;border-radius:8px;background:#fff;color:#393850;font:inherit;font-size:.8rem}
    select:focus,input:focus{border-color:#a9a3df}
    input::placeholder{color:#aaa7b7}
    .field-hint{margin:6px 0 0;color:#77758d;font-size:.75rem;line-height:1.45}
    .time-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:11px}.time-fields>div{min-width:0}
    .time-fields input{padding:0 7px;font-size:.78rem}
    .form-error,.form-success{margin:14px 0 0;padding:10px 11px;border-radius:8px;font-size:.77rem;line-height:1.45}
    .form-error,.status.error{background:#fff0ef;color:#993f3a}
    .form-success{background:#eff8f2;color:#34764e}
    .form-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
    .save-button,.secondary-button{min-height:40px;padding:0 13px;border:1px solid transparent;border-radius:8px;font-size:.77rem;font-weight:750;cursor:pointer}
    .save-button{background:#554da0;color:#fff}
    .save-button:hover:not(:disabled){background:#443c89}
    .secondary-button{border-color:#e4e2ed;background:#fff;color:#5d5976}
    .status{margin:13px 18px;padding:12px;border-radius:9px;font-size:.78rem;line-height:1.5}
    .status.loading{background:#f6f5fb;color:#716d88}
    .status.error{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .editor .status{margin:10px 0}
    @media(max-width:980px){.workspace{grid-template-columns:minmax(0,1.25fr) minmax(290px,.85fr);gap:14px}.day-list{padding-right:16px;padding-left:16px}.agenda-heading{padding-right:16px;padding-left:16px}.week-range{padding-left:16px}.day-group{grid-template-columns:48px minmax(0,1fr);gap:10px}.day-group::before{left:22px}.day-marker{width:45px}.session-row{grid-template-columns:62px minmax(0,1fr);gap:9px}.session-actions{grid-column:2;justify-self:start;margin-top:-3px}}
    @media(max-width:760px){.timetable-page{padding-top:24px}.page-header{align-items:flex-start;flex-direction:column;gap:14px}.publication-note{max-width:none}.calendar-context{align-items:stretch;flex-direction:column;gap:8px}.calendar-context label{min-width:0}.calendar-context p{margin:0}.workspace{grid-template-columns:1fr}.editor{grid-row:1}.agenda{grid-row:2}}
  `]
})
export class AdminTimetableComponent implements OnInit, OnDestroy {
  private readonly api = inject(AdminTimetableService);
  private activeRequest?: Subscription;
  readonly options = signal<AdminTimetableOptions | null>(null);
  readonly sessions = signal<AdminTimetableSession[]>([]);
  readonly optionsLoading = signal(true);
  readonly weekLoading = signal(true);
  readonly optionsError = signal('');
  readonly weekError = signal('');
  readonly formError = signal('');
  readonly notice = signal('');
  readonly saving = signal(false);
  readonly sessionFormOpen = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly viewMode = signal<TimetableView>('week');
  readonly anchorDate = signal(AdminTimetableComponent.today());
  readonly weekdays = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  readonly weekStart = signal(startOfTimetableWeek(new Date()));
  filiereId: number | null = null;
  selectedDate = AdminTimetableComponent.localDateKey(new Date());
  readonly weekEnd = computed(() => {
    const end = new Date(this.weekStart());
    end.setDate(end.getDate() + 6);
    return end;
  });
  readonly days = computed<DayGroup[]>(() => timetableDays(
    this.anchorDate(), this.viewMode(), this.sessions()
  ));
  readonly viewLabel = computed(() => ({ day: 'JOUR', week: 'SEMAINE', month: 'MOIS' }[this.viewMode()]));
  draft = emptyDraft();

  ngOnInit(): void {
    this.loadOptions();
  }

  ngOnDestroy(): void { this.activeRequest?.unsubscribe(); }

  loadOptions(): void {
    this.optionsLoading.set(true);
    this.optionsError.set('');
    this.api.options().subscribe({
      next: value => {
        this.options.set(value);
        if (this.filiereId === null) this.filiereId = value.filieres[0]?.id ?? null;
        this.loadWeek();
      },
      error: error => {
        this.optionsError.set(this.errorMessage(error, 'Impossible de charger les cours, classes et enseignants.'));
        this.optionsLoading.set(false);
      },
      complete: () => this.optionsLoading.set(false)
    });
  }

  loadWeek(): void {
    this.activeRequest?.unsubscribe();
    if (this.filiereId === null) {
      this.sessions.set([]);
      this.weekLoading.set(false);
      return;
    }
    this.weekLoading.set(true);
    this.weekError.set('');
    const dates = calendarDates(this.anchorDate(), this.viewMode());
    const from = localDateKey(dates[0]);
    const to = localDateKey(dates[dates.length - 1]);
    this.activeRequest = this.api.range(from, to, this.filiereId).subscribe({
      next: response => {
        this.sessions.set(response.sessions.sort(
          (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
        ));
        this.weekLoading.set(false);
      },
      error: error => {
        this.weekError.set(this.errorMessage(error, 'Impossible de charger l’emploi du temps.'));
        this.weekLoading.set(false);
      },
      complete: () => this.weekLoading.set(false)
    });
  }

  setView(view: TimetableView): void {
    if (this.viewMode() === view) return;
    this.viewMode.set(view);
    this.loadWeek();
  }

  movePeriod(direction: -1 | 1): void {
    const next = shiftTimetableDate(this.anchorDate(), this.viewMode(), direction);
    this.anchorDate.set(next);
    this.weekStart.set(startOfTimetableWeek(next));
    this.selectedDate = localDateKey(next);
    this.loadWeek();
  }

  goToday(): void {
    const today = AdminTimetableComponent.today();
    this.anchorDate.set(today);
    this.weekStart.set(startOfTimetableWeek(today));
    this.selectedDate = localDateKey(today);
    this.loadWeek();
  }

  openDay(date: Date): void {
    this.anchorDate.set(date);
    this.weekStart.set(startOfTimetableWeek(date));
    this.selectedDate = localDateKey(date);
    this.viewMode.set('day');
    this.loadWeek();
  }

  selectFiliere(value: number | null): void {
    this.filiereId = value === null ? null : Number(value);
    this.draft.classId = null;
    this.draft.courseId = null;
    this.draft.teacherId = null;
    this.startNewSession();
    this.loadWeek();
  }

  selectDate(value: string): void {
    if (!value) return;
    this.selectedDate = value;
    const date = parseLocalDate(value);
    this.anchorDate.set(date);
    this.weekStart.set(startOfTimetableWeek(date));
    this.loadWeek();
  }

  selectedFiliereName(): string {
    return this.options()?.filieres.find(item => item.id === this.filiereId)?.name ?? 'Choisir une filière';
  }

  classesForFiliere() {
    return this.options()?.classes.filter(item => item.filiereId === this.filiereId) ?? [];
  }

  coursesForClass() {
    if (this.draft.classId === null) return [];
    return this.options()?.courses.filter(course => course.classIds.includes(this.draft.classId!)) ?? [];
  }

  onClassChange(): void {
    if (!this.coursesForClass().some(course => course.id === this.draft.courseId)) {
      this.draft.courseId = null;
      this.draft.teacherId = null;
    }
  }

  onCourseChange(): void {
    const selected = this.options()?.courses.find(course => course.id === this.draft.courseId);
    this.draft.teacherId = selected?.teacherId ?? null;
  }

  toggleSessionForm(): void {
    if (this.sessionFormOpen()) {
      this.startNewSession();
      return;
    }
    this.openNewSession();
  }

  openNewSession(): void {
    this.startNewSession();
    this.sessionFormOpen.set(true);
  }

  startNewSession(): void {
    this.editingId.set(null);
    this.sessionFormOpen.set(false);
    this.draft = emptyDraft();
    this.formError.set('');
    this.notice.set('');
  }

  editSession(session: AdminTimetableSession): void {
    this.editingId.set(session.id);
    this.formError.set('');
    this.notice.set('');
    this.draft = {
      courseId: session.courseId,
      classId: session.classId,
      teacherId: session.teacherId,
      startsAt: this.toLocalInput(session.startsAt),
      endsAt: this.toLocalInput(session.endsAt),
      room: session.room ?? ''
    };
    if (this.filiereId !== this.options()?.classes.find(item => item.id === session.classId)?.filiereId) {
      this.selectFiliere(this.options()?.classes.find(item => item.id === session.classId)?.filiereId ?? null);
      this.draft = {
        courseId: session.courseId,
        classId: session.classId,
        teacherId: session.teacherId,
        startsAt: this.toLocalInput(session.startsAt),
        endsAt: this.toLocalInput(session.endsAt),
        room: session.room ?? ''
      };
      this.editingId.set(session.id);
    }
    this.sessionFormOpen.set(true);
  }

  save(): void {
    if (this.saving()) return;
    this.formError.set('');
    this.notice.set('');
    if (this.draft.courseId === null || this.draft.classId === null || this.draft.teacherId === null
      || !this.draft.startsAt || !this.draft.endsAt) {
      this.formError.set('Complétez tous les champs obligatoires.');
      return;
    }
    const startsAt = new Date(this.draft.startsAt);
    const endsAt = new Date(this.draft.endsAt);
    if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
      this.formError.set('L’heure de fin doit être postérieure à l’heure de début.');
      return;
    }
    if (startsAt.getTime() < MIN_SESSION_INSTANT || startsAt.getTime() > MAX_SESSION_INSTANT
      || endsAt.getTime() < MIN_SESSION_INSTANT || endsAt.getTime() > MAX_SESSION_INSTANT) {
      this.formError.set('Les dates de séance doivent être comprises entre 1970 et 2038.');
      return;
    }
    const payload: TimetableSessionPayload = {
      courseId: this.draft.courseId,
      classId: this.draft.classId,
      teacherId: this.draft.teacherId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      room: this.draft.room.trim()
    };
    const id = this.editingId();
    this.saving.set(true);
    const request = id === null ? this.api.create(payload) : this.api.update(id, payload);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.startNewSession();
        this.notice.set(id === null ? 'Séance créée et publiée.' : 'Modifications enregistrées.');
        this.loadWeek();
      },
      error: error => {
        this.formError.set(this.errorMessage(error, 'Impossible d’enregistrer la séance.'));
        this.saving.set(false);
      }
    });
  }

  deleteSession(session: AdminTimetableSession): void {
    if (this.deletingId() !== null) return;
    const confirmed = window.confirm(`Supprimer la séance « ${session.courseTitle} » du ${this.formatDay(new Date(session.startsAt))} ?`);
    if (!confirmed) return;
    this.formError.set('');
    this.notice.set('');
    this.deletingId.set(session.id);
    this.api.delete(session.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        if (this.editingId() === session.id) this.startNewSession();
        this.notice.set('Séance supprimée.');
        this.loadWeek();
      },
      error: error => {
        this.deletingId.set(null);
        this.weekError.set(this.errorMessage(error, 'Impossible de supprimer la séance.'));
      }
    });
  }

  dayKey(date: Date): string {
    return AdminTimetableComponent.localDateKey(date);
  }

  isToday(date: Date): boolean {
    return this.dayKey(date) === localDateKey(new Date());
  }

  parseSelectedDate(): Date { return parseLocalDate(this.selectedDate); }

  isSelected(date: Date): boolean {
    return this.dayKey(date) === this.selectedDate;
  }

  formatSelectedDate(): string {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(this.parseSelectedDate());
  }

  formatDay(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  }

  formatRange(): string {
    if (this.viewMode() === 'day') return this.formatSelectedDate();
    if (this.viewMode() === 'month') {
      return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(this.anchorDate());
    }
    const format = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
    const year = new Intl.DateTimeFormat('fr-FR', { year: 'numeric' });
    return `${format.format(this.weekStart())} — ${format.format(this.weekEnd())} ${year.format(this.weekEnd())}`;
  }

  formatWeekday(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date).replace('.', '');
  }

  formatMonth(date: Date): string {
    return new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(date).replace('.', '');
  }

  formatTime(value: string): string {
    return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
  }

  private toLocalInput(value: string): string {
    const date = new Date(value);
    const pad = (number: number) => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  private errorMessage(error: unknown, fallback: string): string {
    const response = error as { status?: number; error?: { detail?: unknown; message?: unknown; title?: unknown } };
    const detail = response?.error?.detail ?? response?.error?.message ?? response?.error?.title;
    let message = typeof detail === 'string' && detail.trim() ? detail
      : response?.status === 409 ? 'Conflit de planning : ce créneau chevauche une autre séance. Vérifiez la classe, l’enseignant et la salle.'
      : response?.status === 400 ? 'Les informations de la séance sont invalides. Vérifiez les champs puis réessayez.'
      : response?.status === 0 ? 'Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.'
      : fallback;
    if (response?.status && response.status >= 500) message += ` (Erreur serveur HTTP ${response.status}).`;
    return message;
  }

  private static today(): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  }

  private static localDateKey(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}
