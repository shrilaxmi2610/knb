const express = require('express');
const router = express.Router();
const { getTransactions, transferFunds } = require('../controllers/transactionController');
const auth = require('../middleware/auth');

router.get('/', auth, getTransactions);
router.post('/transfer', auth, transferFunds);

module.exports = router;
