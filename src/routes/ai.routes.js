
const express = require('express');
const router = express.Router();

const { chat } = require('../controllers/ai.controller');
const authenticateToken = require('../middleware/auth.middleware');

// Protected AI route
router.post('/chat', authenticateToken, chat);

module.exports = router;
