import { Link } from "react-router-dom";
import {
  SPREAD_TITLES,
  TOPIC_LABELS,
  formatReadingDate,
} from "../constants";

export default function HistoryList({ readings }) {
  return (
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
              <span className="history-topic">{TOPIC_LABELS[reading.topic] || reading.topic}</span>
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
  );
}
