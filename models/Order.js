const mongoose = require('mongoose');
const { commerceDB } = require('../config/db');

const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId },
    title: { type: String },
    image: { type: String },
    size: { type: String },
    color: { type: String },
    quantity: { type: Number },
    unitPrice: { type: Number },
    discountSaved: { type: Number, default: 0 },
    totalPrice: { type: Number }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [orderItemSchema],
    totalAmount: { type: Number },
    totalDiscount: { type: Number, default: 0 },
    status: { type: String },
    createdAt: { type: Date }
}, { timestamps: true });

const Order = commerceDB.model('Order', orderSchema, 'orders');
module.exports = Order;
