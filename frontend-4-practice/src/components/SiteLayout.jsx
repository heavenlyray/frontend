import React from "react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="BRUTAL BARBER CLUB, главная">BRUTAL</a>
      <nav className="header-nav" aria-label="Основная навигация">
        <a href="#top">Главная</a><a href="#booking">Запись</a>
        <a href="#booking">Услуги</a><a href="#booking">Мастера</a><a href="#contacts">Контакты</a>
      </nav>
    </header>
  );
}

export function Intro() {
  const labels = ["Услуга", "Мастер", "Дата и время", "Данные", "Подтверждение"];
  return (
    <>
      <div className="step-indicator" aria-label="Шаг 3 из 5">
        {labels.map((label, index) => (
          <div className={`step-item ${index === 2 ? "active" : index < 2 ? "complete" : ""}`} key={label} title={label}>
            <span className="step-number">{index + 1}</span><span className="step-line" />
          </div>
        ))}
      </div>
      <div className="intro-row"><h1>Выберите дату и время</h1></div>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer id="contacts" className="site-footer">
      <div className="footer-columns">
        <div><strong>BRUTAL BARBER CLUB</strong><p>Онлайн-запись в барбершоп</p></div>
        <div><strong>Контакты</strong><p><a href="tel:+79991234567">+7 (999) 123-45-67</a></p></div>
        <div><strong>Навигация</strong><p><a href="#booking">Запись</a></p></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} BRUTAL BARBER CLUB</span><a href="#top">Наверх</a></div>
    </footer>
  );
}
