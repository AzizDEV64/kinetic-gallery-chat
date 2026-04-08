const mongoose = require('mongoose');
require('dotenv').config();

const commerceDB = mongoose.createConnection(process.env.COMMERCE_DB_URI);
commerceDB.on('connected', () => console.log('✓ Commerce DB (Read-Only) connected.'));
commerceDB.on('error', (err) => console.error('✗ Commerce DB error:', err));

const chatDB = mongoose.createConnection(process.env.CHAT_DB_URI);
chatDB.on('connected', () => console.log('✓ Chat Server DB connected.'));
chatDB.on('error', (err) => console.error('✗ Chat DB error:', err));

module.exports = { commerceDB, chatDB };
