import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TeacherApiService, TeacherSession } from '../../../core/services/teacher-api.service';
import {
  TimetableView,
  calendarDates,
  localDateKey,
  shiftTimetableDate,
  startOfTimetableWeek,
  timetableDays
} from '../../../shared/timetable/timetable-calendar';

@Component({
  selector: 'app-teacher-timetable',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <main class="timetable-page">
      <header class="page-heading">
        <div><p class="eyebrow">ORGANISATION</p><h1>Emploi du temps</h1>
          <p>Toutes vos séances, pour l’ensemble de vos classes.</p></div>
        <div class="export-actions"><button type="button" (click)="printSchedule()">Exporter en PDF</button><button type="button" (click)="exportIcal()">Ajouter au calendrier</button></div>
      </header>

      <section class="calendar-panel" aria-label="Calendrier des séances enseignées">
        <div class="calendar-toolbar">
          <div class="view-switch" role="group" aria-label="Choisir la vue de l’emploi du temps">
            <button type="button" [attr.aria-pressed]="view() === 'day'" (click)="setView('day')">Jour</button>
            <button type="button" [attr.aria-pressed]="view() === 'week'" (click)="setView('week')">Semaine</button>
            <button type="button" [attr.aria-pressed]="view() === 'month'" (click)="setView('month')">Mois</button>
          </div>
          <div class="period-controls" aria-label="Navigation dans le calendrier">
            <button class="icon-button" type="button" aria-label="Période précédente" (click)="shift(-1)">‹</button>
            <h2>{{ periodLabel() }}</h2>
            <button class="icon-button" type="button" aria-label="Période suivante" (click)="shift(1)">›</button>
            <button class="today-button" type="button" (click)="goToday()">Aujourd’hui</button>
          </div>
        </div>

        @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }
        @if (loading()) { <p class="loading" role="status">Chargement de votre emploi du temps…</p> }
        @else if (view() === 'month') {
          <div class="month-calendar">
            <div class="weekday-headings" aria-hidden="true">
              @for (weekday of weekdays; track weekday) { <span>{{ weekday }}</span> }
            </div>
            <div class="month-grid" role="group" aria-label="Emploi du temps du mois">
              @for (day of days(); track dayKey(day.date)) {
                <section class="month-day" [class.outside-month]="!day.inCurrentMonth"
                  [class.today]="isToday(day.date)" [attr.aria-current]="isToday(day.date) ? 'date' : null">
                  <button type="button" class="month-date" [class.today-date]="isToday(day.date)"
                    [attr.aria-label]="formatDay(day.date) + (isToday(day.date) ? ', aujourd’hui' : '')"
                    (click)="openDay(day.date)">
                    <span>{{ day.date | date:'d' }}</span>
                    @if (isToday(day.date)) { <small>Aujourd’hui</small> }
                  </button>
                  <div class="month-events">
                    @for (session of day.visibleSessions; track session.id) {
                      <div class="month-event" [class.cancelled]="session.cancelled"
                        [title]="formatTime(session.startsAt) + ' · ' + session.courseTitle + ' · ' + (session.className || 'Classe')">
                        <time>{{ session.startsAt | date:'HH:mm' }}</time><span>{{ session.courseTitle }}</span>
                      </div>
                    }
                    @if (day.additionalCount > 0) {
                      <button type="button" class="more-events" (click)="openDay(day.date)">
                        +{{ day.additionalCount }} autre{{ day.additionalCount > 1 ? 's' : '' }}
                      </button>
                    }
                  </div>
                </section>
              }
            </div>
          </div>
        } @else {
          <div class="agenda-list">
            @for (day of days(); track dayKey(day.date)) {
              <section class="agenda-day" [class.today]="isToday(day.date)"
                [attr.aria-current]="isToday(day.date) ? 'date' : null">
                <header class="day-heading">
                  <div class="day-date"><span>{{ weekdayName(day.date) }}</span><strong>{{ day.date | date:'d' }}</strong>
                    <small>{{ monthName(day.date) }}</small></div>
                  @if (isToday(day.date)) { <span class="today-label">Aujourd’hui</span> }
                </header>
                <div class="day-sessions">
                  @for (session of day.sessions; track session.id) {
                    <article class="session-card" [class.cancelled]="session.cancelled">
                      <div class="session-time"><strong>{{ session.startsAt | date:'HH:mm' }}</strong>
                        <span>{{ session.endsAt | date:'HH:mm' }}</span></div>
                      <div class="session-info">
                        <h3>{{ session.courseTitle }}</h3>
                        <p>{{ session.className || 'Classe non précisée' }} · {{ session.room || 'Salle à confirmer' }}</p>
                        <small>{{ session.cancelled ? 'Séance annulée' : (session.lastMinuteChange ? 'Changement récent' : 'Séance planifiée') }}</small>
                        @if (session.changeNote) { <p class="change-note">{{ session.changeNote }}</p> }
                      </div>
                      <a [routerLink]="['/teacher/attendance']"
                        [queryParams]="{session: session.id, start: weekStartIso(session.startsAt)}">Présences <span aria-hidden="true">↗</span></a>
                    </article>
                  } @empty {
                    <p class="empty-day">Aucun cours prévu.</p>
                  }
                </div>
              </section>
            }
          </div>
        }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block;color:#292a4d}*{box-sizing:border-box}.timetable-page{display:grid;gap:18px;max-width:1120px;margin:0 auto}.page-heading h1{margin:0;font-size:2rem;letter-spacing:-.05em}.page-heading p:last-child{margin:7px 0 0;color:#77758d;font-size:.88rem}.eyebrow{margin:0 0 7px;color:#7771b4;font-size:.67rem;font-weight:850;letter-spacing:.13em}.calendar-panel{overflow:hidden;border:1px solid #e8e7f2;border-radius:17px;background:#fff;box-shadow:0 5px 18px rgb(48 43 112 / 3%)}.calendar-toolbar{display:grid;gap:14px;padding:16px 18px;border-bottom:1px solid #efedf5;background:#fbfaff}.view-switch{display:inline-flex;width:max-content;padding:3px;border:1px solid #e6e4f0;border-radius:10px;background:#f1f0f8}.view-switch button{min-width:78px;min-height:40px;padding:0 13px;border:0;border-radius:7px;background:transparent;color:#66627d;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer}.view-switch button[aria-pressed="true"]{background:#fff;color:#4e488e;box-shadow:0 1px 4px rgb(42 38 91 / 12%)}button:focus-visible,a:focus-visible{outline:3px solid #a9a3df;outline-offset:2px}.period-controls{display:flex;align-items:center;gap:9px;min-width:0}.period-controls h2{flex:1;margin:0;text-align:center;color:#393953;font-size:.96rem;font-weight:800}.icon-button,.today-button{min-width:42px;min-height:42px;border:1px solid #e5e3ef;border-radius:9px;background:#fff;color:#56518f;font:inherit;cursor:pointer}.icon-button{font-size:1.45rem;line-height:1}.today-button{padding:0 12px;font-size:.76rem;font-weight:750}.icon-button:hover,.today-button:hover{background:#f4f3fc}.loading,.alert{margin:0;padding:14px 18px;font-size:.82rem}.loading{color:#77758d}.alert{color:#9b3836;background:#fff0ef}.agenda-list{padding:0 18px}.agenda-day{display:grid;grid-template-columns:130px minmax(0,1fr);gap:15px;padding:16px 0;border-bottom:1px solid #efedf5}.agenda-day:last-child{border-bottom:0}.day-heading{display:flex;justify-content:space-between;gap:8px}.day-date{display:grid;justify-items:start;gap:1px;min-width:72px;padding:8px 10px;border-radius:11px;color:#66609f}.day-date span,.day-date small{text-transform:capitalize;font-size:.68rem}.day-date span{font-weight:750}.day-date strong{font-size:1.4rem;line-height:1.2}.day-date small{color:#8581aa}.agenda-day.today .day-date{background:#efedfc;color:#4f488e;box-shadow:inset 0 0 0 1px #dedbf6}.today-label{align-self:center;padding:5px 7px;border-radius:99px;background:#e9e6fc;color:#514a95;font-size:.66rem;font-weight:800;white-space:nowrap}.day-sessions{display:grid;gap:8px}.session-card{display:grid;grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:13px;min-width:0;padding:12px 14px;border:1px solid #eeedf4;border-radius:11px;background:#fff}.session-card.cancelled{opacity:.64}.session-time{display:grid;gap:3px;color:#4f498f;font-size:.8rem;font-weight:800}.session-time span{color:#858298;font-size:.72rem;font-weight:500}.session-info{min-width:0}.session-info h3{overflow:hidden;margin:0;color:#353450;font-size:.86rem;text-overflow:ellipsis;white-space:nowrap}.session-info p{margin:4px 0;color:#77758d;font-size:.73rem}.session-info small{color:#7771b4;font-size:.68rem;font-weight:750}.session-info p.change-note{color:#8a6b3b}.session-card>a{padding:8px 10px;border-radius:8px;background:#f3f2fb;color:#58528f;font-size:.72rem;font-weight:750;text-decoration:none;white-space:nowrap}.session-card>a:hover{background:#e8e6f8}.empty-day{margin:0;padding:12px 0;color:#9996a8;font-size:.78rem}.month-calendar{padding:12px}.weekday-headings,.month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.weekday-headings{margin-bottom:5px}.weekday-headings span{padding:7px 4px;text-align:center;text-transform:capitalize;color:#77758d;font-size:.68rem;font-weight:800}.month-day{min-width:0;min-height:94px;padding:5px;border:1px solid #eeedf4;border-right:0;border-bottom:0;background:#fff}.month-day:nth-child(7n){border-right:1px solid #eeedf4}.month-day:nth-last-child(-n+7){border-bottom:1px solid #eeedf4}.month-day.outside-month{background:#faf9fc}.month-day.today{background:#f7f6ff;box-shadow:inset 0 0 0 1px #c9c4ef}.month-date{display:flex;align-items:center;gap:5px;width:100%;min-height:44px;padding:2px 5px;border:0;border-radius:7px;background:transparent;color:#4e4a64;font:inherit;font-size:.74rem;font-weight:750;cursor:pointer}.outside-month .month-date{color:#a09daf}.month-date.today-date{background:#5a539e;color:#fff}.month-date small{font-size:.58rem}.month-events{display:grid;gap:3px;margin-top:3px}.month-event{display:flex;gap:4px;min-width:0;padding:3px 4px;border-radius:5px;background:#efedfc;color:#4e488e;font-size:.62rem}.month-event.cancelled{background:#f3f1f1;color:#7f7985;text-decoration:line-through}.month-event time{flex:none;font-weight:800}.month-event span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.more-events{justify-self:start;padding:2px 4px;border:0;background:transparent;color:#5d569b;font:inherit;font-size:.62rem;font-weight:800;cursor:pointer}@media(min-width:760px){.calendar-toolbar{grid-template-columns:1fr auto;align-items:center}.period-controls{min-width:390px}}@media(max-width:760px){.agenda-day{grid-template-columns:1fr;gap:8px;padding:12px 0}.day-heading{align-items:center}.day-date{grid-template-columns:auto auto auto;align-items:baseline;gap:6px;padding:4px 7px}.day-date strong{font-size:1rem}.session-card{grid-template-columns:58px minmax(0,1fr);gap:9px;padding:10px}.session-card>a{grid-column:2;justify-self:start}.month-calendar{padding:6px}.weekday-headings span{font-size:.61rem}.month-day{min-height:76px;padding:3px}.month-date{min-height:44px;width:100%;padding:2px 4px;font-size:.69rem}.month-date small{display:none}.month-event{display:block;padding:2px 3px;font-size:.56rem}.month-event time{display:none}.more-events{font-size:.56rem}}@media(max-width:600px){.timetable-page{gap:14px}.page-heading h1{font-size:1.75rem}.calendar-toolbar{padding:12px;gap:10px}.view-switch{width:100%}.view-switch button{flex:1;min-width:0}.period-controls{gap:5px}.period-controls h2{font-size:.8rem}.icon-button,.today-button{min-width:40px;min-height:40px}.today-button{padding:0 8px;font-size:.68rem}.agenda-list{padding:0 12px}}
  `]
})
export class TeacherTimetableComponent implements OnInit, OnDestroy {
  private readonly api = inject(TeacherApiService);
  private activeRequest?: Subscription;
  readonly sessions = signal<TeacherSession[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly view = signal<TimetableView>('week');
  readonly anchorDate = signal(TeacherTimetableComponent.today());
  readonly weekdays = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];
  readonly days = computed(() => timetableDays(this.anchorDate(), this.view(), this.sessions()));
  readonly periodLabel = computed(() => {
    const anchor = this.anchorDate();
    if (this.view() === 'day') return this.formatDate(anchor, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (this.view() === 'month') return this.formatDate(anchor, { month: 'long', year: 'numeric' });
    const start = startOfTimetableWeek(anchor);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${this.formatDate(start, { day: 'numeric', month: 'short' })} – ${this.formatDate(end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  });

  ngOnInit(): void { this.load(); }
  ngOnDestroy(): void { this.activeRequest?.unsubscribe(); }

  setView(view: TimetableView): void {
    if (this.view() === view) return;
    this.view.set(view);
    this.load();
  }

  shift(direction: -1 | 1): void {
    this.anchorDate.set(shiftTimetableDate(this.anchorDate(), this.view(), direction));
    this.load();
  }

  goToday(): void {
    this.anchorDate.set(TeacherTimetableComponent.today());
    this.load();
  }

  openDay(date: Date): void {
    this.anchorDate.set(date);
    this.view.set('day');
    this.load();
  }

  printSchedule(): void { window.print(); }
  exportIcal(): void {
    const dates=calendarDates(this.anchorDate(),this.view());
    this.api.exportTimetable(localDateKey(dates[0]),localDateKey(dates[dates.length-1])).subscribe({
      next: blob => { const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='classflow-timetable.ics';link.click();URL.revokeObjectURL(url); },
      error: () => this.error.set('Impossible de créer le fichier calendrier.')
    });
  }

  dayKey(date: Date): string { return localDateKey(date); }
  isToday(date: Date): boolean { return this.dayKey(date) === localDateKey(new Date()); }
  formatDay(date: Date): string { return this.formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  weekdayName(date: Date): string { return this.formatDate(date, { weekday: 'long' }); }
  monthName(date: Date): string { return this.formatDate(date, { month: 'long' }); }
  weekStartIso(value: string): string { return localDateKey(startOfTimetableWeek(new Date(value))); }
  formatTime(value: string): string {
    return this.formatDate(new Date(value), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  }

  private load(): void {
    this.activeRequest?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    const dates = calendarDates(this.anchorDate(), this.view());
    const from = localDateKey(dates[0]);
    const to = localDateKey(dates[dates.length - 1]);
    this.activeRequest = this.api.timetableRange(from, to).subscribe({
      next: response => {
        this.sessions.set(response.sessions.sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger votre emploi du temps. Réessayez dans quelques instants.');
        this.loading.set(false);
      }
    });
  }

  private formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat('fr-FR', options).format(date);
  }

  private static today(): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  }
}
