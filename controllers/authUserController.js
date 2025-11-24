const jwt = require('jsonwebtoken');
const db = require('../config/db');
const bcrypt = require('bcrypt');

const JWT_SECRET = 'ton_secret_ici'; // à mettre dans .env

// Connexion utilisateur (Employé)
exports.loginUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM utilisateur WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ message: 'Nom d’utilisateur introuvable.' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Mot de passe incorrect.' });

    // Générer un token JWT
    const token = jwt.sign(
      { id_utilisateur: user.id_utilisateur, role: user.role },
      JWT_SECRET,
      { expiresIn: '2h' } // durée de validité
    );

    res.json({
      token,
      id_utilisateur: user.id_utilisateur,
      username: user.username,
      role: user.role,
      id_employe: user.id_employe
    });

  } catch (error) {
    console.error('Erreur loginUser:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
};
