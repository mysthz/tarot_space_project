import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";

const SUITS = [
  ["Жезлов", "Жезлы"],
  ["Кубков", "Кубки"],
  ["Мечей", "Мечи"],
  ["Пентаклей", "Пентакли"],
];

function cardGroup(name) {
  for (const [genitive, label] of SUITS) {
    if (name.includes(genitive)) return label;
  }
  return "Старшие арканы";
}

export default function CardDetailPage() {
  const { id } = useParams();
  const [card, setCard] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    api(`/cards/${id}`)
      .then(setCard)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <div className="page">
      <Link to="/cards" className="back-link">← К справочнику</Link>

      {error && <div className="page-stub">{error}</div>}
      {!error && card === undefined && <div className="loader" />}

      {card === null && !error && (
        <div className="page-stub">Карта не найдена.</div>
      )}

      {card && (
        <div className="card-detail">
          <div className="card-detail-img">
            <span>✦</span>
            <img src={card.image_url} alt={card.name} />
          </div>
          <div className="card-detail-info">
            <h1 className="page-title">{card.name}</h1>
            <span className="catalog-group card-detail-group">
              {cardGroup(card.name)}
            </span>
            <p className="card-detail-desc">{card.description}</p>

            <div className="card-values">
              <div className="card-value">
                <h3>Прямое положение</h3>
                <p>{card.base_upright}</p>
              </div>
              <div className="card-value">
                <h3>Перевёрнутое положение</h3>
                <p>{card.base_reversed}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
