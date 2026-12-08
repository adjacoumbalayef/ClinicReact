import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

import Login from "./components/Login";
import PatientForm from "./components/PatientForm";
import MedecinForm from "./components/MedecinForm";
import RendezVousForm from "./components/RendezVousForm";
import "./App.css";

function lireDonnees(cle) {
  try {
    const donnees = localStorage.getItem(cle);
    const resultat = donnees ? JSON.parse(donnees) : [];

    return Array.isArray(resultat) ? resultat : [];
  } catch {
    return [];
  }
}

function App() {
  // Données de l'application
  const [patients, setPatients] = useState(() =>
    lireDonnees("clinique_patients")
  );

  const [medecins, setMedecins] = useState(() =>
    lireDonnees("clinique_medecins")
  );

  const [rendezVous, setRendezVous] = useState(() =>
    lireDonnees("clinique_rendezvous")
  );

  // Authentification et interface
  const [connecte, setConnecte] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [pageActive, setPageActive] = useState("dashboard");
  const [message, setMessage] = useState("");

  // Sauvegarde automatique des données
  useEffect(() => {
    localStorage.setItem(
      "clinique_patients",
      JSON.stringify(patients)
    );
  }, [patients]);

  useEffect(() => {
    localStorage.setItem(
      "clinique_medecins",
      JSON.stringify(medecins)
    );
  }, [medecins]);

  useEffect(() => {
    localStorage.setItem(
      "clinique_rendezvous",
      JSON.stringify(rendezVous)
    );
  }, [rendezVous]);

  // Notifications
  const notifier = (texte) => {
    setMessage(texte);
  };

  useEffect(() => {
    if (!message) return;

    const minuterie = setTimeout(() => {
      setMessage("");
    }, 3500);

    return () => clearTimeout(minuterie);
  }, [message]);

  // Date locale du jour au format AAAA-MM-JJ
  const maintenant = new Date();

  const aujourdHui = [
    maintenant.getFullYear(),
    String(maintenant.getMonth() + 1).padStart(2, "0"),
    String(maintenant.getDate()).padStart(2, "0"),
  ].join("-");

  // Rendez-vous du jour
  const rendezVousDuJour = rendezVous.filter(
    (rdv) => rdv.date === aujourdHui
  );

  // Export PDF
  const exporterPDF = (type) => {
    const doc = new jsPDF();

    let titre = "";
    let lignes = [];

    if (type === "patients") {
      titre = "Liste des patients";

      lignes = patients.map(
        (p, index) =>
          `${index + 1}. ${p.nom} | ${p.age} ans | Telephone : ${p.telephone}`
      );
    } else if (type === "medecins") {
      titre = "Liste des medecins";

      lignes = medecins.map(
        (m, index) =>
          `${index + 1}. ${m.nom} | ${m.specialite} | Telephone : ${m.telephone}`
      );
    } else {
      titre = "Liste des rendez-vous";

      lignes = rendezVous.map((rdv, index) => {
        const patient = patients.find(
          (p) => p.id === rdv.patientId
        );

        const medecin = medecins.find(
          (m) => m.id === rdv.medecinId
        );

        return (
          `${index + 1}. Patient : ${patient?.nom || "Inconnu"} | ` +
          `Medecin : ${medecin?.nom || "Inconnu"} | ` +
          `Date : ${rdv.date} | Heure : ${rdv.heure} | ` +
          `Motif : ${rdv.motif}`
        );
      });
    }

    doc.setFontSize(18);
    doc.text(titre, 15, 20);

    doc.setFontSize(10);

    if (lignes.length === 0) {
      doc.text("Aucune donnee disponible.", 15, 35);
    } else {
      let y = 35;

      lignes.forEach((ligne) => {
        const morceaux = doc.splitTextToSize(ligne, 180);
        const hauteur = morceaux.length * 6;

        if (y + hauteur > 280) {
          doc.addPage();
          y = 20;
        }

        doc.text(morceaux, 15, y);
        y += hauteur + 3;
      });
    }

    doc.save(`${type}-clinique.pdf`);
    notifier("Export PDF termine avec succes.");
  };

  // Déconnexion : retour à la page de connexion
  const deconnexion = () => {
    setConnecte(false);
    setPageActive("dashboard");
    setMessage("");
  };

  // Page de connexion
  if (!connecte) {
    return <Login onLogin={() => setConnecte(true)} />;
  }

  return (
    <div className={darkMode ? "app dark" : "app light"}>

      {/* EN-TÊTE */}
      <header className="topbar">
        <div>
          <h1>🏥 Clinique Santé</h1>
          <p>Gestion administrative de la clinique</p>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setDarkMode((ancien) => !ancien)}
          >
            {darkMode ? "☀️ Mode clair" : "🌙 Mode sombre"}
          </button>

          <button
            type="button"
            className="delete-button"
            onClick={deconnexion}
          >
            Déconnexion
          </button>
        </div>
      </header>

      {/* BARRE DE NAVIGATION */}
      <nav className="navbar">
        <button
          type="button"
          className={
            pageActive === "dashboard"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => setPageActive("dashboard")}
        >
          🏠 Tableau de bord
        </button>

        <button
          type="button"
          className={
            pageActive === "patients"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => setPageActive("patients")}
        >
          👥 Patients
        </button>

        <button
          type="button"
          className={
            pageActive === "medecins"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => setPageActive("medecins")}
        >
          🩺 Médecins
        </button>

        <button
          type="button"
          className={
            pageActive === "rendezVous"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => setPageActive("rendezVous")}
        >
          📅 Rendez-vous
        </button>
      </nav>

      <main className="container">

        {/* NOTIFICATIONS */}
        {message && (
          <div className="notification" role="status">
            <span>✓</span>
            {message}

            <button
              type="button"
              className="notification-close"
              onClick={() => setMessage("")}
              aria-label="Fermer la notification"
            >
              ×
            </button>
          </div>
        )}

        {/* PAGE TABLEAU DE BORD */}
        {pageActive === "dashboard" && (
          <>
            <section className="dashboard-section">
              <h2>Tableau de bord</h2>

              <div className="dashboard">

                <div className="card">
                  <span className="card-icon">👥</span>
                  <h3>Total patients</h3>
                  <p>{patients.length}</p>
                </div>

                <div className="card">
                  <span className="card-icon">🩺</span>
                  <h3>Total médecins</h3>
                  <p>{medecins.length}</p>
                </div>

                <div className="card">
                  <span className="card-icon">📅</span>
                  <h3>Total rendez-vous</h3>
                  <p>{rendezVous.length}</p>
                </div>

                <div className="card today-card">
                  <span className="card-icon">📌</span>
                  <h3>Rendez-vous du jour</h3>
                  <p>{rendezVousDuJour.length}</p>
                </div>

              </div>
            </section>

            {/* DÉTAIL DES RENDEZ-VOUS DU JOUR */}
            <section className="section-card">
              <h2>Rendez-vous d'aujourd'hui</h2>

              {rendezVousDuJour.length === 0 ? (
                <p className="empty-message">
                  Aucun rendez-vous prévu aujourd'hui.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Médecin</th>
                        <th>Heure</th>
                        <th>Motif</th>
                      </tr>
                    </thead>

                    <tbody>
                      {rendezVousDuJour.map((rdv) => {
                        const patient = patients.find(
                          (p) => p.id === rdv.patientId
                        );

                        const medecin = medecins.find(
                          (m) => m.id === rdv.medecinId
                        );

                        return (
                          <tr key={rdv.id}>
                            <td>
                              {patient?.nom || "Patient inconnu"}
                            </td>
                            <td>
                              {medecin?.nom || "Médecin inconnu"}
                            </td>
                            <td>{rdv.heure}</td>
                            <td>{rdv.motif}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* EXPORT PDF */}
            <section className="section-card">
              <h2>Exporter les données en PDF</h2>

              <div className="export-actions">
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => exporterPDF("patients")}
                >
                  📄 Exporter les patients
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => exporterPDF("medecins")}
                >
                  📄 Exporter les médecins
                </button>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => exporterPDF("rendez-vous")}
                >
                  📄 Exporter les rendez-vous
                </button>
              </div>
            </section>
          </>
        )}

        {/* PAGE PATIENTS */}
        {pageActive === "patients" && (
          <PatientForm
            patients={patients}
            setPatients={setPatients}
            notifier={notifier}
          />
        )}

        {/* PAGE MÉDECINS */}
        {pageActive === "medecins" && (
          <MedecinForm
            medecins={medecins}
            setMedecins={setMedecins}
            notifier={notifier}
          />
        )}

        {/* PAGE RENDEZ-VOUS */}
        {pageActive === "rendezVous" && (
          <RendezVousForm
            rendezVous={rendezVous}
            setRendezVous={setRendezVous}
            patients={patients}
            medecins={medecins}
            notifier={notifier}
          />
        )}

      </main>

      {/* PIED DE PAGE */}
      <footer className="footer">
        <p>
          Clinique Santé 2026 — Application de gestion administrative
        </p>
      </footer>

    </div>
  );
}

export default App;