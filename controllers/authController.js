const db = require('../config/db');

exports.loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.query(
      'SELECT * FROM admin WHERE email = ? AND password = ?',
      [email, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const admin = rows[0];
    res.json({ message: 'Connexion réussie', admin });
  } catch (error) {
    console.error('Erreur lors de la connexion admin:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
