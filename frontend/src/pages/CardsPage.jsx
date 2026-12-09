import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

export default function CardsPage() {
  const [cards, setCards] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api("/cards")
      .then(setCards)
      .catch((e) => setError(e.message));
  }, []);

  const q = query.trim().toLowerCase();
  const filtered =
    cards && q
      ? cards.filter(
          (card) =>
            card.name.toLowerCase().includes(q) ||
            cardGroup(card.name).toLowerCase().includes(q)
        )
      : cards;

  return (
    <div className="page">
      <h1 className="page-title">Справочник карт</h1>
      <p className="page-sub">
        {cards ? `Всего ${cards.length} карт.` : "Всего 78 карт."}
      </p>

      {error && <div className="page-stub">{error}</div>}
      {!error && cards === null && <div className="loader" />}

      {cards && (
        <>
          <div className="catalog-search">
            <input
              className="input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию…"
            />
          </div>

          {filtered.length > 0 ? (
            <div className="catalog-grid">
              {filtered.map((card) => (
                <Link key={card.id} to={`/cards/${card.id}`} className="catalog-tile">
                  <div className="catalog-card">
                    <span>✦</span>
                    <img
                      src={card.image_url}
                      alt={card.name}
                      onError={(e) => e.currentTarget.remove()}
                    />
                  </div>
                  <h2 className="catalog-name">{card.name}</h2>
                  <span className="catalog-group">{cardGroup(card.name)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="page-stub">Ничего не найдено.</div>
          )}
        </>
      )}
    </div>
  );
}
