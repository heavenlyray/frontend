# frontend-4-practice

React-страница выбора даты и времени BRUTAL BARBER CLUB с асинхронной загрузкой данных через имитационный API на Vite.

## Запуск

Требуется Node.js версии LTS.

```bash
npm install
npm run dev
```

Откройте адрес, который напишет Vite (обычно http://localhost:5173).

## API

- `GET /api/booking/today` — возвращает «сегодня» в формате `{ day, month, year }`.
- `GET /api/slots?day=17&month=9&year=2026` — возвращает слоты выбранной даты в формате `{ date, slots }`. Месяц нумеруется от 0 до 11. Каждый слот имеет поля `time` и `available`.

Имитационный сервер добавляет задержку ответа. Для проверки отображения ошибки запрос слотов можно вручную направить на `/api/slots?day=17&month=9&year=2026&error=1`.

## Структура

- `server/database.js` — демонстрационные данные.
- `server/server.js` — Vite middleware для API.
- `src/api.js` — функции fetch-запросов.
- `src/App.jsx` — React-компоненты и состояния загрузки, ошибки и данных.
