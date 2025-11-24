const express = require('express');
const router = express.Router();
const {
  getServices,
  addService,
  updateService,
  deleteService
} = require('../controllers/serviceController');

// Toutes les routes sont relatives à "/api/services"
router.get('/', getServices);
router.post('/', addService);
router.put('/:id', updateService);
router.delete('/:id', deleteService);

module.exports = router;
