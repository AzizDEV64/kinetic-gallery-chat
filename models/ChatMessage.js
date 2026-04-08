const mongoose = require('mongoose');
const { chatDB } = require('../config/db');

const chatMessageSchema = new mongoose.Schema({
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession', required: true },
    sender: { type: String, enum: ['customer', 'admin'], required: true },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

const ChatMessage = chatDB.model('ChatMessage', chatMessageSchema);
module.exports = ChatMessage;
