const express = require('express');
const router = express.Router();
const authUser = require('../middleware/authUserMiddleware');
const congeUserController = require('../controllers/congeUserController');

// ✅ Routes employé
router.get('/user', authUser, congeUserController.getCongeByUser);
router.post('/user/ajouter', authUser, congeUserController.addConge);
router.post('/user/annuler', authUser, congeUserController.cancelConge);

module.exports = router;
