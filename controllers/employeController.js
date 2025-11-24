const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// Lister tous les employés avec le nom du service
exports.getEmployes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.id_employe, e.nom_employe, e.prenom_employe, e.email_employe, e.adresse_employe, e.poste, e.photo, e.id_service, s.nom_service
      FROM employe e
      LEFT JOIN service s ON e.id_service = s.id_service
    `);
    res.json(rows);
  } catch (error) {
    console.error('Erreur getEmployes:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Ajouter un employé
exports.addEmploye = async (req, res) => {
  const { nom_employe, prenom_employe, email_employe, adresse_employe, poste, id_service } = req.body;
  const photo = req.file ? req.file.filename : null;

  try {
    const [result] = await db.query(
      `INSERT INTO employe 
       (nom_employe, prenom_employe, email_employe, adresse_employe, poste, id_service, photo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nom_employe, prenom_employe, email_employe, adresse_employe, poste, id_service, photo]
    );

    res.json({
      id_employe: result.insertId,
      nom_employe,
      prenom_employe,
      email_employe,
      adresse_employe,
      poste,
      id_service,
      photo
    });
  } catch (error) {
    console.error('Erreur addEmploye:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Modifier un employé
exports.updateEmploye = async (req, res) => {
  const { id } = req.params;
  const { nom_employe, prenom_employe, email_employe, adresse_employe, poste, id_service } = req.body;
  const newPhoto = req.file ? req.file.filename : null;

  try {
    // Récupérer l'employé existant
    const [rows] = await db.query('SELECT photo FROM employe WHERE id_employe = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Employé non trouvé' });

    const oldPhoto = rows[0].photo;

    // Supprimer l'ancienne photo seulement si une nouvelle est uploadée
    if (newPhoto && oldPhoto) {
      const oldPath = path.join(__dirname, '../uploads', oldPhoto);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    // Mettre à jour l'employé, en conservant l'ancienne photo si aucune nouvelle
    await db.query(
      `UPDATE employe 
       SET nom_employe = ?, prenom_employe = ?, email_employe = ?, adresse_employe = ?, poste = ?, id_service = ?, photo = ?
       WHERE id_employe = ?`,
      [nom_employe, prenom_employe, email_employe, adresse_employe, poste, id_service, newPhoto || oldPhoto, id]
    );

    res.json({
      id_employe: parseInt(id),
      nom_employe,
      prenom_employe,
      email_employe,
      adresse_employe,
      poste,
      id_service,
      photo: newPhoto || oldPhoto
    });
  } catch (error) {
    console.error('Erreur updateEmploye:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Supprimer un employé
exports.deleteEmploye = async (req, res) => {
  const { id } = req.params;
  try {
    // Récupérer la photo pour la supprimer du dossier
    const [rows] = await db.query('SELECT photo FROM employe WHERE id_employe = ?', [id]);
    if (rows.length > 0 && rows[0].photo) {
      const photoPath = path.join(__dirname, '../uploads', rows[0].photo);
      if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
    }

    // Supprimer l'employé
    await db.query('DELETE FROM employe WHERE id_employe = ?', [id]);

    res.json({ message: 'Employé supprimé' });
  } catch (error) {
    console.error('Erreur deleteEmploye:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
