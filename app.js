// Penn Station Demo v0.1 - Static Demo with Contextual Responses

const DEMO_TASKS = [
  { id: '1', title: 'Review site plan revisions', status: 'TODO', priority: 'High', project: 'Riverside Mixed-Use', dueDate: 'Today' },
  { id: '2', title: 'Send contractor RFP', status: 'TODO', priority: 'High', project: 'Harbor View Hotel', dueDate: 'Tomorrow' },
  { id: '3', title: 'Finalize floor plans', status: 'WAIT', priority: 'Medium', project: 'Main Street Retail' },
  { id: '4', title: 'Schedule client walkthrough', status: 'IN PROGRESS', priority: 'Low', project: 'Riverside Mixed-Use' },
  { id: '5', title: 'Follow up with city planner', status: 'WAIT', priority: 'Medium', project: 'Harbor View Hotel' }
];

const DEMO_PROJECTS = [
  { id: '1', name: 'Riverside Mixed-Use', status: 'Active', phase: 'Schematic Design', budget: '$4.2M' },
  { id: '2', name: 'Harbor View Hotel', status: 'Due Diligence', phase: 'Feasibility', budget: 'TBD' },
  { id: '3', name: 'Main Street Retail', status: 'Active', phase: 'Design Development', budget: '$1.8M' },
  { id: '4', name: 'Waterfront Office', status: 'Active', phase: 'Concept', budget: '$650K' }
];

const DEMO_MEETINGS = [
  { title: 'Weekly Team Sync', time: 'Tuesday 2:00 PM', type: 'recurring' },
  { title: 'Riverside - City Review', time: 'Thursday 10:00 AM', type: 'project' },
  { title: 'Harbor View Investor Call', time: 'Friday 11:00 AM', type: 'project' }
];

const DEMO_EMAILS = [
  { from: 'City Planning Dept', subject: 'Re: Variance Application Status', time: '2h ago', unread: true },
  { from: 'Investment Partner', subject: 'LOI Comments', time: '4h ago', unread: true },
  { from: 'General Contractor', subject: 'Budget Reconciliation', time: 'Yesterday', unread: false }
];

