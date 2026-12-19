import React from "react";

export function SiteHeader() {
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

export function Intro() {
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

export function SiteFooter() {
  return (
    <footer id="contacts" className="site-footer">
      <span>© {new Date().getFullYear()} BRUTAL BARBER CLUB</span>
      <span>ХАРАКТЕР В ДЕТАЛЯХ.</span>
      <a href="tel:+79991234567">+7 (999) 123-45-67</a>
    </footer>
  );
}
