import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div className="page">
      <div className="auth-card">
        <h1 className="auth-title">Вход</h1>
        <p className="auth-sub">С возвращением. Карты ждали вас.</p>
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-field">
            <label htmlFor="login">Логин</label>
            <input
              id="login"
              className="input"
              type="text"
              placeholder="ваш логин"
              autoComplete="username"
            />
          </div>
          <div className="form-field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              className="input"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Войти
          </button>
        </form>
        <p className="auth-alt">
          Впервые здесь? <Link to="/register">Зарегистрируйтесь</Link>
        </p>
      </div>
    </div>
  );
}
