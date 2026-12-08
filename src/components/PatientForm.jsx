import { useState } from "react";

function PatientForm({ patients, setPatients, notifier }) {
  const [nom, setNom] = useState("");
  const [age, setAge] = useState("");
  const [telephone, setTelephone] = useState("");
  const [editId, setEditId] = useState(null);
  const [recherche, setRecherche] = useState("");

  const reinitialiser = () => {
    setNom("");
    setAge("");
    setTelephone("");
    setEditId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const patient = {
      id: editId ?? crypto.randomUUID(),
      nom: nom.trim(),
      age: Number(age),
      telephone: telephone.trim(),
    };

    if (editId !== null) {
      setPatients((anciens) =>
        anciens.map((p) => (p.id === editId ? patient : p))
      );
      notifier("Patient modifié avec succès.");
    } else {
      setPatients((anciens) => [...anciens, patient]);
      notifier("Patient ajouté avec succès.");
    }

    reinitialiser();
  };

  const modifier = (patient) => {
    setNom(patient.nom);
    setAge(String(patient.age));
    setTelephone(patient.telephone);
    setEditId(patient.id);
  };

  const supprimer = (id) => {
    if (!window.confirm("Voulez-vous supprimer ce patient ?")) return;

    setPatients((anciens) => anciens.filter((p) => p.id !== id));

    if (editId === id) reinitialiser();

    notifier("Patient supprimé.");
  };

  const patientsFiltres = patients.filter((p) =>
    `${p.nom} ${p.telephone}`.toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <section className="section-card">
      <h2>Gestion des patients</h2>

      <form onSubmit={handleSubmit}>
        <label>Nom complet</label>
        <input
          type="text"
          placeholder="Nom et prénom"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />

        <label>Âge</label>
        <input
          type="number"
          placeholder="Âge"
          min="0"
          max="130"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />

        <label>Téléphone</label>
        <input
          type="tel"
          placeholder="Ex. : 771234567"
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          required
        />

        <div className="form-actions">
          <button type="submit" className="primary-button">
            {editId !== null ? "Enregistrer les modifications" : "Ajouter le patient"}
          </button>

          {editId !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={reinitialiser}
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="list-header">
        <h3>Liste des patients ({patients.length})</h3>

        <input
          type="search"
          placeholder="Rechercher un patient..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      {patientsFiltres.length === 0 ? (
        <p className="empty-message">Aucun patient trouvé.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Âge</th>
                <th>Téléphone</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {patientsFiltres.map((p) => (
                <tr key={p.id}>
                  <td>{p.nom}</td>
                  <td>{p.age} ans</td>
                  <td>{p.telephone}</td>
                  <td className="actions-cell">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => modifier(p)}
                    >
                      Modifier
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => supprimer(p.id)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default PatientForm;