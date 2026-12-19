import { useEffect, useRef, useState } from "react";
import { fetchSlots, fetchToday } from "./api.js";
import { compareDates, toDateKey } from "./booking.js";
import { SiteHeader, Intro, SiteFooter } from "./components/SiteLayout.jsx";
import { CalendarPanel } from "./components/Calendar.jsx";
import { TimePanel } from "./components/TimePanel.jsx";
import BookingSummary from "./components/BookingSummary.jsx";
import "./styles.css";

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
