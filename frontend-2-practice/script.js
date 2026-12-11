/*
 * BRUTAL BARBER CLUB — выбор даты и времени
 * Нативный JavaScript: данные, состояние, чистые функции, рендер и обработчики.
 */

// 1. ДАННЫЕ
const MONTHS_NOMINATIVE = [
  "январь", "февраль", "март", "апрель", "май", "июнь",
  "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"
];

const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

const DAYS_OF_WEEK = [
  "воскресенье", "понедельник", "вторник", "среда",
  "четверг", "пятница", "суббота"
];

const WEEKDAYS_SHORT = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

// Демонстрационное расписание. Для остальных дат используются стандартные слоты.
const DEFAULT_SLOTS = [
  { time: "09:00", busy: false, period: "morning" },
  { time: "10:00", busy: true,  period: "morning" },
  { time: "11:00", busy: false, period: "morning" },
  { time: "12:00", busy: false, period: "day" },
  { time: "13:30", busy: false, period: "day" },
  { time: "15:00", busy: false, period: "day" },
  { time: "16:00", busy: true,  period: "day" },
  { time: "17:30", busy: false, period: "evening" },
  { time: "18:30", busy: false, period: "evening" },
  { time: "19:30", busy: true,  period: "evening" }
];

const PERIODS = [
  { id: "morning", title: "УТРО", range: "09:00 — 12:00" },
  { id: "day", title: "ДЕНЬ", range: "12:00 — 17:00" },
  { id: "evening", title: "ВЕЧЕР", range: "17:00 — 21:00" }
];

// 2. СОСТОЯНИЕ
const today = new Date();
today.setHours(0, 0, 0, 0);

const state = {
  currentMonth: today.getMonth(),
  currentYear: today.getFullYear(),
  selectedDay: null,
  selectedTime: null,
  slots: []
};

// 3. ЧИСТЫЕ ФУНКЦИИ
function compareDates(date1, date2) {
  const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return Math.sign(first.getTime() - second.getTime());
}

function isDateSelectable(day, month, year, currentDate = today) {
  return compareDates(new Date(year, month, day), currentDate) >= 0;
}

