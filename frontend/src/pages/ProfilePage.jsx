import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import HistoryList from "../components/HistoryList";

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    login: user?.login || "",
  });
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [readings, setReadings] = useState(null);

  useEffect(() => {
    if (!user) return;
    api("/readings/history", { auth: true })
      .then(setReadings)
      .catch(() => setReadings([]));
  }, [user]);

  if (!user) {
    return (
      <div className="page">
        <h1 className="page-title">Личный кабинет</h1>
        <div className="page-stub">
          <p>Кабинет доступен вошедшим пользователям.</p>
          <Link to="/login" className="btn btn-primary">Войти</Link>
        </div>
      </div>
    );
  }

  const change = (e) => {
    setSaved(false);
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const validate = () => {
    if (form.name.trim().length < 2) return "Имя — минимум 2 символа";
    if (form.login.trim().length < 3) return "Логин — минимум 3 символа";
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
      await updateProfile(form.name.trim(), form.login.trim());
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">Личный кабинет</h1>

      <div className="auth-card profile-card">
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
          {error && <div className="form-error">{error}</div>}
          {saved && <div className="form-success">Изменения сохранены</div>}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Сохраняем…" : "Сохранить"}
          </button>
        </form>
        <button className="btn-text profile-logout" onClick={logout}>
          Выйти из аккаунта
        </button>
      </div>

      <section className="profile-history">
        <h2 className="profile-history-title">История гаданий</h2>
        {readings === null && <div className="loader" />}
        {readings && readings.length === 0 && (
          <p className="profile-history-empty">Раскладов пока нет.</p>
        )}
        {readings && readings.length > 0 && (
          <div className="profile-history-scroll">
            <HistoryList readings={readings} />
          </div>
        )}
      </section>
    </div>
  );
}
