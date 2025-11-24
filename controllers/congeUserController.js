const db = require("../config/db");

// ✅ Obtenir toutes les demandes de congé de l'utilisateur connecté
exports.getCongeByUser = async (req, res) => {
  try {
    const id_utilisateur = req.user.id_utilisateur; // récupéré depuis le token

    // 🔹 Vérifier si l'utilisateur existe
    const [userRows] = await db.query(
      "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
      [id_utilisateur]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const id_employe = userRows[0].id_employe;

    // 🔹 Récupérer les congés de cet employé avec son statut
    const [rows] = await db.query(
      `SELECT 
          c.id_conge, 
          e.nom_employe, 
          e.prenom_employe, 
          c.date_demande, 
          c.date_debut, 
          c.date_fin, 
          c.nombre_jour, 
          c.motif, 
          c.statut
        FROM conge c
        JOIN employe e ON c.id_employe = e.id_employe
        WHERE c.id_employe = ?
        ORDER BY c.date_demande DESC`,
      [id_employe]
    );

    // ⚡ S'assurer qu'il y a toujours un statut à afficher
    const transformed = rows.map(r => ({
      ...r,
      statut: r.statut || "en attente"
    }));

    res.json(transformed);
  } catch (error) {
    console.error("❌ Erreur getCongeByUser:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des congés" });
  }
};

// ✅ Ajouter une demande de congé
exports.addConge = async (req, res) => {
  try {
    const id_utilisateur = req.user.id_utilisateur;
    const { date_debut, date_fin, nombre_jour, motif } = req.body;

    // Récupérer id_employe
    const [userRows] = await db.query(
      "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
      [id_utilisateur]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const id_employe = userRows[0].id_employe;

    // ✅ Insertion avec statut par défaut 'en attente'
    const [result] = await db.query(
      `INSERT INTO conge 
        (id_employe, date_demande, date_debut, date_fin, nombre_jour, motif, statut)
       VALUES (?, NOW(), ?, ?, ?, ?, 'en attente')`,
      [id_employe, date_debut, date_fin, nombre_jour, motif]
    );

    res.status(201).json({
      id_conge: result.insertId,
      id_employe,
      date_demande: new Date(),
      date_debut,
      date_fin,
      nombre_jour,
      motif,
      statut: "en attente",
    });
  } catch (error) {
    console.error("❌ Erreur addConge:", error);
    res.status(500).json({ message: "Erreur lors de l'ajout du congé" });
  }
};

// ✅ Annuler une demande
exports.cancelConge = async (req, res) => {
  try {
    const id_utilisateur = req.user.id_utilisateur;
    const { id_conge } = req.body;

    const [userRows] = await db.query(
      "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
      [id_utilisateur]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    const id_employe = userRows[0].id_employe;

    // ✅ Supprimer uniquement si statut = 'en attente'
    const [deleteResult] = await db.query(
      "DELETE FROM conge WHERE id_conge = ? AND id_employe = ? AND statut = 'en attente'",
      [id_conge, id_employe]
    );

    if (deleteResult.affectedRows === 0) {
      return res.status(400).json({
        message: "Impossible d'annuler ce congé (non trouvé ou déjà validé/refusé)",
      });
    }

    res.json({ message: "Demande annulée avec succès ✅" });
  } catch (error) {
    console.error("❌ Erreur cancelConge:", error);
    res.status(500).json({ message: "Erreur lors de l'annulation du congé" });
  }
};
