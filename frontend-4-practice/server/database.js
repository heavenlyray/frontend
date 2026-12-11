// Демонстрационная база данных для имитационного API.
export const database = {
  today: {
    day: 11,
    month: 11,
    year: 2026
  },
  slots: [
    {
      date: "2026-11-11",
      slots: [
        { time: "09:00", available: true },
        { time: "10:00", available: false },
        { time: "11:00", available: true },
        { time: "12:00", available: true },
        { time: "13:30", available: true },
        { time: "15:00", available: true },
        { time: "16:00", available: false },
        { time: "17:30", available: true },
        { time: "18:30", available: true },
        { time: "19:30", available: false }
      ]
    },
    {
      date: "2026-12-17",
      slots: [
        { time: "09:00", available: true },
        { time: "10:00", available: false },
        { time: "11:00", available: true },
        { time: "12:00", available: true },
        { time: "13:30", available: true },
        { time: "15:00", available: false },
        { time: "16:00", available: false },
        { time: "17:30", available: true },
        { time: "18:30", available: true },
        { time: "19:30", available: false }
      ]
    }
  ]
};

// Для неизвестных дат сервер возвращает стандартное демонстрационное расписание.
export const fallbackSlots = [
  { time: "09:00", available: true },
  { time: "10:00", available: false },
  { time: "11:00", available: true },
  { time: "12:00", available: true },
  { time: "13:30", available: true },
  { time: "15:00", available: true },
  { time: "16:00", available: false },
  { time: "17:30", available: true },
  { time: "18:30", available: true },
  { time: "19:30", available: false }
];
