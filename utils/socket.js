const socketIO = require('socket.io');
const ChatMessage = require('../models/ChatMessage');
const ChatSession = require('../models/ChatSession');

exports.initSocket = (server) => {
    const io = socketIO(server, { cors: { origin: '*' } });
    io.on('connection', (socket) => {
        socket.on('join_room', (sessionId) => socket.join(`room_${sessionId}`));
        socket.on('join_admin', () => socket.join('admin_notifications'));

        socket.on('send_message', async (data) => {
            const msg = await ChatMessage.create(data);
            const updateProps = { hasMessages: true };
            if (data.sender === 'customer') {
                updateProps.$inc = { unreadCount: 1 };
            }
            await ChatSession.findByIdAndUpdate(data.sessionId, updateProps);
            io.to(`room_${data.sessionId}`).emit('receive_message', msg);
            
            // Notify admins for sound/sidebar updates
            io.to('admin_notifications').emit('admin_msg_notify', msg);
        });
        socket.on('end_chat', async (sessionId) => {
            await ChatSession.findByIdAndUpdate(sessionId, { status: 'closed', closedAt: new Date() });
            io.to(`room_${sessionId}`).emit('force_close', { sessionId });
        });
    });
};
