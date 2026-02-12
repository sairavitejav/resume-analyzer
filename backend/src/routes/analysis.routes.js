'use strict';

const express = require('express');
const { upload } = require('../middleware/upload');
const { analyze, getById } = require('../controllers/analysis.controller');

const router = express.Router();

router.post('/analyze', upload.single('file'), analyze);
router.get('/analyses/:id', getById);

module.exports = router;
