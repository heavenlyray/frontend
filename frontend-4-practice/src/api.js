async function requestJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    let message = "Не удалось получить данные с сервера.";
    try {
      const errorData = await response.json();
      if (errorData.message) message = errorData.message;
    } catch {
      // Ответ ошибки может быть не в формате JSON.
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchToday() {
  return requestJson("/api/booking/today");
}

export function fetchSlots(date) {
  const params = new URLSearchParams({
    day: String(date.day),
    month: String(date.month),
    year: String(date.year)
  });
  return requestJson(`/api/slots?${params.toString()}`);
}