function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < mondayOffset; i += 1) {
    const date = new Date(year, month, 1 - mondayOffset + i);
    cells.push({ day: date.getDate(), month: date.getMonth(), year: date.getFullYear(), outside: true });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    cells.push({ day, month, year, outside: false });
  }

  while (cells.length % 7 !== 0 || cells.length < 35) {
    const last = cells[cells.length - 1];
    const date = new Date(last.year, last.month, last.day + 1);
    cells.push({ day: date.getDate(), month: date.getMonth(), year: date.getFullYear(), outside: true });
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

function getSlotsForDate(day, month, year) {
  // Для демонстрации занятые слоты привязаны к выбранной дате и повторяются ежедневно.
  // В реальном сервисе данные приходили бы с сервера.
  return DEFAULT_SLOTS.map((slot) => ({ ...slot }));
}

function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

function getFirstAvailableDate(startDate) {
  const candidate = new Date(startDate);
  for (let i = 0; i < 370; i += 1) {
    const slots = getSlotsForDate(candidate.getDate(), candidate.getMonth(), candidate.getFullYear());
    if (slots.some((slot) => !slot.busy)) return candidate;
    candidate.setDate(candidate.getDate() + 1);
  }
  return new Date(startDate);
}

// 4. DOM-ЭЛЕМЕНТЫ
const calendarGrid = document.querySelector("#calendar-grid");
const calendarTitle = document.querySelector("#calendar-month-title");
const timeSlotsContainer = document.querySelector("#time-slots-container");
const selectedDateNumber = document.querySelector("#selected-date-number");
const selectedDateLabel = document.querySelector("#selected-date-label");
const selectedDateAvailability = document.querySelector("#selected-date-availability");
const timeDateLabel = document.querySelector("#time-date-label");
const summaryDateTime = document.querySelector("#summary-date-time");
const continueButton = document.querySelector("#continue-button");
const previousMonthButton = document.querySelector('[data-month-change="-1"]');
const nextMonthButton = document.querySelector('[data-month-change="1"]');

// 5. РЕНДЕР КАЛЕНДАРЯ
function renderCalendar() {
  calendarTitle.innerHTML = `${MONTHS_NOMINATIVE[state.currentMonth][0].toUpperCase()}${MONTHS_NOMINATIVE[state.currentMonth].slice(1)} <span>${state.currentYear}</span>`;
  calendarGrid.setAttribute("aria-label", `Календарь на ${MONTHS_GENITIVE[state.currentMonth]} ${state.currentYear} года`);

  const weeks = buildCalendarGrid(state.currentYear, state.currentMonth);
  const dayMarkup = weeks.flat().map((cell) => {
    const date = new Date(cell.year, cell.month, cell.day);
    const selectable = !cell.outside && isDateSelectable(cell.day, cell.month, cell.year);
    const selected = selectable && cell.day === state.selectedDay
      && cell.month === state.currentMonth && cell.year === state.currentYear;
    const isToday = compareDates(date, today) === 0;
    const classes = ["day"];
    if (cell.outside) classes.push("day-muted");
    if (date.getDay() === 0 || date.getDay() === 6) classes.push("day-weekend");
    if (!selectable) classes.push("day-disabled");
    if (isToday) classes.push("day-today");
    if (selected) classes.push("day-selected");

    if (cell.outside) {
      return `<span class="${classes.join(" ")}" aria-hidden="true">${cell.day}</span>`;
    }

    return `<button class="${classes.join(" ")}" type="button"
      data-day="${cell.day}" data-month="${cell.month}" data-year="${cell.year}"
      ${selectable ? "" : "disabled"}
      ${selected ? 'aria-pressed="true" aria-current="date"' : 'aria-pressed="false"'}
      aria-label="${formatDate(date)}">
      ${cell.day}${isToday ? '<span class="day-dot" aria-hidden="true"></span>' : ""}
    </button>`;
  }).join("");

  calendarGrid.innerHTML = WEEKDAYS_SHORT.map((day) => `<span class="weekday">${day}</span>`).join("") + dayMarkup;

  previousMonthButton.disabled = state.currentYear === today.getFullYear()
    && state.currentMonth <= today.getMonth();
  calendarGrid.querySelectorAll("[data-day]").forEach((button) => {
    button.addEventListener("click", onDayClick);
  });
}

// 6. РЕНДЕР ВРЕМЕННЫХ СЛОТОВ
function renderTimeSlots() {
  const groups = PERIODS.map((period) => {
    const slots = state.slots.filter((slot) => slot.period === period.id);
    if (!slots.length) return "";

    const buttons = slots.map((slot) => {
      const selected = state.selectedTime === slot.time;
      return `<button class="time-slot ${slot.busy ? "slot-busy" : ""} ${selected ? "slot-selected" : ""}"
        type="button" data-time="${slot.time}" ${slot.busy ? "disabled aria-label=\"" + slot.time + " занято\"" : ""}
        ${selected ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${slot.time}</button>`;
    }).join("");

    return `<div class="time-group">
      <h3>${period.title} <span>${period.range}</span></h3>
      <div class="time-slots">${buttons}</div>
    </div>`;
  }).join("");

  timeSlotsContainer.innerHTML = groups || '<p class="empty-slots">На эту дату нет доступного времени.</p>';
  timeSlotsContainer.querySelectorAll("[data-time]").forEach((button) => {
    button.addEventListener("click", onTimeSlotClick);
  });

  const availableCount = state.slots.filter((slot) => !slot.busy).length;
  selectedDateAvailability.textContent = availableCount
    ? `Доступно ${availableCount} временных слотов`
    : "Свободного времени нет";
}

// 7. ОБНОВЛЕНИЕ НИЖНЕЙ ПАНЕЛИ
function updateBottomBar() {
  if (!state.selectedDay) {
    summaryDateTime.textContent = "Выберите дату и время";
    continueButton.disabled = true;
    return;
  }

  const date = new Date(state.currentYear, state.currentMonth, state.selectedDay);
  selectedDateNumber.textContent = state.selectedDay;
  selectedDateLabel.textContent = formatDate(date);
  timeDateLabel.textContent = formatDate(date);
  summaryDateTime.textContent = state.selectedTime
    ? `${state.selectedDay} ${MONTHS_GENITIVE[state.currentMonth]} · ${state.selectedTime}`
    : `${state.selectedDay} ${MONTHS_GENITIVE[state.currentMonth]} · время не выбрано`;
  continueButton.disabled = !state.selectedTime;
}

// 8. ОБРАБОТЧИКИ
function selectDate(day, month, year) {
  state.currentMonth = month;
  state.currentYear = year;
  state.selectedDay = day;
  state.selectedTime = null; // При смене даты обязательно сбрасываем выбранное время.
  state.slots = getSlotsForDate(day, month, year);

  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

function onDayClick(event) {
  const button = event.currentTarget;
  selectDate(Number(button.dataset.day), Number(button.dataset.month), Number(button.dataset.year));
}

function onTimeSlotClick(event) {
  const button = event.currentTarget;
  state.selectedTime = button.dataset.time;
  renderTimeSlots();
  updateBottomBar();
}

function setupMonthNavigation() {
  previousMonthButton.addEventListener("click", () => changeMonth(-1));
  nextMonthButton.addEventListener("click", () => changeMonth(1));
}

function changeMonth(offset) {
  const newMonth = new Date(state.currentYear, state.currentMonth + offset, 1);
  state.currentMonth = newMonth.getMonth();
  state.currentYear = newMonth.getFullYear();

  const candidate = state.selectedDay
    ? new Date(state.currentYear, state.currentMonth, Math.min(state.selectedDay, new Date(state.currentYear, state.currentMonth + 1, 0).getDate()))
    : new Date(state.currentYear, state.currentMonth, 1);

  if (compareDates(candidate, today) < 0) {
    state.selectedDay = null;
    state.selectedTime = null;
    state.slots = [];
    renderCalendar();
    timeSlotsContainer.innerHTML = '<p class="empty-slots">Выберите доступную дату.</p>';
    selectedDateNumber.textContent = "—";
    selectedDateLabel.textContent = "Выберите дату";
    selectedDateAvailability.textContent = "Прошедшие даты недоступны";
    timeDateLabel.textContent = "Сначала выберите дату";
    updateBottomBar();
    return;
  }

  selectDate(candidate.getDate(), candidate.getMonth(), candidate.getFullYear());
}

// 9. КНОПКА ПРОДОЛЖЕНИЯ
continueButton.addEventListener("click", () => {
  if (!state.selectedTime || !state.selectedDay) return;
  const date = new Date(state.currentYear, state.currentMonth, state.selectedDay);
  alert(`Вы выбрали: ${formatDate(date)} в ${state.selectedTime}. Следующий шаг записи.`);
});

// 10. ИНИЦИАЛИЗАЦИЯ
function init() {
  const initialDate = getFirstAvailableDate(today);
  setupMonthNavigation();
  selectDate(initialDate.getDate(), initialDate.getMonth(), initialDate.getFullYear());
}

document.addEventListener("DOMContentLoaded", init);
