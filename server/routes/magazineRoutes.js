const express = require('express');
const { body } = require('express-validator');
const { uploadPdf } = require('../middleware/upload');
const { requireAdmin } = require('../middleware/auth');
const {
  uploadMagazine,
  listMagazines,
  getMagazineById,
  deleteMagazine,
  getMagazinePage
} = require('../controllers/magazineController');

const router = express.Router();

const magazineValidators = [
  body('title').isString().notEmpty(),
  body('month').isInt({ min: 1, max: 12 }),
  body('year').isInt({ min: 1900 }),
  body('magazineId').optional().isInt({ min: 1 })
];

router.post('/upload', requireAdmin, uploadPdf, magazineValidators, uploadMagazine);
router.get('/', listMagazines);
router.get('/:id/pages/:pageNumber', getMagazinePage);
router.get('/:id', getMagazineById);
router.delete('/:id', requireAdmin, deleteMagazine);

module.exports = router;
