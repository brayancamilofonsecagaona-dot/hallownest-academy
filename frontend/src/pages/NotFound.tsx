import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="not-found">
            <img src="/avatars/zote.png" alt="Zote el Poderoso" className="not-found__img" />
            <p className="eyebrow">Error 404</p>
            <h1 className="page-title">Te perdiste en las cavernas</h1>
            <p className="muted">Ni Zote el Poderoso encuentra esta página.</p>
            <Link to="/dashboard" className="btn btn--primary">Volver al panel</Link>
        </div>
    );
}
