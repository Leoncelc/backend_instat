//backend/routes/presenceUserRoutes.js
const express = require('express');
const router = express.Router();
const presenceUserController = require('../controllers/presenceUserController');
const verifyToken = require('../middleware/authUserMiddleware'); // ✅ Corriger le chemin

// Route de test pour vérifier la connexion
router.get('/test', (req, res) => {
  res.json({ message: 'API Présence OK' });
});

// Enregistrer l'arrivée de l'employé
router.post('/arrival', verifyToken, presenceUserController.recordArrival);

// Enregistrer le départ de l'employé
router.post('/departure', verifyToken, presenceUserController.recordDeparture);

// Récupérer l'historique de présence
router.get('/history/:employeeId', verifyToken, presenceUserController.getPresenceHistory);

// Récupérer le record du jour
router.get('/today/:employeeId', verifyToken, presenceUserController.getTodayRecord);

// Récupérer le statut du jour
router.get('/status/today/:employeeId', verifyToken, presenceUserController.getTodayStatus);

module.exports = router;