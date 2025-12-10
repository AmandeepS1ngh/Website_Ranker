const express = require('express');
const router = express.Router();
const competitorController = require('../controllers/competitorController');

router.post('/competitors', competitorController.findCompetitors);

module.exports = router;
