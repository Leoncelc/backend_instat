const express = require('express');
const router = express.Router();
const authUser = require('../middleware/authUserMiddleware'); // Assurez-vous que ce middleware est correct
const absenceUserController = require('../controllers/absenceUserController');

// 🚧 Routes employé pour les absences 🚧

// ✅ Obtenir toutes les demandes d'absence de l'utilisateur
router.get('/user', authUser, absenceUserController.getAbsenceByUser);

// ✅ Ajouter une nouvelle demande d'absence
router.post('/user/ajouter', authUser, absenceUserController.addAbsence);

// ✅ Annuler une demande d'absence (si statut = 'en attente')
router.post('/user/annuler', authUser, absenceUserController.cancelAbsence);

module.exports = router;