import { NavLink, Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">✦ Tarot Space</Link>
          <nav className="nav">
            <NavLink to="/" end>Главная</NavLink>
            <NavLink to="/spreads">Расклады</NavLink>
            <NavLink to="/cards">Карты</NavLink>
            <NavLink to="/history">История</NavLink>
          </nav>
          <div className="header-auth">
            <Link to="/login" className="btn btn-ghost btn-sm">Войти</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Регистрация</Link>
          </div>
        </div>
      </header>
      <main className="container main">
        <Outlet />
      </main>
      <footer className="footer">✦ Tarot Space — магия карт онлайн ✦</footer>
    </div>
  );
}