// Contextual response generators
const contextualResponses = {
  projects: () => {
    let msg = '<strong>📊 Project Status Update</strong><br><br>';
    DEMO_PROJECTS.forEach(p => {
      msg += `<strong>${p.name}</strong><br>`;
      msg += `• Status: ${p.status} | Phase: ${p.phase}<br>`;
      msg += `• Budget: ${p.budget}<br>`;
      if (p.name === 'Riverside Mixed-Use') msg += '• Next: City review meeting Thursday<br>';
      if (p.name === 'Harbor View Hotel') msg += '• Next: Investor call scheduled<br>';
      if (p.name === 'Main Street Retail') msg += '• Next: Floor plans in review<br>';
      if (p.name === 'Waterfront Office') msg += '• Next: Budgeting phase<br>';
      msg += '<br>';
    });
    msg += '<em>Click a project in the sidebar for detailed breakdown.</em>';
    return msg;
  },
  meetings: () => {
    let msg = '<strong>📅 Upcoming Meetings</strong><br><br>';
    DEMO_MEETINGS.forEach(m => {
      msg += `• <strong>${m.title}</strong> — ${m.time}<br>`;
    });
    msg += '<br><strong>Draft Agenda for Tarpon Registry City Review:</strong><br>';
    msg += '1. Project overview & timeline update<br>';
    msg += '2. Variance application status<br>';
    msg += '3. Parking study results<br>';
    msg += '4. Next steps & action items<br><br>';
    msg += '<em>Want me to draft a full agenda or prep notes for any meeting?</em>';
    return msg;
  },
  email: () => {
    const unreadCount = DEMO_EMAILS.filter(e => e.unread).length;
    let msg = `<strong>📧 Email Summary</strong><br><br>`;
    msg += `You have <strong>${unreadCount} unread emails</strong> requiring attention:<br><br>`;
    DEMO_EMAILS.forEach(e => {
      const badge = e.unread ? '🔴 ' : '';
      msg += `${badge}<strong>${e.from}</strong><br>`;
      msg += `"${e.subject}" — ${e.time}<br><br>`;
    });
    msg += '<em>The City email looks time-sensitive. Want me to draft a response?</em>';
    return msg;
  },
  research: () => {
    return '<strong>🔬 Research Queue</strong><br><br>' +
      '<strong>Active Research:</strong><br>' +
      '• Downtown zoning overlay analysis — 80% complete<br>' +
      '• Comparable sales (metro area) — Ready for review<br>' +
      '• Boutique hotel RevPAR trends 2024 — In progress<br><br>' +
      '<strong>Recent Findings:</strong><br>' +
      '• Found 3 comparable transactions in the market<br>' +
      '• Zoning allows 45ft height with variance path<br><br>' +
      '<em>What would you like me to dig into?</em>';
  },
  tasks: () => {
    const highPriority = DEMO_TASKS.filter(t => t.priority === 'High');
    const other = DEMO_TASKS.filter(t => t.priority !== 'High');
    
    let msg = '<strong>✅ Task Overview</strong><br><br>';
    msg += '<strong>High Priority:</strong><br>';
    highPriority.forEach(t => {
      msg += `• ${t.title} (${t.project}) — Due: ${t.dueDate || 'TBD'}<br>`;
    });
    msg += '<br><strong>This Week:</strong><br>';
    other.forEach(t => {
      msg += `• ${t.title} (${t.project})<br>`;
    });
    msg += `<br><em>${DEMO_TASKS.length} tasks total. ${highPriority.length} need attention today. Want me to help knock one out?</em>`;
    return msg;
  }
};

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
  
  // Quick actions at top
  let html = `
    <div class="sidebar-section">
      <div class="section-header">⚡ QUICK ACTIONS</div>
      <div class="quick-actions-grid">
        <button class="quick-action-btn" onclick="handleQuickAction('projects')">📊 Projects</button>
        <button class="quick-action-btn" onclick="handleQuickAction('meetings')">📅 Meetings</button>
        <button class="quick-action-btn" onclick="handleQuickAction('email')">📧 Email</button>
        <button class="quick-action-btn" onclick="handleQuickAction('research')">🔬 Research</button>
        <button class="quick-action-btn" onclick="handleQuickAction('tasks')">✅ Tasks</button>
      </div>
    </div>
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
    html += `<div class="sidebar-project" onclick="handleQuickAction('projects')">${p.name} <span style="color:var(--text-dim);font-size:11px;">${p.phase}</span></div>`;
  });
  html += '</div></div>';
  
  sidebar.innerHTML = html;
}

function handleQuickAction(action) {
  switchTab('chat');
  
  const labels = {
    projects: 'Show me project updates',
    meetings: 'What meetings do I have coming up?',
    email: 'Check my email',
    research: 'What research is in progress?',
    tasks: 'What tasks need attention?'
  };
  
  // Clear welcome if present
  const chatMessages = document.getElementById('chatMessages');
  const welcome = chatMessages?.querySelector('.welcome');
  if (welcome) welcome.remove();
  
  addMessage('user', labels[action]);
  
  // Show typing indicator
  const typing = document.createElement('div');
  typing.className = 'message assistant typing';
  typing.innerHTML = '<div class="message-bubble"><span style="opacity:0.6">●●●</span> Thinking...</div>';
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  setTimeout(() => {
    typing.remove();
    addMessage('assistant', contextualResponses[action]());
  }, 600 + Math.random() * 400);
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
      addMessage('assistant', `Got it! I've noted your update on "${title}". I can:<br><br>• Update the task status<br>• Add this to the project notes<br>• Set a follow-up reminder<br><br>What would you like me to do?`);
    }, 800);
  }
}

function setupChat() {
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const chatMessages = document.getElementById('chatMessages');
  
  chatMessages.innerHTML = `
    <div class="welcome">
      <img src="logo.jpg" class="welcome-icon" alt="Penn" style="width:64px;height:64px;border-radius:12px;">
      <div class="welcome-title" style="color:var(--accent)">Penn Station</div>
      <div class="welcome-subtitle">Your AI command center. Try the quick actions in the sidebar!</div>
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
  
  // Check for keywords to give contextual responses
  const lowerMsg = message.toLowerCase();
  
  setTimeout(() => {
    let response;
    
    if (lowerMsg.includes('project') || lowerMsg.includes('status') || lowerMsg.includes('riverside') || lowerMsg.includes('harbor') || lowerMsg.includes('retail')) {
      response = contextualResponses.projects();
    } else if (lowerMsg.includes('meeting') || lowerMsg.includes('calendar') || lowerMsg.includes('schedule')) {
      response = contextualResponses.meetings();
    } else if (lowerMsg.includes('email') || lowerMsg.includes('inbox') || lowerMsg.includes('mail')) {
      response = contextualResponses.email();
    } else if (lowerMsg.includes('research') || lowerMsg.includes('zoning') || lowerMsg.includes('market')) {
      response = contextualResponses.research();
    } else if (lowerMsg.includes('task') || lowerMsg.includes('todo') || lowerMsg.includes('priority')) {
      response = contextualResponses.tasks();
    } else {
      // Generic response
      response = `I received your message: "${message}"<br><br>` +
        "In the full version, I'd search your files, check your calendar, research the web, or take action based on what you need.<br><br>" +
        "<em>This is a demo — try the quick action buttons in the sidebar to see contextual responses!</em>";
    }
    
    addMessage('assistant', response);
  }, 800 + Math.random() * 400);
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
    <div class="research-item active" onclick="showResearch('market')">
      <div class="research-item-title">Market Comparable Sales</div>
      <div class="research-item-meta">Jan 30, 2026</div>
    </div>
    <div class="research-item" onclick="showResearch('zoning')">
      <div class="research-item-title">Downtown Zoning Analysis</div>
      <div class="research-item-meta">Jan 28, 2026</div>
    </div>
    <div class="research-item" onclick="showResearch('hotel')">
      <div class="research-item-title">Boutique Hotel RevPAR Trends</div>
      <div class="research-item-meta">Jan 25, 2026</div>
    </div>
  `;
  
  showResearch('market');
}

