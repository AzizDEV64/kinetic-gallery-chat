const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email }).select('+password');
        if (!user || user.role !== 'Admin' || !(await bcrypt.compare(password, user.password))) {
            return res.render('login', { error: 'Geçersiz bilgiler veya yetkisiz erişim' });
        }
        const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.cookie('chat_admin_token', token, { expires: new Date(Date.now() + 24*60*60*1000), httpOnly: true }).redirect('/');
    } catch (err) {
        res.render('login', { error: 'Giriş hatası' });
    }
};

exports.logout = (req, res) => {
    res.cookie('chat_admin_token', 'none', { expires: new Date(Date.now() + 5 * 1000), httpOnly: true }).redirect('/login');
};

exports.renderLogin = (req, res) => {
    res.render('login', { error: null });
};
