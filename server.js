require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
require('./config/db');
const { initSocket } = require('./utils/socket');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const server = http.createServer(app);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', chatRoutes);
initSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`✓ Admin Chat Panel on port ${PORT}`));
