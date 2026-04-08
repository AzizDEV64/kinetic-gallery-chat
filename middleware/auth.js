const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    let token;
    if (req.cookies && req.cookies.chat_admin_token) token = req.cookies.chat_admin_token;
    if (!token) return res.redirect('/login?error=Lütfen giriş yapın');

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        if (req.user.role !== 'Admin') return res.redirect('/login?error=Yetkisiz erişim');
        next();
    } catch (err) {
        return res.redirect('/login?error=Oturum süresi doldu');
    }
};

module.exports = { protect };
