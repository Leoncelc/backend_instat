const express = require('express');
const router = express.Router();
const authUser = require('../middleware/authUserMiddleware');
const permissionUserController = require('../controllers/permissionUserController');

// 🚧 Routes employé pour les permissions 🚧

// ✅ Obtenir toutes les demandes de permission de l'utilisateur
router.get('/user', authUser, permissionUserController.getPermissionByUser);

// ✅ Ajouter une nouvelle demande de permission
router.post('/user/ajouter', authUser, permissionUserController.addPermission);

// ✅ Annuler une demande de permission (si statut = 'en attente')
router.post('/user/annuler', authUser, permissionUserController.cancelPermission);

module.exports = router;