function showResearch(type = 'market') {
  const content = document.getElementById('researchContent');
  const title = document.getElementById('researchTitle');
  
  document.querySelectorAll('.research-item').forEach(el => el.classList.remove('active'));
  
  if (type === 'market') {
    if (title) title.textContent = 'Market Comparable Sales Analysis';
    if (content) content.innerHTML = `
      <h1>Comparable Sales Analysis</h1>
      <p><em>Research compiled overnight by Penn</em></p>
      <h2>Recent Transactions</h2>
      <ul>
        <li><strong>Downtown Office:</strong> $4.2M (2024) — 25,000 SF, $168/SF</li>
        <li><strong>Waterfront Retail:</strong> $2.8M (2023) — 12,000 SF, $233/SF</li>
        <li><strong>Mixed-Use Building:</strong> $5.1M (2024) — 30,000 SF, $170/SF</li>
      </ul>
      <h2>Key Metrics</h2>
      <ul>
        <li>Average price per SF: $185 (up 12% YoY)</li>
        <li>Cap rates: 6-8% typical</li>
        <li>Mixed-use premium: +15% valuation</li>
      </ul>
      <h2>Recommendation</h2>
      <p>Subject property could justify <strong>$175-190/SF</strong> based on location and condition.</p>
      <hr>
      <p><em>This is sample research. Your Penn compiles real research based on your business needs.</em></p>
    `;
  } else if (type === 'zoning') {
    if (title) title.textContent = 'Downtown Zoning Analysis';
    if (content) content.innerHTML = `
      <h1>Downtown Zoning Overlay</h1>
      <p><em>Research compiled by Penn</em></p>
      <h2>Current Zoning: C-2 Commercial</h2>
      <ul>
        <li><strong>Height limit:</strong> 35ft by-right, 45ft with variance</li>
        <li><strong>FAR:</strong> 2.0 maximum</li>
        <li><strong>Setbacks:</strong> 10ft front, 5ft side</li>
        <li><strong>Parking:</strong> 1 per 300 SF commercial, 1 per room hotel</li>
      </ul>
      <h2>Variance Path</h2>
      <p>Height variance to 45ft requires:</p>
      <ul>
        <li>Hardship demonstration</li>
        <li>Character compatibility study</li>
        <li>Public hearing (60-day process)</li>
      </ul>
      <h2>Historic District Impact</h2>
      <p>Site is <strong>not in historic district</strong> but adjacent. Design review recommended.</p>
    `;
  } else if (type === 'hotel') {
    if (title) title.textContent = 'Boutique Hotel RevPAR Trends';
    if (content) content.innerHTML = `
      <h1>Boutique Hotel Market Performance</h1>
      <p><em>Market research compiled by Penn</em></p>
      <h2>2024 Performance</h2>
      <ul>
        <li><strong>ADR:</strong> $245 (up 8% YoY)</li>
        <li><strong>Occupancy:</strong> 72% annual average</li>
        <li><strong>RevPAR:</strong> $176 (up 12% YoY)</li>
      </ul>
      <h2>Comparable Properties</h2>
      <ul>
        <li>Urban boutique (50 keys): RevPAR $198</li>
        <li>Waterfront boutique (35 keys): RevPAR $165</li>
        <li>Historic district boutique (42 keys): RevPAR $182</li>
      </ul>
      <h2>Projection</h2>
      <p>With unique market positioning: <strong>$155-175 RevPAR</strong> achievable Year 1.</p>
    `;
  }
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
function loadAgents() {
  const agentsList = document.getElementById('agentsList');
  if (agentsList) agentsList.innerHTML = `
    <div class="agent-item">
      <div class="agent-icon">🔬</div>
      <div class="agent-info">
        <div class="agent-name">Research Agent</div>
        <div class="agent-meta">Marina comps analysis • Completed 2h ago</div>
      </div>
    </div>
    <div class="agent-item">
      <div class="agent-icon">📧</div>
      <div class="agent-info">
        <div class="agent-name">Email Monitor</div>
        <div class="agent-meta">Watching inbox • 3 unread flagged</div>
      </div>
    </div>
  `;
}
function loadFiles() {
  const fileList = document.getElementById('fileList');
  if (fileList) fileList.innerHTML = '<div class="empty-state">Connect to workspace to browse files</div>';
}
