import { Link } from "react-router-dom";

const SPREADS = [
  {
    id: "one_card",
    numeral: "I",
    title: "Карта дня",
    text: "Одна карта на весь день.",
    cards: 1,
  },
  {
    id: "three_cards",
    numeral: "II",
    title: "Три карты",
    text: "Откуда вы пришли, где стоите и куда держите путь.",
    cards: 3,
  },
  {
    id: "relationships",
    numeral: "III",
    title: "Любовь и отношения",
    text: "Ваши чувства, отношение партнёра и перспективы отношений в ближайшем будущем.",
    cards: 3,
  },
];

function CardSchematic({ count }) {
  return (
    <div className="mini-cards">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mini-card">
          <span>✦</span>
        </div>
      ))}
    </div>
  );
}

export default function SpreadsPage() {
  return (
    <div className="page">
      <h1 className="page-title">Расклады</h1>
      <p className="page-sub">Выберите, как лягут карты.</p>

      <div className="spread-list">
        {SPREADS.map((spread) => (
          <Link key={spread.id} to={`/reading/${spread.id}`} className="spread-row">
            <div className="spread-info">
              <span className="spread-numeral">{spread.numeral}</span>
              <h2 className="spread-name">{spread.title}</h2>
              <p className="spread-text">{spread.text}</p>
            </div>
            <CardSchematic count={spread.cards} />
          </Link>
        ))}
      </div>
    </div>
  );
}
