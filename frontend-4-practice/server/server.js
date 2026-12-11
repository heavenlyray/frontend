import { database, fallbackSlots } from "./database.js";

const DELAY_MS = 650;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function jsonResponse(data, status = 200) {
  return {
    status,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  };
}

function getDateKey(day, month, year) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function mockApiPlugin() {
  return {
    name: "mock-booking-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) {
          next();
          return;
        }

        await wait(DELAY_MS);

        const url = new URL(req.url, "http://localhost");

        if (req.method === "GET" && url.pathname === "/api/booking/today") {
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(database.today));
          return;
        }

        if (req.method === "GET" && url.pathname === "/api/slots") {
          const day = Number(url.searchParams.get("day"));
          const month = Number(url.searchParams.get("month"));
          const year = Number(url.searchParams.get("year"));

          if (!Number.isInteger(day) || !Number.isInteger(month) ||
              !Number.isInteger(year) || day < 1 || day > 31 ||
              month < 0 || month > 11 || year < 1) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ message: "Некорректная дата для загрузки слотов." }));
            return;
          }

          // Демонстрация обработки ошибки доступна через ?error=1.
          if (url.searchParams.get("error") === "1") {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ message: "Сервер временно недоступен. Попробуйте ещё раз." }));
            return;
          }

          const date = getDateKey(day, month, year);
          const stored = database.slots.find((item) => item.date === date);
          const slots = (stored?.slots ?? fallbackSlots).map((slot) => ({
            ...slot,
            period: slot.time < "12:00" ? "morning" : slot.time < "17:00" ? "day" : "evening"
          }));

          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ date, slots }));
          return;
        }

        res.statusCode = 404;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ message: "API-маршрут не найден." }));
      });
    }
  };
}
