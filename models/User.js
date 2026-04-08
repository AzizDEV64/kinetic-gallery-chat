const mongoose = require('mongoose');
const { commerceDB } = require('../config/db');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true, select: false },
    phone: { type: String },
    role: { type: String, default: 'User' }
}, { timestamps: true });

const User = commerceDB.model('User', userSchema, 'users');
module.exports = User;
