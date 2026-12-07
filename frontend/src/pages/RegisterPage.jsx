import { Link } from "react-router-dom";

export default function RegisterPage() {
  return (
    <div className="page">
      <div className="auth-card">
        <h1 className="auth-title">Регистрация</h1>
        <p className="auth-sub">Создайте аккаунт, чтобы сохранять расклады.</p>
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-field">
            <label htmlFor="name">Имя</label>
            <input
              id="name"
              className="input"
              type="text"
              autoComplete="name"
            />
          </div>
          <div className="form-field">
            <label htmlFor="login">Логин</label>
            <input
              id="login"
              className="input"
              type="text"
              autoComplete="username"
            />
          </div>
          <div className="form-field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              className="input"
              type="password"
              placeholder="минимум 6 символов"
              autoComplete="new-password"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Зарегистрироваться
          </button>
        </form>
        <p className="auth-alt">
          Уже с нами? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}
