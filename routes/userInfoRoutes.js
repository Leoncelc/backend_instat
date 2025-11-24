//Backend/routes/userInfoRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/authUserMiddleware'); // ← Utilise le middleware commun !

// Route : récupérer les infos de l'employé connecté
router.get('/me', verifyToken, async (req, res) => {
  try {
    console.log('🔍 User from token:', req.user);
    
    const [rows] = await db.query(
      `SELECT e.id_employe, e.nom_employe, e.prenom_employe, e.email_employe, 
              e.adresse_employe, e.poste, e.photo, s.nom_service
       FROM employe e
       LEFT JOIN service s ON e.id_service = s.id_service
       WHERE e.id_employe = (SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?)`,
      [req.user.id_utilisateur]
    );

    if (rows.length === 0) {
      console.log('❌ Aucun employé trouvé pour id_utilisateur:', req.user.id_utilisateur);
      return res.status(404).json({ message: 'Employé introuvable' });
    }

    console.log('✅ Employé trouvé:', rows[0]);
    res.json(rows[0]);
  } catch (error) {
    console.error('❌ Erreur /me:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;