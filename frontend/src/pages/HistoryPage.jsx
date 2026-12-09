import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  SPREAD_TITLES,
  TOPIC_LABELS,
  formatReadingDate,
} from "../constants";

export default function HistoryPage() {
  const { user } = useAuth();
  const [readings, setReadings] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    api("/readings/history", { auth: true })
      .then(setReadings)
      .catch((e) => setError(e.message));
  }, [user]);

  if (!user) {
    return (
      <div className="page">
        <h1 className="page-title">История гаданий</h1>
        <div className="page-stub">
          <p>История доступна вошедшим пользователям.</p>
          <Link to="/login" className="btn btn-primary">Войти</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">История гаданий</h1>

      {error && <div className="page-stub">{error}</div>}
      {!error && readings === null && <div className="loader" />}

      {readings && readings.length === 0 && (
        <div className="page-stub">
          <p>Здесь пока пусто.</p>
          <Link to="/spreads" className="btn btn-primary">Сделать первый расклад</Link>
        </div>
      )}

      {readings && readings.length > 0 && (
        <div className="history-list">
          {readings.map((reading) => (
            <Link
              key={reading.id}
              to={`/history/${reading.id}`}
              className="history-row"
            >
              <div className="history-info">
                <div className="history-meta">
                  <span>{formatReadingDate(reading.created_at)}</span>
                  <span>{TOPIC_LABELS[reading.topic] || reading.topic}</span>
                </div>
                <h2 className="history-spread">
                  {SPREAD_TITLES[reading.spread_type] || reading.spread_type}
                </h2>
                {reading.question && (
                  <p className="history-question">{reading.question}</p>
                )}
              </div>
              <div className="mini-cards">
                {reading.cards_result.map((card) => (
                  <div key={card.card_id} className="mini-card mini-card--preview">
                    <img src={card.image_url} alt={card.name} />
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
