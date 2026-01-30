// Your Mobile Marine Demo - Connected to Live AI Backend
const GATEWAY_URL = 'wss://moltbot-sandbox.pennfranklin1.workers.dev/';
const GATEWAY_TOKEN = '930b94b9c8224ecb7ca0f860141421d793a738dbed41ab6a6b95b35cf8bb2e5b';

let ws = null;
let sessionId = null;
let pendingRequests = new Map();
let reconnectAttempts = 0;
const MAX_RECONNECT = 5;

// Demo data for sidebar
const DEMO_TASKS = [
  { id: '1', title: 'Complete Mercury outboard service - Thompson (Bayshore)', status: 'IN PROGRESS', priority: 'High', project: 'Service Calls', dueDate: 'Today' },
  { id: '2', title: 'Quote lower unit rebuild - Garcia 23ft Grady White', status: 'TODO', priority: 'High', project: 'Estimates' },
  { id: '3', title: 'Order impeller kit for Yamaha F150', status: 'TODO', priority: 'Medium', project: 'Parts' },
  { id: '4', title: 'Follow up on insurance claim - Martinez boat fire', status: 'WAIT', priority: 'Medium', project: 'Admin' },
  { id: '5', title: 'Schedule winterization - Davis 28ft Sea Ray', status: 'TODO', priority: 'Low', project: 'Service Calls', dueDate: 'Feb 5' },
];

document.addEventListener('DOMContentLoaded', function() {
  const tokenModal = document.getElementById('tokenModal');
  if (tokenModal) tokenModal.style.display = 'none';
  
  updateStatus('connecting', 'Connecting...');
  connectWebSocket();
  renderSidebar();
  setupChat();
  updateClock();
  setInterval(updateClock, 1000);
  
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
});

// ============================================================
// WebSocket Connection to Moltbot Gateway
// ============================================================

function connectWebSocket() {
  const url = new URL(GATEWAY_URL);
  url.searchParams.set('token', GATEWAY_TOKEN);
  
  console.log('[WS] Connecting to:', url.toString().replace(GATEWAY_TOKEN, 'TOKEN'));
  
  ws = new WebSocket(url.toString());
  
  ws.onopen = () => {
    console.log('[WS] Connected');
    reconnectAttempts = 0;
  };
  
  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      handleMessage(msg);
    } catch (e) {
      console.error('[WS] Parse error:', e);
    }
  };
  
  ws.onclose = (event) => {
    console.log('[WS] Closed:', event.code, event.reason);
    updateStatus('offline', 'Disconnected');
    sessionId = null;
    
    if (reconnectAttempts < MAX_RECONNECT) {
      reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
      console.log(`[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttempts})`);
      setTimeout(connectWebSocket, delay);
    }
  };
  
  ws.onerror = (error) => {
    console.error('[WS] Error:', error);
  };
}

function handleMessage(msg) {
  console.log('[WS] Received:', msg.type, msg);
  
  switch (msg.type) {
    case 'event':
      handleEvent(msg);
      break;
    case 'res':
      handleResponse(msg);
      break;
    case 'stream':
      handleStream(msg);
      break;
  }
}

function handleEvent(msg) {
  const { event, payload } = msg;
  
  if (event === 'connect.challenge') {
    // Respond to challenge
    sendRequest('connect', {
      minProtocol: 3,
      maxProtocol: 3,
      client: {
        id: 'mobile-marine-dashboard',
        version: '1.0',
        platform: navigator.platform,
        mode: 'webchat'
      }
    });
  } else if (event === 'connect.established') {
    console.log('[WS] Session established:', payload.sessionId);
    sessionId = payload.sessionId;
    updateStatus('online', 'Connected');
  } else if (event === 'message') {
    // Incoming message from assistant
    if (payload.role === 'assistant' && payload.content) {
      removeTypingIndicator();
      addMessage('assistant', payload.content);
    }
  }
}

function handleResponse(msg) {
  const { id, ok, result, error } = msg;
  const pending = pendingRequests.get(id);
  
  if (pending) {
    pendingRequests.delete(id);
    if (ok) {
      pending.resolve(result);
    } else {
      console.error('[WS] Request failed:', error);
      pending.reject(error);
    }
  }
  
  // Handle connect response
  if (msg.result?.sessionId) {
    sessionId = msg.result.sessionId;
    updateStatus('online', 'Connected');
  }
}

function handleStream(msg) {
  const { event, payload } = msg;
  
  if (event === 'assistant.chunk') {
    // Streaming response chunk
    appendToLastMessage(payload.text || payload.content || '');
  } else if (event === 'assistant.done') {
    // Streaming complete
    removeTypingIndicator();
  }
}

function sendRequest(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();
    const msg = { type: 'req', id, method, params };
    
    pendingRequests.set(id, { resolve, reject });
    
    if (ws && ws.readyState === WebSocket.OPEN) {
      console.log('[WS] Sending:', method, params);
      ws.send(JSON.stringify(msg));
    } else {
      reject(new Error('WebSocket not connected'));
    }
  });
}

async function sendChatMessage(text) {
  if (!sessionId) {
    console.error('No session');
    return;
  }
  
  addMessage('user', text);
  showTypingIndicator();
  
  try {
    await sendRequest('message.send', {
      sessionKey: sessionId,
      message: text
    });
  } catch (e) {
    console.error('Send failed:', e);
    removeTypingIndicator();
    addMessage('assistant', 'Sorry, I couldn\'t send that message. Please try again.');
  }
}

// ============================================================
// UI Functions
// ============================================================

function updateStatus(status, text) {
  const dot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const colors = { online: '#22c55e', connecting: '#f59e0b', offline: '#ef4444' };
  if (dot) dot.style.background = colors[status] || '#888';
  if (statusText) statusText.textContent = text;
}

