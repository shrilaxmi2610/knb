const express = require('express');
const router = express.Router();
const { getDashboard, getAccountDetails } = require('../controllers/accountController');
const auth = require('../middleware/auth');

router.get('/dashboard', auth, getDashboard);
router.get('/details', auth, getAccountDetails);

module.exports = router;
