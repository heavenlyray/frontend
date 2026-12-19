import React from "react";
import { MONTHS_GENITIVE, formatDate } from "../booking.js";

export default function BookingSummary({ date, selectedTime }) {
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
