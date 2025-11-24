//backend/routes/presenceAdminRoutes.js
const express = require('express');
const router = express.Router();
const presenceAdminController = require('../controllers/presenceAdminController');
// ⚠️ Pas de middleware d'authentification (API publique)

// 📊 Récupérer l'historique complet de présence avec filtres
router.get('/historique', presenceAdminController.getAllPresenceHistory);

// 📈 Récupérer les statistiques de présence
router.get('/stats', presenceAdminController.getPresenceStats);

// 👥 Récupérer la liste des employés
router.get('/employes', presenceAdminController.getEmployees);

module.exports = router;