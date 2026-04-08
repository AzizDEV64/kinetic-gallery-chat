const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.get('/login', authController.renderLogin);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.post('/api/sessions', chatController.createSession);

router.get('/', protect, chatController.renderChatPanel);
router.get('/api/sessions', protect, chatController.getActiveSessions);
router.get('/api/sessions/:sessionId/messages', protect, chatController.getChatHistory);
router.get('/api/customer/:customerId', protect, chatController.getCustomerDetails);

module.exports = router;
