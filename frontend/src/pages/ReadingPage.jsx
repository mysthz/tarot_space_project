import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

const SPREADS = {
  one_card: {
    title: "Карта дня",
    positions: ["Карта дня"],
  },
  three_cards: {
    title: "Три карты",
    positions: ["Прошлое", "Настоящее", "Будущее"],
  },
  relationships: {
    title: "Любовь и отношения",
    positions: ["Ваши чувства", "Отношение партнера", "Перспективы"],
  },
};

const TOPICS = [
  { id: "love", label: "Любовь и отношения" },
  { id: "work", label: "Работа и карьера" },
  { id: "general", label: "Общие вопросы" },
];

export default function ReadingPage() {
  const { spreadType } = useParams();
  const { user } = useAuth();
  const spread = SPREADS[spreadType];
  const isRelationships = spreadType === "relationships";

  const [topic, setTopic] = useState("love");
  const [question, setQuestion] = useState("");
  const [cards, setCards] = useState(null);
  const [summary, setSummary] = useState("");
  const [flipped, setFlipped] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!spread) {
    return (
      <div className="page">
        <h1 className="page-title">Гадание</h1>
        <div className="page-stub">
          Неизвестный расклад. <Link to="/spreads">Выбрать другой</Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page">
        <h1 className="page-title">{spread.title}</h1>
        <div className="page-stub">
          Гадание доступно вошедшим пользователям — так расклады сохраняются в
          вашу историю.{" "}
          <Link to="/login" className="btn btn-primary btn-sm">Войти</Link>
        </div>
      </div>
    );
  }

  const draw = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await api("/readings", {
        method: "POST",
        auth: true,
        body: {
          spread_type: spreadType,
          topic: isRelationships ? "love" : topic,
          question: question.trim(),
        },
      });
      setCards(res.cards_result);
      setSummary(res.summary);
      setFlipped([]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const flip = (i) => {
    if (cards && !flipped.includes(i)) setFlipped([...flipped, i]);
  };

  const allFlipped = cards !== null && flipped.length === cards.length;

  return (
    <div className="page">
      <h1 className="page-title">{spread.title}</h1>

      {!isRelationships && (
        <div className="topic-switch">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`topic-pill ${topic === t.id ? "active" : ""}`}
              onClick={() => setTopic(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <textarea
        className="input reading-question"
        rows="2"
        placeholder="Ваш вопрос (необязательно)…"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button
        type="button"
        className="btn btn-primary reading-draw"
        onClick={draw}
        disabled={busy}
      >
        {busy ? "Тянем карты…" : cards ? "Вытянуть заново" : "Вытянуть карты"}
      </button>

      {error && <div className="form-error">{error}</div>}

      {cards && (
        <>
          <div className="reading-cards">
            {cards.map((card, i) => {
              const isFlipped = flipped.includes(i);
              return (
                <div key={card.card_id} className="reading-slot">
                  <div
                    className={`flip-card ${isFlipped ? "flipped" : ""}`}
                    onClick={() => flip(i)}
                  >
                    <div className="flip-inner">
                      <div className="flip-face flip-face--back">
                        <span>✦</span>
                      </div>
                      <div
                        className={`flip-face flip-face--front ${card.is_reversed ? "is-reversed" : ""}`}
                      >
                        <img className="flip-card-img" src={card.image_url} alt={card.name} />
                        <span className="flip-name">{card.name}</span>
                      </div>
                    </div>
                  </div>
                  <div className="reading-position">{spread.positions[i]}</div>
                  {isFlipped && (
                    <p className="reading-interpretation">{card.interpretation}</p>
                  )}
                </div>
              );
            })}
          </div>

          {allFlipped && (
            <div className="reading-summary">
              <h2>Итог расклада</h2>
              <p>{summary}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
