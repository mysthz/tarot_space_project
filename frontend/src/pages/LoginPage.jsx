import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ login: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.id]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(form.login, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="auth-card">
        <h1 className="auth-title">Вход</h1>
        <p className="auth-sub">С возвращением. Карты ждали вас.</p>
        <form className="form" onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="login">Логин</label>
            <input
              id="login"
              className="input"
              type="text"
              value={form.login}
              onChange={change}
              autoComplete="username"
            />
          </div>
          <div className="form-field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              className="input"
              type="password"
              value={form.password}
              onChange={change}
              autoComplete="current-password"
            />
          </div>
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Входим…" : "Войти"}
          </button>
        </form>
        <p className="auth-alt">
          Впервые здесь? <Link to="/register">Зарегистрируйтесь</Link>
        </p>
      </div>
    </div>
  );
}
