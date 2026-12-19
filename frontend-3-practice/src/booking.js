export const MONTHS_NOMINATIVE = [
  "январь", "февраль", "март", "апрель", "май", "июнь",
  "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"
];

export const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

export const DAYS_OF_WEEK = [
  "воскресенье", "понедельник", "вторник", "среда",
  "четверг", "пятница", "суббота"
];

export const WEEKDAYS_SHORT = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

export const DEFAULT_SLOTS = [
  { time: "09:00", busy: false, period: "morning" },
  { time: "10:00", busy: true, period: "morning" },
  { time: "11:00", busy: false, period: "morning" },
  { time: "12:00", busy: false, period: "day" },
  { time: "13:30", busy: false, period: "day" },
  { time: "15:00", busy: false, period: "day" },
  { time: "16:00", busy: true, period: "day" },
  { time: "17:30", busy: false, period: "evening" },
  { time: "18:30", busy: false, period: "evening" },
  { time: "19:30", busy: true, period: "evening" }
];

export const PERIODS = [
  { id: "morning", title: "УТРО", range: "09:00 — 12:00" },
  { id: "day", title: "ДЕНЬ", range: "12:00 — 17:00" },
  { id: "evening", title: "ВЕЧЕР", range: "17:00 — 21:00" }
];



export function compareDates(date1, date2) {
  const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return Math.sign(first.getTime() - second.getTime());
}

export function isDateSelectable(day, month, year, today) {
  return compareDates(new Date(year, month, day), today) >= 0;
}

export function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < mondayOffset; i += 1) {
    const date = new Date(year, month, 1 - mondayOffset + i);
    cells.push({
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      outside: true
    });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    cells.push({ day, month, year, outside: false });
  }

  while (cells.length % 7 !== 0 || cells.length < 35) {
    const last = cells[cells.length - 1];
    const date = new Date(last.year, last.month, last.day + 1);
    cells.push({
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      outside: true
    });
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export function getSlotsForDate() {
  // Демонстрационное расписание. В реальном сервисе данные приходили бы с сервера.
  return DEFAULT_SLOTS.map((slot) => ({ ...slot }));
}

export function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function getFirstAvailableDate(startDate) {
  const candidate = new Date(startDate);
  for (let i = 0; i < 370; i += 1) {
    const slots = getSlotsForDate(candidate.getDate(), candidate.getMonth(), candidate.getFullYear());
    if (slots.some((slot) => !slot.busy)) return candidate;
    candidate.setDate(candidate.getDate() + 1);
  }
  return new Date(startDate);
}
