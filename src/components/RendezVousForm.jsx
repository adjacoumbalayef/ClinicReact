import { useState } from "react";

function RendezVousForm({
  rendezVous,
  setRendezVous,
  patients,
  medecins,
  notifier,
}) {
  const [patientId, setPatientId] = useState("");
  const [medecinId, setMedecinId] = useState("");
  const [date, setDate] = useState("");
  const [heure, setHeure] = useState("");
  const [motif, setMotif] = useState("");
  const [editId, setEditId] = useState(null);
  const [recherche, setRecherche] = useState("");
  const [filtreDate, setFiltreDate] = useState("");

  const aujourdHui = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");

  const reinitialiser = () => {
    setPatientId("");
    setMedecinId("");
    setDate("");
    setHeure("");
    setMotif("");
    setEditId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!patients.some((p) => p.id === patientId)) {
      notifier("Sélectionne un patient valide.");
      return;
    }

    if (!medecins.some((m) => m.id === medecinId)) {
      notifier("Sélectionne un médecin valide.");
      return;
    }

    const rdv = {
      id: editId ?? crypto.randomUUID(),
      patientId,
      medecinId,
      date,
      heure,
      motif: motif.trim(),
    };

    if (editId !== null) {
      setRendezVous((anciens) =>
        anciens.map((r) => (r.id === editId ? rdv : r))
      );
      notifier("Rendez-vous modifié avec succès.");
    } else {
      setRendezVous((anciens) => [...anciens, rdv]);
      notifier("Rendez-vous planifié avec succès.");
    }

    reinitialiser();
  };

  const modifier = (rdv) => {
    setPatientId(rdv.patientId);
    setMedecinId(rdv.medecinId);
    setDate(rdv.date);
    setHeure(rdv.heure);
    setMotif(rdv.motif);
    setEditId(rdv.id);
  };

  const annuler = (id) => {
    if (!window.confirm("Veux-tu annuler ce rendez-vous ?")) return;

    setRendezVous((anciens) => anciens.filter((r) => r.id !== id));

    if (editId === id) reinitialiser();

    notifier("Rendez-vous annulé.");
  };

  const rendezVousFiltres = rendezVous.filter((r) => {
    const patient = patients.find((p) => p.id === r.patientId);
    const medecin = medecins.find((m) => m.id === r.medecinId);

    const texte = [
      patient?.nom || "",
      medecin?.nom || "",
      r.motif || "",
    ].join(" ").toLowerCase();

    const correspondRecherche = texte.includes(
      recherche.toLowerCase()
    );

    const correspondDate = !filtreDate || r.date === filtreDate;

    return correspondRecherche && correspondDate;
  });

  return (
    <section className="section-card">
      <h2>Gestion des rendez-vous</h2>

      <form onSubmit={handleSubmit}>
        <label>Patient</label>
        <select
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          required
        >
          <option value="">Choisir un patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </select>

        <label>Médecin</label>
        <select
          value={medecinId}
          onChange={(e) => setMedecinId(e.target.value)}
          required
        >
          <option value="">Choisir un médecin</option>
          {medecins.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nom} — {m.specialite}
            </option>
          ))}
        </select>

        <label>Date</label>
        <input
          type="date"
          min={aujourdHui}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Heure</label>
        <input
          type="time"
          value={heure}
          onChange={(e) => setHeure(e.target.value)}
          required
        />

        <label>Motif du rendez-vous</label>
        <input
          type="text"
          placeholder="Ex. : consultation générale"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          required
        />

        <div className="form-actions">
          <button type="submit" className="primary-button">
            {editId !== null
              ? "Enregistrer les modifications"
              : "Planifier le rendez-vous"}
          </button>

          {editId !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={reinitialiser}
            >
              Annuler la modification
            </button>
          )}
        </div>
      </form>

      <div className="list-header">
        <h3>Liste des rendez-vous ({rendezVous.length})</h3>

        <input
          type="search"
          placeholder="Rechercher un patient, médecin..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        <label>Filtrer par date</label>
        <input
          type="date"
          value={filtreDate}
          onChange={(e) => setFiltreDate(e.target.value)}
        />

        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setRecherche("");
            setFiltreDate("");
          }}
        >
          Effacer les filtres
        </button>
      </div>

      {rendezVousFiltres.length === 0 ? (
        <p className="empty-message">Aucun rendez-vous trouvé.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Médecin</th>
                <th>Date</th>
                <th>Heure</th>
                <th>Motif</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {rendezVousFiltres.map((r) => {
                const patient = patients.find(
                  (p) => p.id === r.patientId
                );

                const medecin = medecins.find(
                  (m) => m.id === r.medecinId
                );

                return (
                  <tr key={r.id}>
                    <td>{patient?.nom || "Patient supprimé"}</td>
                    <td>{medecin?.nom || "Médecin supprimé"}</td>
                    <td>{r.date}</td>
                    <td>{r.heure}</td>
                    <td>{r.motif}</td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => modifier(r)}
                      >
                        Modifier
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => annuler(r.id)}
                      >
                        Annuler le RDV
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RendezVousForm;