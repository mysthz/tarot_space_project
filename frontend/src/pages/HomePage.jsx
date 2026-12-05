import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-badge">✦ Онлайн-гадания ✦</div>
        <h1 className="hero-title">Tarot Space</h1>
        <p className="hero-sub">
          Вселенная уже знает ответ. Осталось лишь открыть карты.
        </p>
        <div className="hero-actions">
          <Link to="/spreads" className="btn btn-primary">Начать гадание</Link>
          <Link to="/cards" className="btn btn-ghost">Справочник карт</Link>
        </div>
      </section>
    </div>
  );
}
