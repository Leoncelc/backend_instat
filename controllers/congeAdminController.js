const db = require('../config/db');

// ✅ Récupérer toutes les demandes de congé
exports.getAllConges = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
          c.*, 
          e.nom_employe AS nom, 
          e.prenom_employe AS prenom,
          e.email_employe AS email,
          e.poste AS poste,
          e.photo AS photo
       FROM conge c
       JOIN employe e ON c.id_employe = e.id_employe
       ORDER BY c.date_demande DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Erreur getAllConges:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// ✅ Valider une demande de congé
exports.validerConge = async (req, res) => {
  try {
    const { id_conge } = req.body;
    await db.query('UPDATE conge SET statut = "valide" WHERE id_conge = ?', [id_conge]);
    res.json({ message: 'Congé validé avec succès ✅' });
  } catch (error) {
    console.error('Erreur validerConge:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// ✅ Refuser une demande de congé
exports.refuserConge = async (req, res) => {
  try {
    const { id_conge } = req.body;
    await db.query('UPDATE conge SET statut = "refuse" WHERE id_conge = ?', [id_conge]);
    res.json({ message: 'Congé refusé avec succès ❌' });
  } catch (error) {
    console.error('Erreur refuserConge:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
