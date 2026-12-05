import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="page">
      <h1 className="page-title">404</h1>
      <div className="page-stub">
        Такой страницы нет. <Link to="/">Вернуться на главную</Link>
      </div>
    </div>
  );
}
