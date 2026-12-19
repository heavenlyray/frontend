import React, { useMemo, useState } from "react";
import { compareDates, getFirstAvailableDate, getSlotsForDate } from "./booking.js";
import { SiteHeader, Intro, SiteFooter } from "./components/SiteLayout.jsx";
import { CalendarHeader, CalendarGrid, CalendarLegend, SelectedDateNote } from "./components/Calendar.jsx";
import { TimePanel } from "./components/TimePanel.jsx";
import BookingSummary from "./components/BookingSummary.jsx";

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
