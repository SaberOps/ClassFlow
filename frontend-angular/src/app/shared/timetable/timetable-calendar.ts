export type TimetableView = 'day' | 'week' | 'month';

export interface TimetableDay<T> {
  date: Date;
  sessions: T[];
  visibleSessions: T[];
  additionalCount: number;
  inCurrentMonth: boolean;
}

export interface DatedTimetableSession {
  startsAt: string;
}

export function localDateKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function startOfTimetableWeek(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function calendarDates(anchor: Date, view: TimetableView): Date[] {
  if (view === 'day') {
    return [new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 12)];
  }

  if (view === 'week') {
    const monday = startOfTimetableWeek(anchor);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return date;
    });
  }

  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12);
  const firstVisibleDate = startOfTimetableWeek(firstOfMonth);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(firstVisibleDate);
    date.setDate(firstVisibleDate.getDate() + index);
    return date;
  });
}

export function timetableDays<T extends DatedTimetableSession>(
  anchor: Date,
  view: TimetableView,
  sessions: readonly T[],
  visibleLimit = 2
): TimetableDay<T>[] {
  const sessionsByDate = new Map<string, T[]>();
  for (const session of sessions) {
    const key = localDateKey(new Date(session.startsAt));
    const daySessions = sessionsByDate.get(key) ?? [];
    daySessions.push(session);
    sessionsByDate.set(key, daySessions);
  }

  return calendarDates(anchor, view).map(date => {
    const daySessions = sessionsByDate.get(localDateKey(date)) ?? [];
    return {
      date,
      sessions: daySessions,
      visibleSessions: daySessions.slice(0, visibleLimit),
      additionalCount: Math.max(0, daySessions.length - visibleLimit),
      inCurrentMonth: date.getMonth() === anchor.getMonth() && date.getFullYear() === anchor.getFullYear()
    };
  });
}

export function weeksToLoad(anchor: Date, view: TimetableView): Date[] {
  const dates = view === 'month' ? calendarDates(anchor, 'month') : calendarDates(anchor, 'week');
  const starts = new Map<string, Date>();
  for (const date of dates) {
    const monday = startOfTimetableWeek(date);
    starts.set(localDateKey(monday), monday);
  }
  return [...starts.values()];
}

export function shiftTimetableDate(anchor: Date, view: TimetableView, direction: -1 | 1): Date {
  const next = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 12);
  if (view === 'day') {
    next.setDate(next.getDate() + direction);
  } else if (view === 'week') {
    next.setDate(next.getDate() + direction * 7);
  } else {
    const dayOfMonth = next.getDate();
    next.setDate(1);
    next.setMonth(next.getMonth() + direction);
    const lastDayOfMonth = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(dayOfMonth, lastDayOfMonth));
  }
  return next;
}
