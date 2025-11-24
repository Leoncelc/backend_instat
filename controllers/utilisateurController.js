// controllers/utilisateurController.js
const db = require('../config/db');
const bcrypt = require('bcrypt');

// 🔹 Lister tous les utilisateurs
exports.getUtilisateurs = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id_utilisateur, e.nom_employe, e.prenom_employe, e.email_employe,
             u.id_employe, u.username, u.role
      FROM utilisateur u
      JOIN employe e ON u.id_employe = e.id_employe
    `);
    res.json(rows);
  } catch (error) {
    console.error('Erreur getUtilisateurs:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Créer un compte utilisateur
exports.addUtilisateur = async (req, res) => {
  const { id_employe, username, password, role } = req.body;
  if (!id_employe || !username || !password) {
    return res.status(400).json({ message: 'Champs requis manquants' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO utilisateur (id_employe, username, password, role) VALUES (?, ?, ?, ?)',
      [id_employe, username, hashedPassword, role || 'Employé']
    );
    res.json({
      id_utilisateur: result.insertId,
      id_employe,
      username,
      role: role || 'Employé',
      message: 'Compte créé avec succès'
    });
  } catch (error) {
    console.error('Erreur addUtilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Modifier un compte utilisateur
exports.updateUtilisateur = async (req, res) => {
  const { id } = req.params;
  const { id_employe, username, password, role } = req.body;

  try {
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE utilisateur SET id_employe = ?, username = ?, password = ?, role = ? WHERE id_utilisateur = ?',
        [id_employe, username, hashedPassword, role, id]
      );
    } else {
      await db.query(
        'UPDATE utilisateur SET id_employe = ?, username = ?, role = ? WHERE id_utilisateur = ?',
        [id_employe, username, role, id]
      );
    }
    res.json({ message: 'Compte modifié avec succès' });
  } catch (error) {
    console.error('Erreur updateUtilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Supprimer un compte utilisateur
exports.deleteUtilisateur = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM utilisateur WHERE id_utilisateur = ?', [id]);
    res.json({ message: 'Compte supprimé avec succès' });
  } catch (error) {
    console.error('Erreur deleteUtilisateur:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// 🔹 Récupérer l’utilisateur connecté (utilisé dans /me)
exports.getMe = async (req, res) => {
  try {
    const id_utilisateur = req.user?.id_utilisateur; // récupéré via authMiddleware
    if (!id_utilisateur) {
      return res.status(401).json({ message: 'Utilisateur non authentifié' });
    }

    const [rows] = await db.query(
      'SELECT id_utilisateur, id_employe, username, role FROM utilisateur WHERE id_utilisateur = ?',
      [id_utilisateur]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Erreur getMe:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
