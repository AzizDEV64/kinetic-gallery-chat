const mongoose = require('mongoose');
const { chatDB } = require('../config/db');

const chatSessionSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId },
    customerName: { type: String, required: true },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
    hasMessages: { type: Boolean, default: false },
    unreadCount: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    closedAt: { type: Date }
}, { timestamps: true });

const ChatSession = chatDB.model('ChatSession', chatSessionSchema);
module.exports = ChatSession;
