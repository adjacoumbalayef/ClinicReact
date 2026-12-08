import { useState } from "react";

const specialitesMedicales = [
  "Médecine générale",
  "Cardiologie",
  "Dermatologie",
  "Pédiatrie",
  "Gynécologie-obstétrique",
  "Ophtalmologie",
  "ORL",
  "Neurologie",
  "Psychiatrie",
  "Chirurgie générale",
  "Orthopédie",
  "Dentisterie",
  "Radiologie",
  "Endocrinologie",
  "Gastro-entérologie",
  "Pneumologie",
  "Néphrologie",
  "Urologie",
  "Rhumatologie",
  "Oncologie",
  "Anesthésie-réanimation",
  "Urgences",
  "Infectiologie",
  "Autre"
];

function MedecinForm({ medecins = [], setMedecins, notifier }) {
  const [nom, setNom] = useState("");
  const [specialite, setSpecialite] = useState("Médecine générale");
  const [telephone, setTelephone] = useState("");
  const [recherche, setRecherche] = useState("");
  const [medecinEnModification, setMedecinEnModification] =
    useState(null);

  function reinitialiserFormulaire() {
    setNom("");
    setSpecialite("Médecine générale");
    setTelephone("");
    setMedecinEnModification(null);
  }

  function enregistrerMedecin(e) {
    e.preventDefault();

    if (!nom.trim() || !telephone.trim() || !specialite) {
      notifier?.("Veuillez remplir tous les champs.");
      return;
    }

    if (medecinEnModification !== null) {
      setMedecins((anciens) =>
        anciens.map((medecin) =>
          medecin.id === medecinEnModification
            ? {
                ...medecin,
                nom: nom.trim(),
                specialite,
                telephone: telephone.trim()
              }
            : medecin
        )
      );

      notifier?.("Médecin modifié avec succès.");
    } else {
      const nouveauMedecin = {
        id:
          typeof crypto !== "undefined" &&
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`,
        nom: nom.trim(),
        specialite,
        telephone: telephone.trim()
      };

      setMedecins((anciens) => [...anciens, nouveauMedecin]);
      notifier?.("Médecin ajouté avec succès.");
    }

    reinitialiserFormulaire();
  }

  function modifierMedecin(medecin) {
    setMedecinEnModification(medecin.id);
    setNom(medecin.nom || "");
    setSpecialite(
      specialitesMedicales.includes(medecin.specialite)
        ? medecin.specialite
        : "Autre"
    );
    setTelephone(medecin.telephone || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function supprimerMedecin(id) {
    const confirmation = window.confirm(
      "Voulez-vous vraiment supprimer ce médecin ?"
    );

    if (!confirmation) return;

    setMedecins((anciens) =>
      anciens.filter((medecin) => medecin.id !== id)
    );

    if (medecinEnModification === id) {
      reinitialiserFormulaire();
    }

    notifier?.("Médecin supprimé.");
  }

  const medecinsFiltres = (medecins || []).filter((medecin) =>
    `${medecin.nom || ""} ${medecin.specialite || ""} ${
      medecin.telephone || ""
    }`
      .toLowerCase()
      .includes(recherche.toLowerCase())
  );

  return (
    <section className="medecins-page">
      <h2>Gestion des médecins</h2>
      <p>Ajoutez et gérez les médecins de votre clinique.</p>

      <div className="form-card">
        <h3>
          {medecinEnModification !== null
            ? "Modifier un médecin"
            : "Ajouter un médecin"}
        </h3>

        <form onSubmit={enregistrerMedecin}>
          <div className="form-group">
            <label htmlFor="medecin-nom">Nom complet</label>
            <input
              id="medecin-nom"
              type="text"
              placeholder="Ex. : Dr Awa Ndiaye"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="medecin-specialite">Spécialité médicale</label>
            <select
              id="medecin-specialite"
              value={specialite}
              onChange={(e) => setSpecialite(e.target.value)}
              required
            >
              {specialitesMedicales.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="medecin-telephone">Téléphone</label>
            <input
              id="medecin-telephone"
              type="tel"
              placeholder="Ex. : 77 123 45 67"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {medecinEnModification !== null
                ? "Enregistrer les modifications"
                : "Ajouter le médecin"}
            </button>

            {medecinEnModification !== null && (
              <button
                type="button"
                className="btn-secondary"
                onClick={reinitialiserFormulaire}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="form-card">
        <h3>Liste des médecins ({medecins.length})</h3>

        <input
          type="search"
          className="search-input"
          placeholder="Rechercher par nom, spécialité ou téléphone..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        {medecinsFiltres.length === 0 ? (
          <p className="empty-message">
            {recherche
              ? "Aucun médecin ne correspond à votre recherche."
              : "Aucun médecin enregistré pour le moment."}
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Spécialité</th>
                  <th>Téléphone</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {medecinsFiltres.map((medecin) => (
                  <tr key={medecin.id}>
                    <td>{medecin.nom}</td>
                    <td>{medecin.specialite}</td>
                    <td>{medecin.telephone}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => modifierMedecin(medecin)}
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => supprimerMedecin(medecin.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default MedecinForm;