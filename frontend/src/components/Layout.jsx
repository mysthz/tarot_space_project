import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">✦ Tarot Space</Link>
          <nav className="nav">
            <NavLink to="/spreads">Расклады</NavLink>
            <NavLink to="/cards">Карты</NavLink>
            {user && <NavLink to="/history">История</NavLink>}
          </nav>
          <div className="header-auth">
            {user ? (
              <>
                <span className="user-chip">✦ {user.name}</span>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Войти</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Регистрация</Link>
              </>
            )}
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
