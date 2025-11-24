const express = require('express');
const router = express.Router();
const upload = require('../upload/upload');
const {
  getEmployes,
  addEmploye,
  updateEmploye,
  deleteEmploye
} = require('../controllers/employeController');

// Routes CRUD
router.get('/', getEmployes);
router.post('/', upload.single('photo'), addEmploye);
router.put('/:id', upload.single('photo'), updateEmploye);
router.delete('/:id', deleteEmploye);

module.exports = router;
