const SPREADS = [
  {
    numeral: "I",
    title: "Карта дня",
    text: "Одна карта на весь день.",
    layout: "one",
  },
  {
    numeral: "II",
    title: "Три карты",
    text: "Откуда вы пришли, где стоите и куда держите путь.",
    layout: "row",
  },
  {
    numeral: "III",
    title: "Отношения",
    text: "Ваши чувства, отношение партнёра и перспективы отношений в ближайшем будущем.",
    layout: "triangle",
  },
];

function CardSchematic({ layout }) {
  const count = layout === "one" ? 1 : 3;
  return (
    <div className={`mini-cards mini-cards--${layout}`}>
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
          <article key={spread.title} className="spread-row">
            <div className="spread-info">
              <span className="spread-numeral">{spread.numeral}</span>
              <h2 className="spread-name">{spread.title}</h2>
              <p className="spread-text">{spread.text}</p>
            </div>
            <CardSchematic layout={spread.layout} />
          </article>
        ))}
      </div>
    </div>
  );
}
