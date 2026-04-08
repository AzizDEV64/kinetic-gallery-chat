const socket = io();
let curSessId = null;

let allSessions = [];

async function fetchSessions() {
    const res = await fetch('/api/sessions');
    const data = await res.json();
    if (data.success) {
        allSessions = data.data;
        renderSessions();
        document.getElementById('sessCount').innerText = data.data.length;
    }
}

function renderSessions() {
    const list = document.getElementById('sessionList');
    const searchVal = document.getElementById('sessionSearch')?.value.toLowerCase() || '';
    list.innerHTML = '';
    
    allSessions
        .filter(s => s.customerName.toLowerCase().includes(searchVal))
        .forEach(s => {
            const initials = s.customerName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
            const li = document.createElement('li');
            const isClosed = s.status === 'closed';
            li.className = `session-item ${curSessId === s._id ? 'active' : ''}`;
            if (isClosed) li.style.opacity = '0.6';
            li.innerHTML = `
                <div class="session-avatar" style="${isClosed ? 'filter:grayscale(1);' : ''}">${initials}</div>
                <div class="session-info">
                    <div class="session-name">${s.customerName} ${isClosed ? '<span style="font-size:0.7rem; color:var(--text-dim);">[CLOSED]</span>' : ''}</div>
                    <div class="session-time">${new Date(s.startedAt).toLocaleTimeString()}</div>
                </div>
                ${s.unreadCount > 0 ? `<span class="unread-badge">${s.unreadCount}</span>` : ''}
            `;
            li.onclick = () => selectSession(s._id, s.customerName, s.customerId, s.status);
            list.appendChild(li);
        });
}

document.getElementById('sessionSearch').addEventListener('input', renderSessions);

async function selectSession(id, name, custId, status) {
    curSessId = id;
    const isClosed = status === 'closed';
    document.getElementById('currentChatTitle').innerText = name + (isClosed ? ' (Closed)' : '');
    
    const inputArea = document.getElementById('inputArea');
    const endChatBtn = document.getElementById('endChatBtn');
    
    if (isClosed) {
        inputArea.style.display = 'none';
        endChatBtn.style.display = 'none';
    } else {
        inputArea.style.display = 'flex';
        endChatBtn.style.display = 'block';
    }
    
    socket.emit('join_room', id);
    const res = await fetch(`/api/sessions/${id}/messages`);
    const data = await res.json();
    const area = document.getElementById('messagesArea');
    area.innerHTML = '';
    data.data.forEach(m => appendMsg(m));
    setTimeout(() => { area.scrollTop = area.scrollHeight; }, 50);
    if (custId) fetchCustomer(custId);
    fetchSessions(); // refresh active state
}

function appendMsg(m) {
    const div = document.createElement('div');
    div.className = `message ${m.sender === 'admin' ? 'msg-admin' : 'msg-customer'}`;
    div.innerText = m.message;
    const area = document.getElementById('messagesArea');
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}

async function fetchCustomer(id) {
    const res = await fetch(`/api/customer/${id}`);
    const data = await res.json();
    if (data.success) {
        const c = data.customer;
        document.getElementById('customerProfile').innerHTML = `
            <p><strong>Name:</strong> ${c.name}</p>
            <p><strong>Email:</strong> ${c.email}</p>
        `;
        
        const orders = data.orders;
        if (!orders || orders.length === 0) {
            document.getElementById('orderHistory').innerHTML = '<p style="color:#71717a;text-align:center;padding:20px;">No orders.</p>';
            return;
        }
        
        document.getElementById('orderHistory').innerHTML = orders.map(o => {
            const date = new Date(o.createdAt).toLocaleDateString();
            const itemsHtml = (o.items || []).map(item => `
                <div style="display:flex; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid var(--border); font-size:0.82rem; color:var(--text-dim);">
                    <img src="${item.image || 'https://via.placeholder.com/40'}" style="width:40px;height:40px;border-radius:4px;object-fit:cover;background:#27272a;">
                    <div style="flex:1;">
                        <div style="color:var(--text);font-weight:500;">${item.title || 'Product'} ${item.size ? '('+item.size+')' : ''}</div>
                        <div>x${item.quantity} — $${(item.totalPrice || 0).toFixed(2)}</div>
                    </div>
                </div>
            `).join('');
            
            return `
                <div class="order-card">
                    <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
                        <strong style="color:var(--accent);font-size:0.85rem;">#${o._id.slice(-6).toUpperCase()}</strong>
                        <span style="font-size:0.75rem;color:var(--text-dim);">${date}</span>
                    </div>
                    ${itemsHtml}
                    <div style="display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid #3f3f46;font-size:0.82rem;">
                        <span style="color:var(--text-dim);">Status: <strong style="color:var(--text);">${o.status || 'N/A'}</strong></span>
                        <span style="color:var(--text-dim);">Total: <strong style="color:var(--accent);">$${(o.totalAmount || 0).toFixed(2)}</strong></span>
                    </div>
                </div>
            `;
        }).join('');
    }
}

document.getElementById('sendBtn').onclick = () => {
    const inp = document.getElementById('messageInput');
    if (inp.value.trim() && curSessId) {
        socket.emit('send_message', { sessionId: curSessId, sender: 'admin', message: inp.value.trim() });
        inp.value = '';
    }
};

document.getElementById('messageInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('sendBtn').click();
});

document.getElementById('endChatBtn').onclick = () => {
    if (confirm('End this conversation?')) socket.emit('end_chat', curSessId);
};

socket.on('connect', () => { socket.emit('join_admin'); });
if (socket.connected) socket.emit('join_admin');

const notificationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');

socket.on('receive_message', (m) => { 
    if (String(m.sessionId) === String(curSessId)) appendMsg(m);
});

socket.on('admin_msg_notify', (m) => {
    // Play sound if sender is customer
    if (m.sender === 'customer') {
        notificationSound.play().catch(e => {});
        // If not in the current chat, refresh session list so we see new messages/counts
        if (String(m.sessionId) !== String(curSessId)) fetchSessions();
    }
});
socket.on('force_close', () => { alert('Conversation ended.'); location.reload(); });

fetchSessions();
setInterval(fetchSessions, 5000);
