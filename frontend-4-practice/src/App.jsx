import { useEffect, useMemo, useRef, useState } from "react";
import { fetchSlots, fetchToday } from "./api.js";
import "./styles.css";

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

function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

function toDateKey(date) {
  return `${date.year}-${String(date.month + 1).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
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
  const title = MONTHS_NOMINATIVE[month];
  return (
    <div className="panel-heading">
      <div><p className="section-kicker">ВАШЕ РАСПИСАНИЕ</p><h2>{title.charAt(0).toUpperCase() + title.slice(1)} <span>{year}</span></h2></div>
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
        const classes = ["day", cell.outside ? "day-muted" : "", date.getDay() === 0 || date.getDay() === 6 ? "day-weekend" : "", isToday ? "day-today" : "", selected ? "day-selected" : ""].filter(Boolean).join(" ");
        if (cell.outside) return <span className={classes} key={`outside-${index}`} aria-hidden="true">{cell.day}</span>;
        return (
          <button className={classes} key={`${cell.year}-${cell.month}-${cell.day}`} type="button"
            disabled={!selectable} aria-pressed={selected} aria-current={selected ? "date" : undefined}
            aria-label={formatDate(date)} onClick={() => onDayClick(cell.day)}>
            {cell.day}{isToday && <span className="day-dot" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

function CalendarLegend() {
  return <div className="calendar-legend">
    <span><i className="legend-dot legend-available" />Есть время</span>
    <span><i className="legend-dot legend-selected" />Выбрано</span>
    <span><i className="legend-dot legend-unavailable" />Нет мест</span>
  </div>;
}

function SelectedDateNote({ date, availableCount }) {
  return <div className="selected-date-note">
    <span className="date-icon">{date.getDate()}</span>
    <span><strong>{formatDate(date)}</strong><small>{availableCount ? `Доступно ${availableCount} временных слотов` : "Свободного времени нет"}</small></span>
    <span className="date-check">✓</span>
  </div>;
}

function CalendarPanel({ month, year, today, selectedDay, date, availableCount, onDayClick, onMonthChange }) {
  const previousDisabled = year === today.year && month <= today.month;
  return <section className="calendar-panel panel">
    <CalendarHeader month={month} year={year} onMonthChange={onMonthChange} previousDisabled={previousDisabled} />
    <CalendarGrid year={year} month={month} today={new Date(today.year, today.month, today.day)} selectedDay={selectedDay} onDayClick={onDayClick} />
    <CalendarLegend />
    {date ? <SelectedDateNote date={new Date(date.year, date.month, date.day)} availableCount={availableCount} /> :
      <div className="selected-date-note"><span className="date-icon">—</span><span><strong>Выберите доступную дату</strong><small>Прошедшие даты недоступны</small></span><span className="date-check">✓</span></div>}
  </section>;
}

function TimeSlots({ slots, selectedTime, onTimeClick }) {
  return <div>{PERIODS.map((period) => {
    const periodSlots = slots.filter((slot) => slot.period === period.id);
    if (!periodSlots.length) return null;
    return <div className="time-group" key={period.id}>
      <h3>{period.title} <span>{period.range}</span></h3>
      <div className="time-slots">{periodSlots.map((slot) => {
        const selected = selectedTime === slot.time;
        return <button className={`time-slot ${!slot.available ? "slot-busy" : ""} ${selected ? "slot-selected" : ""}`}
          type="button" key={slot.time} disabled={!slot.available} aria-pressed={selected}
          aria-label={!slot.available ? `${slot.time} занято` : slot.time}
          onClick={() => onTimeClick(slot.time)}>{slot.time}</button>;
      })}</div>
    </div>;
  })}</div>;
}

function TimePanel({ date, slots, selectedTime, onTimeClick, loading, error }) {
  const availableCount = slots.filter((slot) => slot.available).length;
  return <aside className="time-panel panel">
    <div className="panel-heading time-heading">
      <div><p className="section-kicker">СВОБОДНЫЕ СЛОТЫ</p><h2>Выберите время</h2></div>
      <span className="timezone">МСК</span>
    </div>
    <p className="time-description">{date ? formatDate(new Date(date.year, date.month, date.day)) : "Сначала выберите дату"}</p>
    {loading ? <p className="loading-message" role="status">Загрузка слотов…</p>
      : error ? <p className="error-message" role="alert">{error}</p>
      : availableCount ? <TimeSlots slots={slots} selectedTime={selectedTime} onTimeClick={onTimeClick} />
      : <p className="empty-slots">На эту дату нет доступного времени.</p>}
    <div className="slot-hint"><span className="hint-square" />Свободно <span className="hint-square hint-busy" />Занято</div>
  </aside>;
}

function BookingSummary({ date, selectedTime }) {
  const dateTime = selectedTime
    ? `${date.day} ${MONTHS_GENITIVE[date.month]} · ${selectedTime}`
    : `${date.day} ${MONTHS_GENITIVE[date.month]} · время не выбрано`;
  return <section className="booking-summary panel" aria-label="Детали вашей записи">
    <div className="summary-details"><p className="section-kicker">ВАША ЗАПИСЬ</p><div className="summary-items">
      <div className="summary-item"><span className="summary-icon">✦</span><span><small>МАСТЕР</small><strong>Александр Волков</strong></span></div>
      <div className="summary-item"><span className="summary-icon">✂</span><span><small>УСЛУГА</small><strong>Мужская стрижка</strong></span></div>
      <div className="summary-item"><span className="summary-icon">◷</span><span><small>ДАТА И ВРЕМЯ</small><strong>{dateTime}</strong></span></div>
    </div></div>
    <div className="summary-action"><div className="summary-price"><small>ИТОГО К ОПЛАТЕ</small><strong>2 500 ₽</strong></div>
      <button className="continue-button" type="button" disabled={!selectedTime}
        onClick={() => window.alert(`Вы выбрали: ${formatDate(new Date(date.year, date.month, date.day))} в ${selectedTime}. Следующий шаг записи.`)}>
        Продолжить <span>→</span>
      </button>
      <p className="secure-note">Без предоплаты · Отмена бесплатная</p>
    </div>
  </section>;
}

function SiteFooter() {
  return <footer id="contacts" className="site-footer">
    <span>© {new Date().getFullYear()} BRUTAL BARBER CLUB</span><span>ХАРАКТЕР В ДЕТАЛЯХ.</span>
    <a href="tel:+79991234567">+7 (999) 123-45-67</a>
  </footer>;
}

export default function App() {
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState("");
  const [currentMonth, setCurrentMonth] = useState(null);
  const [currentYear, setCurrentYear] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const requestId = useRef(0);
  const [todayRetry, setTodayRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadToday() {
      setTodayLoading(true);
      setTodayError("");
      try {
        const data = await fetchToday();
        if (cancelled) return;
        setToday(data);
        setCurrentMonth(data.month);
        setCurrentYear(data.year);
        setSelectedDay(data.day);
      } catch (error) {
        if (!cancelled) setTodayError(error.message || "Не удалось загрузить текущую дату.");
      } finally {
        if (!cancelled) setTodayLoading(false);
      }
    }
    loadToday();
    return () => { cancelled = true; };
  }, [todayRetry]);

  useEffect(() => {
    if (!today || selectedDay === null || currentMonth === null || currentYear === null) return;
    let cancelled = false;
    const id = ++requestId.current;
    const date = { day: selectedDay, month: currentMonth, year: currentYear };
    const requestedKey = toDateKey(date);

    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError("");
      setSelectedTime(null);
      try {
        const result = await fetchSlots(date);
        if (cancelled || id !== requestId.current || result.date !== requestedKey) return;
        const normalized = result.slots.map((slot) => ({
          ...slot,
          period: slot.period || (slot.time < "12:00" ? "morning" : slot.time < "17:00" ? "day" : "evening")
        }));
        setSlots(normalized);
      } catch (error) {
        if (!cancelled && id === requestId.current) {
          setSlots([]);
          setSlotsError(error.message || "Не удалось загрузить слоты. Попробуйте ещё раз.");
        }
      } finally {
        if (!cancelled && id === requestId.current) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => { cancelled = true; };
  }, [today, selectedDay, currentMonth, currentYear]);

  function handleDayClick(day) {
    setSelectedDay(day);
    setSelectedTime(null);
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function handleMonthChange(offset) {
    if (!today) return;
    const newMonthDate = new Date(currentYear, currentMonth + offset, 1);
    const newMonth = newMonthDate.getMonth();
    const newYear = newMonthDate.getFullYear();
    const lastDay = new Date(newYear, newMonth + 1, 0).getDate();
    const candidateDay = selectedDay ? Math.min(selectedDay, lastDay) : today.day;
    const candidateDate = new Date(newYear, newMonth, candidateDay);
    const serverToday = new Date(today.year, today.month, today.day);

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
    setSelectedTime(null);
    if (compareDates(candidateDate, serverToday) < 0) {
      setSelectedDay(null);
      setSlots([]);
      setSlotsError("");
      setSlotsLoading(false);
      requestId.current += 1;
      return;
    }
    setSelectedDay(candidateDay);
  }

  function handleRetryToday() {
    setToday(null);
    setSelectedDay(null);
    setSelectedTime(null);
    setSlots([]);
    setTodayError("");
    setTodayLoading(true);
    setTodayRetry((value) => value + 1);
  }

  if (todayLoading) {
    return <div className="page-shell app-state"><p className="loading-message" role="status">Загрузка…</p></div>;
  }

  if (todayError || !today) {
    return <div className="page-shell app-state">
      <p className="error-message" role="alert">{todayError || "Не удалось получить текущую дату."}</p>
      <button className="continue-button retry-button" type="button" onClick={handleRetryToday}>Повторить загрузку</button>
    </div>;
  }

  const hasSelection = selectedDay !== null;
  const selectedDate = hasSelection ? { day: selectedDay, month: currentMonth, year: currentYear } : null;
  const availableCount = slots.filter((slot) => slot.available).length;

  return <div className="page-shell">
    <SiteHeader />
    <main id="top" className="booking-main">
      <Intro />
      <section id="booking" className="booking-layout" aria-label="Выбор даты и времени записи">
        <CalendarPanel month={currentMonth} year={currentYear} today={today} selectedDay={selectedDay}
          date={selectedDate} availableCount={availableCount} onDayClick={handleDayClick} onMonthChange={handleMonthChange} />
        <TimePanel date={selectedDate} slots={slots} selectedTime={selectedTime} onTimeClick={handleTimeClick}
          loading={slotsLoading} error={slotsError} />
      </section>
      {hasSelection && !slotsLoading && !slotsError && <BookingSummary date={selectedDate} selectedTime={selectedTime} />}
      <div className="back-row">
        <a href="#booking" className="back-link">← <span>Вернуться к выбору услуги</span></a>
        <span className="help-text">Нужна помощь? <a href="tel:+79991234567">Свяжитесь с нами</a></span>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