function updateClock() {
  const clock = document.getElementById('clock');
  const dateDisplay = document.getElementById('dateDisplay');
  const now = new Date();
  if (clock) clock.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  if (dateDisplay) dateDisplay.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
  document.getElementById(`panel-${tabName}`)?.classList.add('active');
  
  if (tabName === 'research') loadResearchDemo();
  if (tabName === 'agents') loadAgentsDemo();
}

function setupChat() {
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const msg = input.value.trim();
        if (msg) {
          sendChatMessage(msg);
          input.value = '';
          input.style.height = 'auto';
        }
      }
    });
    
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });
  }
  
  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      const msg = input?.value.trim();
      if (msg) {
        sendChatMessage(msg);
        if (input) {
          input.value = '';
          input.style.height = 'auto';
        }
      }
    });
  }
}

function addMessage(role, content) {
  const chatMessages = document.getElementById('chatMessages');
  
  // Remove welcome message on first message
  const welcome = chatMessages?.querySelector('.welcome');
  if (welcome) welcome.remove();
  
  const div = document.createElement('div');
  div.className = `message ${role}`;
  const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  // Convert markdown-like formatting
  let html = content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  
  div.innerHTML = `
    <div class="message-meta">${role === 'user' ? 'You' : '⚓ Assistant'} · ${time}</div>
    <div class="message-bubble">${html}</div>
  `;
  chatMessages?.appendChild(div);
  if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  const chatMessages = document.getElementById('chatMessages');
  const existing = chatMessages?.querySelector('.typing');
  if (existing) return;
  
  const div = document.createElement('div');
  div.className = 'message assistant typing';
  div.innerHTML = '<div class="message-bubble"><span class="typing-dots">●●●</span> Thinking...</div>';
  chatMessages?.appendChild(div);
  if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typing = document.querySelector('.message.typing');
  if (typing) typing.remove();
}

function appendToLastMessage(text) {
  const messages = document.querySelectorAll('.message.assistant');
  const last = messages[messages.length - 1];
  if (last && !last.classList.contains('typing')) {
    const bubble = last.querySelector('.message-bubble');
    if (bubble) {
      bubble.innerHTML += text.replace(/\n/g, '<br>');
    }
  }
}

function renderSidebar() {
  const sidebar = document.getElementById('sidebarContent');
  const tasks = DEMO_TASKS.filter(t => t.status !== 'DONE');
  
  let html = `
    <div class="sidebar-section">
      <div class="section-header">🔧 JOBS <span class="count">${tasks.length}</span></div>
      <div class="tasks-list">
  `;
  
  tasks.forEach(t => {
    const statusColor = {'TODO': '#888', 'WAIT': '#f59e0b', 'IN PROGRESS': '#3b82f6'}[t.status] || '#888';
    html += `
      <div class="sidebar-task">
        <div class="task-check" onclick="completeTask('${t.id}')" title="Complete"></div>
        <div class="task-info">
          <div class="task-title-row">
            <span class="task-name">${t.title}</span>
            ${t.priority === 'High' ? '<span class="priority-dot">●</span>' : ''}
          </div>
          <div class="task-meta">
            <span class="status-badge" style="color:${statusColor}">${t.status}</span>
            ${t.dueDate ? `<span class="due-date">📅 ${t.dueDate}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  });
  
  html += '</div></div>';
  if (sidebar) sidebar.innerHTML = html;
}

function completeTask(id) {
  const task = DEMO_TASKS.find(t => t.id === id);
  if (task) {
    task.status = 'DONE';
    renderSidebar();
  }
}

function loadResearchDemo() {
  const list = document.getElementById('researchList');
  if (!list) return;
  
  list.innerHTML = `
    <div class="research-item active" onclick="showResearch('market')">
      <div class="research-item-title">Tampa Bay Marine Service Market</div>
      <div class="research-item-meta">Jan 30, 2026</div>
    </div>
    <div class="research-item" onclick="showResearch('parts')">
      <div class="research-item-title">Parts Supplier Comparison</div>
      <div class="research-item-meta">Jan 28, 2026</div>
    </div>
  `;
  showResearch('market');
}

function showResearch(type) {
  const content = document.getElementById('researchContent');
  const title = document.getElementById('researchTitle');
  
  if (type === 'market' && content) {
    if (title) title.textContent = 'Tampa Bay Marine Service Market';
    content.innerHTML = `
      <h2>Key Findings</h2>
      <ul>
        <li><strong>Growing demand:</strong> Tampa Bay boat registrations up 12% YoY</li>
        <li><strong>Service backlog:</strong> Fixed shops averaging 3-4 week wait</li>
        <li><strong>Mobile advantage:</strong> Only 6 mobile services in greater Tampa</li>
      </ul>
      <p><em>Ask the AI assistant for more detailed research.</em></p>
    `;
  }
}

function loadAgentsDemo() {
  const list = document.getElementById('agentsList');
  if (!list) return;
  
  list.innerHTML = `
    <div class="agent-item">
      <div class="agent-status running"></div>
      <div class="agent-info">
        <div class="agent-name">📧 Customer Follow-ups</div>
        <div class="agent-desc">Drafting follow-up emails for completed jobs</div>
      </div>
      <div class="agent-time">Running...</div>
    </div>
    <div class="agent-item">
      <div class="agent-status complete"></div>
      <div class="agent-info">
        <div class="agent-name">🔍 Parts Price Check</div>
        <div class="agent-desc">Found 3 items with better prices — saved $47</div>
      </div>
      <div class="agent-time">2 min ago</div>
    </div>
  `;
}

function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
  document.getElementById('sidebarOverlay')?.classList.toggle('active');
}

function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('active');
}
