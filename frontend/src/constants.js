export const SPREAD_TITLES = {
  one_card: "Карта дня",
  three_cards: "Три карты",
  relationships: "Любовь и отношения",
};

export const SPREAD_POSITIONS = {
  one_card: ["Карта дня"],
  three_cards: ["Прошлое", "Настоящее", "Будущее"],
  relationships: ["Ваши чувства", "Отношение партнера", "Перспективы"],
};

export const TOPIC_LABELS = {
  love: "Любовь и отношения",
  work: "Работа и карьера",
  general: "Общие вопросы",
};

export function formatReadingDate(value) {
  const d = new Date(value);
  const date = d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date}, ${time}`;
}
