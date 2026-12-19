import React from "react";
import { PERIODS, formatDate } from "../booking.js";

export function TimeSlots({ slots, selectedTime, onTimeClick }) {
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

export function TimePanel({ date, slots, selectedTime, onTimeClick, loading, error }) {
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
