import { useMemo, useState } from "react";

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

const DEFAULT_SLOTS = [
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

const PERIODS = [
  { id: "morning", title: "УТРО", range: "09:00 — 12:00" },
  { id: "day", title: "ДЕНЬ", range: "12:00 — 17:00" },
  { id: "evening", title: "ВЕЧЕР", range: "17:00 — 21:00" }
];

function compareDates(date1, date2) {
  const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return Math.sign(first.getTime() - second.getTime());
}

function isDateSelectable(day, month, year, today) {
  return compareDates(new Date(year, month, day), today) >= 0;
}

function buildCalendarGrid(year, month) {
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

function getSlotsForDate() {
  // Демонстрационное расписание. В реальном сервисе данные приходили бы с сервера.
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

function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="BRUTAL BARBER CLUB — главная">
        <span className="brand-mark">B<span>.</span></span>
        <span className="brand-name">BRUTAL<span>BARBER CLUB</span></span>
      </a>
      <nav className="header-nav" aria-label="Основная навигация">
        <a href="#booking">Запись</a>
        <a href="#contacts">Контакты</a>
      </nav>
      <a className="header-phone" href="tel:+79991234567">+7 (999) 123-45-67</a>
    </header>
  );
}

function Intro() {
  return (
    <div className="intro-row">
      <div>
        <p className="eyebrow">BRUTAL BARBER CLUB <span>·</span> ОНЛАЙН-ЗАПИСЬ</p>
        <h1>Выберите дату<br /><em>и время</em></h1>
        <p className="intro-copy">Остался последний шаг перед встречей с мастером.</p>
      </div>
      <div className="step-indicator" aria-label="Шаг 4 из 5">
        <span className="step-number">04</span>
        <span className="step-caption">ШАГ ИЗ 05</span>
        <div className="step-track"><span /></div>
      </div>
    </div>
  );
}

function CalendarHeader({ month, year, onMonthChange, previousDisabled }) {
  const monthTitle = MONTHS_NOMINATIVE[month];
  return (
    <div className="panel-heading">
      <div>
        <p className="section-kicker">ВАШЕ РАСПИСАНИЕ</p>
        <h2>{monthTitle.charAt(0).toUpperCase() + monthTitle.slice(1)} <span>{year}</span></h2>
      </div>
      <div className="month-controls" aria-label="Переключение месяца">
        <button className="icon-button" type="button" onClick={() => onMonthChange(-1)} disabled={previousDisabled} aria-label="Предыдущий месяц">‹</button>
        <button className="icon-button" type="button" onClick={() => onMonthChange(1)} aria-label="Следующий месяц">›</button>
      </div>
    </div>
  );
}

function CalendarGrid({ year, month, today, selectedDay, onDayClick }) {
  const weeks = useMemo(() => buildCalendarGrid(year, month), [year, month]);

  return (
    <div className="calendar-grid" role="group" aria-label={`Календарь на ${MONTHS_GENITIVE[month]} ${year} года`}>
      {WEEKDAYS_SHORT.map((day) => <span className="weekday" key={day}>{day}</span>)}
      {weeks.flat().map((cell, index) => {
        const date = new Date(cell.year, cell.month, cell.day);
        const selectable = !cell.outside && isDateSelectable(cell.day, cell.month, cell.year, today);
        const selected = selectable && cell.day === selectedDay && cell.month === month && cell.year === year;
        const isToday = compareDates(date, today) === 0;
        const classes = [
          "day",
          cell.outside ? "day-muted" : "",
          date.getDay() === 0 || date.getDay() === 6 ? "day-weekend" : "",
          isToday ? "day-today" : "",
          selected ? "day-selected" : ""
        ].filter(Boolean).join(" ");

        if (cell.outside) {
          return <span className={classes} key={`outside-${index}`} aria-hidden="true">{cell.day}</span>;
        }

        return (
          <button
            className={classes}
            key={`${cell.year}-${cell.month}-${cell.day}`}
            type="button"
            disabled={!selectable}
            aria-pressed={selected}
            aria-current={selected ? "date" : undefined}
            aria-label={formatDate(date)}
            onClick={() => onDayClick(cell.day)}
          >
            {cell.day}
            {isToday && <span className="day-dot" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

function CalendarLegend() {
  return (
    <div className="calendar-legend">
      <span><i className="legend-dot legend-available" />Есть время</span>
      <span><i className="legend-dot legend-selected" />Выбрано</span>
      <span><i className="legend-dot legend-unavailable" />Нет мест</span>
    </div>
  );
}

function SelectedDateNote({ date, availableCount }) {
  return (
    <div className="selected-date-note">
      <span className="date-icon">{date.getDate()}</span>
      <span>
        <strong>{formatDate(date)}</strong>
        <small>{availableCount ? `Доступно ${availableCount} временных слотов` : "Свободного времени нет"}</small>
      </span>
      <span className="date-check">✓</span>
    </div>
  );
}

function CalendarPanel({ month, year, today, selectedDay, date, availableCount, onDayClick, onMonthChange }) {
  const previousDisabled = year === today.getFullYear() && month <= today.getMonth();

  return (
    <section className="calendar-panel panel">
      <CalendarHeader
        month={month}
        year={year}
        onMonthChange={onMonthChange}
        previousDisabled={previousDisabled}
      />
      <CalendarGrid
        year={year}
        month={month}
        today={today}
        selectedDay={selectedDay}
        onDayClick={onDayClick}
      />
      <CalendarLegend />
      <SelectedDateNote date={date} availableCount={availableCount} />
    </section>
  );
}

function TimeSlots({ slots, selectedTime, onTimeClick }) {
  return (
    <div>
      {PERIODS.map((period) => {
        const periodSlots = slots.filter((slot) => slot.period === period.id);
        if (!periodSlots.length) return null;

        return (
          <div className="time-group" key={period.id}>
            <h3>{period.title} <span>{period.range}</span></h3>
            <div className="time-slots">
              {periodSlots.map((slot) => {
                const selected = selectedTime === slot.time;
                return (
                  <button
                    className={`time-slot ${slot.busy ? "slot-busy" : ""} ${selected ? "slot-selected" : ""}`}
                    type="button"
                    key={slot.time}
                    disabled={slot.busy}
                    aria-pressed={selected}
                    aria-label={slot.busy ? `${slot.time} занято` : slot.time}
                    onClick={() => onTimeClick(slot.time)}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TimePanel({ date, slots, selectedTime, onTimeClick }) {
  const availableCount = slots.filter((slot) => !slot.busy).length;

  return (
    <aside className="time-panel panel">
      <div className="panel-heading time-heading">
        <div><p className="section-kicker">СВОБОДНЫЕ СЛОТЫ</p><h2>Выберите время</h2></div>
        <span className="timezone">МСК</span>
      </div>
      <p className="time-description">{formatDate(date)}</p>
      {availableCount
        ? <TimeSlots slots={slots} selectedTime={selectedTime} onTimeClick={onTimeClick} />
        : <p className="empty-slots">На эту дату нет доступного времени.</p>}
      <div className="slot-hint"><span className="hint-square" />Свободно <span className="hint-square hint-busy" />Занято</div>
    </aside>
  );
}

function BookingSummary({ date, selectedTime }) {
  const dateTime = selectedTime
    ? `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} · ${selectedTime}`
    : `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} · время не выбрано`;

  return (
    <section className="booking-summary panel" aria-label="Детали вашей записи">
      <div className="summary-details">
        <p className="section-kicker">ВАША ЗАПИСЬ</p>
        <div className="summary-items">
          <div className="summary-item"><span className="summary-icon">✦</span><span><small>МАСТЕР</small><strong>Александр Волков</strong></span></div>
          <div className="summary-item"><span className="summary-icon">✂</span><span><small>УСЛУГА</small><strong>Мужская стрижка</strong></span></div>
          <div className="summary-item"><span className="summary-icon">◷</span><span><small>ДАТА И ВРЕМЯ</small><strong>{dateTime}</strong></span></div>
        </div>
      </div>
      <div className="summary-action">
        <div className="summary-price"><small>ИТОГО К ОПЛАТЕ</small><strong>2 500 ₽</strong></div>
        <button className="continue-button" type="button" disabled={!selectedTime} onClick={() => window.alert(`Вы выбрали: ${formatDate(date)} в ${selectedTime}. Следующий шаг записи.`)}>
          Продолжить <span>→</span>
        </button>
        <p className="secure-note">Без предоплаты · Отмена бесплатная</p>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer id="contacts" className="site-footer">
      <span>© {new Date().getFullYear()} BRUTAL BARBER CLUB</span>
      <span>ХАРАКТЕР В ДЕТАЛЯХ.</span>
      <a href="tel:+79991234567">+7 (999) 123-45-67</a>
    </footer>
  );
}

export default function App() {
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  const initialDate = useMemo(() => getFirstAvailableDate(today), [today]);
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [selectedDay, setSelectedDay] = useState(initialDate.getDate());
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState(() => getSlotsForDate(
    initialDate.getDate(), initialDate.getMonth(), initialDate.getFullYear()
  ));

  const selectedDate = new Date(currentYear, currentMonth, selectedDay);
  const availableCount = slots.filter((slot) => !slot.busy).length;

  function handleDayClick(day) {
    setSelectedDay(day);
    setSelectedTime(null);
    setSlots(getSlotsForDate(day, currentMonth, currentYear));
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function handleMonthChange(offset) {
    const nextMonthDate = new Date(currentYear, currentMonth + offset, 1);
    const nextMonth = nextMonthDate.getMonth();
    const nextYear = nextMonthDate.getFullYear();
    const lastDay = new Date(nextYear, nextMonth + 1, 0).getDate();
    const candidateDay = Math.min(selectedDay, lastDay);
    const candidateDate = new Date(nextYear, nextMonth, candidateDay);

    setCurrentMonth(nextMonth);
    setCurrentYear(nextYear);

    if (compareDates(candidateDate, today) < 0) {
      setSelectedDay(null);
      setSelectedTime(null);
      setSlots([]);
      return;
    }

    setSelectedDay(candidateDay);
    setSelectedTime(null);
    setSlots(getSlotsForDate(candidateDay, nextMonth, nextYear));
  }

  // Если пользователь перелистнул на месяц, в котором текущий день уже прошёл,
  // предлагается выбрать доступную дату вручную.
  const hasSelection = selectedDay !== null;

  return (
    <div className="page-shell">
      <SiteHeader />
      <main id="top" className="booking-main">
        <Intro />
        <section id="booking" className="booking-layout" aria-label="Выбор даты и времени записи">
          <section className="calendar-panel panel">
            <CalendarHeader
              month={currentMonth}
              year={currentYear}
              onMonthChange={handleMonthChange}
              previousDisabled={currentYear === today.getFullYear() && currentMonth <= today.getMonth()}
            />
            <CalendarGrid
              year={currentYear}
              month={currentMonth}
              today={today}
              selectedDay={selectedDay}
              onDayClick={handleDayClick}
            />
            <CalendarLegend />
            {hasSelection ? (
              <SelectedDateNote date={selectedDate} availableCount={availableCount} />
            ) : (
              <div className="selected-date-note">
                <span className="date-icon">—</span>
                <span><strong>Выберите доступную дату</strong><small>Прошедшие даты недоступны</small></span>
                <span className="date-check">✓</span>
              </div>
            )}
          </section>
          {hasSelection ? (
            <TimePanel date={selectedDate} slots={slots} selectedTime={selectedTime} onTimeClick={handleTimeClick} />
          ) : (
            <aside className="time-panel panel">
              <div className="panel-heading time-heading">
                <div><p className="section-kicker">СВОБОДНЫЕ СЛОТЫ</p><h2>Выберите время</h2></div>
                <span className="timezone">МСК</span>
              </div>
              <p className="time-description">Сначала выберите доступную дату</p>
              <p className="empty-slots">Прошедшие даты недоступны.</p>
            </aside>
          )}
        </section>
        {hasSelection && <BookingSummary date={selectedDate} selectedTime={selectedTime} />}
        <div className="back-row">
          <a href="#booking" className="back-link">← <span>Вернуться к выбору услуги</span></a>
          <span className="help-text">Нужна помощь? <a href="tel:+79991234567">Свяжитесь с нами</a></span>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
