import React, { useMemo } from "react";
import { MONTHS_NOMINATIVE, MONTHS_GENITIVE, WEEKDAYS_SHORT, buildCalendarGrid, isDateSelectable, compareDates, formatDate } from "../booking.js";

export function CalendarHeader({ month, year, onMonthChange, previousDisabled }) {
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

export function CalendarGrid({ year, month, today, selectedDay, onDayClick }) {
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

export function CalendarLegend() {
  return (
    <div className="calendar-legend">
      <span><i className="legend-dot legend-available" />Есть время</span>
      <span><i className="legend-dot legend-selected" />Выбрано</span>
      <span><i className="legend-dot legend-unavailable" />Нет мест</span>
    </div>
  );
}

export function SelectedDateNote({ date, availableCount }) {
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

export function CalendarPanel({ month, year, today, selectedDay, date, availableCount, onDayClick, onMonthChange }) {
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
