import { Link } from "react-router-dom";

// Демо-данные для вёрстки — заменим на GET /api/readings/history
const DEMO_READINGS = [
  {
    id: 1,
    date: "8 декабря 2026, 16:32",
    spread: "Три карты",
    topic: "Любовь и отношения",
    question: "Что меня ждёт в новом году?",
    cardsCount: 3,
  },
  {
    id: 2,
    date: "7 декабря 2026, 19:05",
    spread: "Карта дня",
    topic: "Работа и карьера",
    question: "",
    cardsCount: 1,
  },
  {
    id: 3,
    date: "5 декабря 2026, 21:40",
    spread: "Любовь и отношения",
    topic: "Любовь и отношения",
    question: "Как развиваются отношения?",
    cardsCount: 3,
  },
];

export default function HistoryPage() {
  return (
    <div className="page">
      <h1 className="page-title">История гаданий</h1>

      <div className="history-list">
        {DEMO_READINGS.map((reading) => (
          <article key={reading.id} className="history-row">
            <div className="history-info">
              <div className="history-meta">
                <span>{reading.date}</span>
                <span>{reading.topic}</span>
              </div>
              <h2 className="history-spread">{reading.spread}</h2>
              {reading.question && (
                <p className="history-question">{reading.question}</p>
              )}
            </div>
            <div className="mini-cards">
              {Array.from({ length: reading.cardsCount }).map((_, i) => (
                <div key={i} className="mini-card">
                  <span>✦</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
