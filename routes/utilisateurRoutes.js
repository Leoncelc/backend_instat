const express = require('express');
const router = express.Router();
const utilisateurController = require('../controllers/utilisateurController');
const authMiddleware = require('../middleware/authUserMiddleware');

// Récupérer l’utilisateur connecté
router.get('/me', authMiddleware, utilisateurController.getMe);

// Gestion CRUD utilisateurs
router.get('/', utilisateurController.getUtilisateurs);
router.post('/', utilisateurController.addUtilisateur);
router.put('/:id', utilisateurController.updateUtilisateur);
router.delete('/:id', utilisateurController.deleteUtilisateur);

module.exports = router;
