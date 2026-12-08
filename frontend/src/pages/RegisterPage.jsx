import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", login: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.id]: e.target.value });

  const validate = () => {
    if (form.name.trim().length < 2) return "Имя — минимум 2 символа";
    if (form.login.trim().length < 3) return "Логин — минимум 3 символа";
    if (form.password.length < 6) return "Пароль — минимум 6 символов";
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const invalid = validate();
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await register(form.name.trim(), form.login.trim(), form.password);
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
        <h1 className="auth-title">Регистрация</h1>
        <p className="auth-sub">Создайте аккаунт, чтобы сохранять расклады.</p>
        <form className="form" onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="name">Имя</label>
            <input
              id="name"
              className="input"
              type="text"
              value={form.name}
              onChange={change}
              autoComplete="name"
            />
          </div>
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
              placeholder="минимум 6 символов"
              value={form.password}
              onChange={change}
              autoComplete="new-password"
            />
          </div>
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Создаём аккаунт…" : "Зарегистрироваться"}
          </button>
        </form>
        <p className="auth-alt">
          Уже с нами? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}
