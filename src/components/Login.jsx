import { useState } from "react";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");

  const connexion = (e) => {
    e.preventDefault();

    if (username === "admin" && password === "admin123") {
      setErreur("");
      onLogin();
    } else {
      setErreur("Identifiant ou mot de passe incorrect.");
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={connexion}>
        <div className="login-icon">🏥</div>

        <h1>Clinique Santé</h1>
        <p>Connectez-vous à votre espace administratif.</p>

        <label htmlFor="username">Nom d'utilisateur</label>
        <input
          id="username"
          type="text"
          placeholder="Entrez votre identifiant"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          placeholder="Entrez votre mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {erreur && <p className="error-message">{erreur}</p>}

        <button type="submit" className="primary-button">
          Se connecter
        </button>

        <p className="login-help">
          Démo : admin / admin123
        </p>
      </form>
    </div>
  );
}

export default Login;