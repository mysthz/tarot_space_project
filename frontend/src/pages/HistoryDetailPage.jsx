import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  SPREAD_TITLES,
  SPREAD_POSITIONS,
  TOPIC_LABELS,
  formatReadingDate,
} from "../constants";

export default function HistoryDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [reading, setReading] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    api("/readings/history", { auth: true })
      .then((list) =>
        setReading(list.find((r) => String(r.id) === String(id)) ?? null)
      )
      .catch((e) => setError(e.message));
  }, [user, id]);

  if (!user) {
    return (
      <div className="page">
        <h1 className="page-title">Расклад</h1>
        <div className="page-stub">
          <p>История доступна вошедшим пользователям.</p>
          <Link to="/login" className="btn btn-primary">Войти</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/history" className="back-link">← К истории</Link>

      {error && <div className="page-stub">{error}</div>}
      {!error && reading === undefined && <div className="loader" />}

      {reading === null && !error && (
        <div className="page-stub">Расклад не найден.</div>
      )}

      {reading && (
        <>
          <h1 className="page-title">
            {SPREAD_TITLES[reading.spread_type] || reading.spread_type}
          </h1>
          <div className="history-meta">
            <span>{formatReadingDate(reading.created_at)}</span>
            <span className="history-topic">{TOPIC_LABELS[reading.topic] || reading.topic}</span>
          </div>
          {reading.question && (
            <p className="history-question detail-question">{reading.question}</p>
          )}

          <div className="reading-cards">
            {reading.cards_result.map((card, i) => {
              const position =
                (SPREAD_POSITIONS[reading.spread_type] || [])[i] ||
                card.position_name;
              return (
                <div key={card.card_id} className="reading-slot">
                  <div className={`detail-card ${card.is_reversed ? "is-reversed" : ""}`}>
                    <img src={card.image_url} alt={card.name} />
                    <span className="flip-name">{card.name}</span>
                  </div>
                  <div className="reading-position">{position}</div>
                  <p className="reading-interpretation">{card.interpretation}</p>
                </div>
              );
            })}
          </div>

          {reading.summary && (
            <div className="reading-summary">
              <h2>Итог расклада</h2>
              <p>{reading.summary}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
