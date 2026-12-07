import { useState } from "react";
import { Link, useParams } from "react-router-dom";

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
  const spread = SPREADS[spreadType];
  const [topic, setTopic] = useState("love");
  const [question, setQuestion] = useState("");
  const [drawn, setDrawn] = useState(false);
  const [flipped, setFlipped] = useState([]);

  const isRelationships = spreadType === "relationships";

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

  const flip = (i) => {
    if (!flipped.includes(i)) setFlipped([...flipped, i]);
  };

  const draw = () => {
    setFlipped([]);
    setDrawn(true);
  };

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

      <button type="button" className="btn btn-primary reading-draw" onClick={draw}>
        {drawn ? "Вытянуть заново" : "Вытянуть карты"}
      </button>

      {drawn && (
        <div className="reading-cards">
          {spread.positions.map((position, i) => {
            const isFlipped = flipped.includes(i);
            return (
              <div key={position} className="reading-slot">
                <div
                  className={`flip-card ${isFlipped ? "flipped" : ""}`}
                  onClick={() => flip(i)}
                >
                  <div className="flip-inner">
                    <div className="flip-face flip-face--back">
                      <span>✦</span>
                    </div>
                    <div className="flip-face flip-face--front">
                      <span className="flip-symbol">✦</span>
                    </div>
                  </div>
                </div>
                <div className="reading-position">{position}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
