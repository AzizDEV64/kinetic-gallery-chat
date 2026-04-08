const ChatSession = require('../models/ChatSession');
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const Order = require('../models/Order');

exports.renderChatPanel = (req, res) => res.render('admin-chat', { title: 'Admin Chat Panel', admin: req.user });

exports.createSession = async (req, res) => {
    try {
        const { customerId, customerName } = req.body;
        
        // Count how many sessions this customer has had (active + closed)
        const sessionCount = await ChatSession.countDocuments({ customerId });
        const chatNumber = sessionCount + 1;
        const displayName = `${customerName}#${chatNumber}`;

        // Always create a new session (no reuse of old ones)
        const session = await ChatSession.create({
            customerId,
            customerName: displayName,
            status: 'active'
        });

        res.status(201).json({ success: true, session });
    } catch (err) { res.status(500).json({ success: false, error: err.message }); }
};

exports.getActiveSessions = async (req, res) => {
    try {
        const sessions = await ChatSession.find({ hasMessages: true }).sort({ startedAt: -1 });
        res.json({ success: true, data: sessions });
    } catch (err) { res.status(500).json({ success: false, error: err.message }); }
};

exports.getChatHistory = async (req, res) => {
    try {
        await ChatSession.findByIdAndUpdate(req.params.sessionId, { unreadCount: 0 });
        const messages = await ChatMessage.find({ sessionId: req.params.sessionId }).sort({ timestamp: 1 });
        res.json({ success: true, data: messages });
    } catch (err) { res.status(500).json({ success: false, error: err.message }); }
};

exports.getCustomerDetails = async (req, res) => {
    try {
        const user = await User.findById(req.params.customerId).select('-password');
        const orders = await Order.find({ user: req.params.customerId }).sort({ createdAt: -1 });
        res.json({ success: true, customer: user, orders });
    } catch (err) { res.status(500).json({ success: false, error: err.message }); }
};
