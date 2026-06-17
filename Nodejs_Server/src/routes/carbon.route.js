const express = require('express')
const authUser = require('../middleware/auth.middleware')
const router = express.Router();
const carbon_Calc = require('../controllers/carbon_cal.controller');

router.post('/carbon-calculate', carbon_Calc);

module.exports = router;