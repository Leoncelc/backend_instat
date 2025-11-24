// routes/authUserRoutes.js
const express = require('express');
const router = express.Router();
const { loginUser } = require('../controllers/authUserController');

// Route de connexion utilisateur
router.post('/login', loginUser);

module.exports = router;
