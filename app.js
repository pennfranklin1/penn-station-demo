// Penn Franklin Demo - Static Version
const DEMO_TASKS = [
  { id: '1', title: 'Review boat repair estimates', status: 'TODO', priority: 'High', project: 'Marina Operations', dueDate: 'Feb 1' },
  { id: '2', title: 'Follow up with insurance adjuster', status: 'WAIT', priority: 'Medium', project: 'Marina Operations' },
  { id: '3', title: 'Schedule hull inspection - Slip 12', status: 'IN PROGRESS', priority: 'Medium', project: 'Service Jobs' },
  { id: '4', title: 'Order parts for Johnson outboard', status: 'TODO', priority: 'Low', project: 'Service Jobs' },
  { id: '5', title: 'Send monthly report to owners', status: 'TODO', priority: 'High', project: 'Admin', dueDate: 'Jan 31' }
];

const DEMO_PROJECTS = [
  { id: '1', name: 'Marina Operations', status: 'Active' },
  { id: '2', name: 'Service Jobs', status: 'Active' },
  { id: '3', name: 'Admin', status: 'Active' }
];

document.addEventListener('DOMContentLoaded', function() {
  const tokenModal = document.getElementById('tokenModal');
  if (tokenModal) tokenModal.style.display = 'none';
  
  updateStatus('online', 'Demo Mode');
  renderSidebar();
  setupChat();
  updateClock();
  setInterval(updateClock, 1000);
  
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
});

function updateStatus(status, text) {
  const dot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  if (dot) dot.style.background = status === 'online' ? '#22c55e' : '#888';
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
}

function renderSidebar() {
  const sidebar = document.getElementById('sidebarContent');
  const tasks = DEMO_TASKS.filter(t => t.status !== 'DONE');
  
  let html = `
    <div class="sidebar-section">
      <div class="section-header">📋 TASKS <span class="count">${tasks.length}</span></div>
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
            <span class="project-name">${t.project}</span>
            ${t.dueDate ? `<span>${t.dueDate}</span>` : ''}
          </div>
        </div>
        <button class="task-update-btn" onclick="openTaskUpdateModal('${t.id}', '${t.title}')" title="Update">✏️</button>
      </div>
    `;
  });
  
  html += `</div></div><div class="sidebar-section"><div class="section-header">📁 PROJECTS <span class="count">${DEMO_PROJECTS.length}</span></div><div class="projects-list">`;
  DEMO_PROJECTS.forEach(p => {
    html += `<div class="sidebar-project">${p.name}</div>`;
  });
  html += '</div></div>';
  
  sidebar.innerHTML = html;
}

function completeTask(id) {
  const task = DEMO_TASKS.find(t => t.id === id);
  if (task) task.status = 'DONE';
  renderSidebar();
  addMessage('assistant', `✓ Marked "${task?.title}" as complete!`);
}

function openTaskUpdateModal(id, title) {
  const update = prompt(`Update on "${title}":`);
  if (update) {
    switchTab('chat');
    addMessage('user', `📋 Task Update: "${title}"\n\nMy update: ${update}`);
    setTimeout(() => {
      addMessage('assistant', `Got it! I've noted your update on "${title}". I can:\n\n• Update the task status\n• Add this to the project notes\n• Set a follow-up reminder\n\nWhat would you like me to do?`);
    }, 800);
  }
}

function setupChat() {
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.querySelector('.input-send');
  const chatMessages = document.getElementById('chatMessages');
  
  chatMessages.innerHTML = `
    <div class="welcome">
      <img src="logo.jpg" class="welcome-icon" alt="Penn" style="width:64px;height:64px;border-radius:12px;">
      <div class="welcome-title" style="color:var(--accent)">Penn Franklin</div>
      <div class="welcome-subtitle">Your AI Chief of Staff. Try asking me something!</div>
    </div>
  `;
  
  chatInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  sendBtn?.addEventListener('click', sendMessage);
}

function sendMessage() {
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  const message = chatInput?.value.trim();
  if (!message) return;
  
  const welcome = chatMessages.querySelector('.welcome');
  if (welcome) welcome.remove();
  
  addMessage('user', message);
  chatInput.value = '';
  
  setTimeout(() => {
    const responses = [
      "I can help with that! In a full setup, I'd have access to your email, calendar, and files to take action directly. For now, here's what I'd typically do:\n\n• Research the topic overnight\n• Draft any needed emails\n• Update your task list\n• Prep you for upcoming meetings",
      "Great question! With Penn Franklin, I work while you sleep. You'd wake up to:\n\n• Research completed\n• Emails drafted for your review\n• Tasks organized by priority\n• Meeting prep ready to go",
      "I've got you covered. Once connected to your systems, I can:\n\n• Monitor your inbox and flag urgent items\n• Track project status automatically\n• Send you daily briefings\n• Handle routine follow-ups"
    ];
    addMessage('assistant', responses[Math.floor(Math.random() * responses.length)]);
  }, 1000);
}

function addMessage(role, content) {
  const chatMessages = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `message ${role}`;
  const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  div.innerHTML = `
    <div class="message-meta">${role === 'user' ? 'You' : 'Penn'} · ${time}</div>
    <div class="message-bubble">${content.replace(/\n/g, '<br>')}</div>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function loadResearchDemo() {
  const list = document.getElementById('researchList');
  const content = document.getElementById('researchContent');
  if (!list) return;
  
  list.innerHTML = `
    <div class="research-item active" onclick="showResearch()">
      <div class="research-item-title">Marine Service Market Analysis</div>
      <div class="research-item-meta">Jan 30, 2026</div>
    </div>
  `;
  
  showResearch();
}

function showResearch() {
  const content = document.getElementById('researchContent');
  const title = document.getElementById('researchTitle');
  if (title) title.textContent = 'Marine Service Market Analysis';
  if (content) content.innerHTML = `
    <h1>Marine Service Market Analysis</h1>
    <p><em>Research compiled overnight by Penn</em></p>
    <h2>Key Findings</h2>
    <ul>
      <li><strong>Growing demand:</strong> Tampa Bay boat registrations up 12% YoY</li>
      <li><strong>Service backlog:</strong> Average wait time for repairs is 3-4 weeks</li>
      <li><strong>Labor shortage:</strong> Certified marine technicians in high demand</li>
    </ul>
    <h2>Opportunities</h2>
    <ul>
      <li>Mobile service offerings underserved</li>
      <li>Preventive maintenance packages have high margins</li>
      <li>Electric/hybrid boat service is emerging niche</li>
    </ul>
    <h2>Recommendation</h2>
    <p>Focus on <strong>same-week service guarantee</strong> as differentiator. Current market can't deliver this.</p>
    <hr>
    <p><em>This is sample research. Your Penn compiles real research based on your business needs.</em></p>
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

function loadDashboard() { renderSidebar(); }
function loadResearch() { loadResearchDemo(); }
function loadFiles() {
  const fileList = document.getElementById('fileList');
  if (fileList) fileList.innerHTML = '<div class="empty-state">Connect to workspace to browse files</div>';
}
