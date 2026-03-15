// ── AI Assistant Page ──
import { supabase } from '../lib/supabaseClient.js';
import { chatMessages, aiResponses } from '../data/mockData.js';

let messages = [];

export async function renderAssistant(container) {
    messages = [...chatMessages];

    // Fetch live data for context
    const { data: { user } } = await supabase.auth.getUser();
    const { data: txns } = await supabase.from('transactions').select('*').eq('user_id', user.id);
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

    const expenses = (txns || []).filter(t => t.type === 'expense');
    const incomes = (txns || []).filter(t => t.type === 'income');
    const totalExp = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalInc = incomes.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const balance = totalInc - totalExp;
    const savingsRate = totalInc > 0 ? Math.round(((totalInc - totalExp) / totalInc) * 100) : 0;

    const context = {
        name: profile?.full_name?.split(' ')[0] || 'User',
        balance,
        income: totalInc,
        expenses: totalExp,
        savingsRate,
        level: profile?.level || 1
    };

    const quickReplies = Object.keys(aiResponses);

    container.innerHTML = `
    <div class="page-header">
      <h1>AI Assistant <i class="ph ph-chat-teardrop-dots"></i></h1>
      <p>Chat with Penny the Monkey for personalized financial advice based on your real data.</p>
    </div>

    <div class="card" style="padding:0; overflow:hidden;">
      <!-- Simulation Area -->
      <div class="simulation-area" style="padding:var(--space-md) var(--space-lg); border-bottom:1px solid var(--border-glass); background:rgba(255, 213, 79, 0.03); display:flex; align-items:center; gap:var(--space-md); flex-wrap:wrap;">
        <span style="font-size:13px; font-weight:600; color:var(--banana);"><i class="ph ph-magic-wand"></i> What If Scenarios:</span>
        <button class="simulation-btn" data-impact="300" data-label="Stop Daily Coffee (₹300/day)">☕ Stop Coffee</button>
        <button class="simulation-btn" data-impact="2000" data-label="Save ₹2,000/month">💰 Extra ₹2k Save</button>
        <button class="simulation-btn" data-impact="5000" data-label="Side Hustle (+₹5,000/mo)">🚀 Side Hustle</button>
        <button class="simulation-btn" data-reset="true" style="background:var(--bg-glass); color:var(--text-muted);">Reset</button>
      </div>

      <!-- Chat Header -->
      <div style="display:flex; align-items:center; gap:var(--space-md); padding:var(--space-lg); border-bottom:1px solid var(--border-glass); background: linear-gradient(135deg, rgba(108,60,224,0.1), rgba(0,214,143,0.05));">
        <div style="width:44px; height:44px; border-radius:var(--radius-full); background: linear-gradient(135deg, var(--purple-deep), var(--emerald)); display:flex; align-items:center; justify-content:center; font-size:22px;"><i class="ph ph-sparkle"></i></div>
        <div>
          <div style="font-weight:600; font-size:15px;">Penny the Monkey</div>
          <div style="font-size:12px; color:var(--emerald); display:flex; align-items:center; gap:4px;">
            <span style="width:6px; height:6px; background:var(--emerald); border-radius:50%; display:inline-block;"></span>
            Online · Your Financial Sidekick
          </div>
        </div>
      </div>

      <div class="chat-container" style="padding:0 var(--space-lg) var(--space-lg);">
        <!-- Messages -->
        <div class="chat-messages" id="chat-messages">
          ${renderMessages()}
        </div>

        <!-- Quick Replies -->
        <div class="quick-replies" id="quick-replies">
          ${quickReplies.map(q => `
            <button class="quick-reply-btn" data-query="${q}">${q}</button>
          `).join('')}
        </div>

        <!-- Chat Input -->
        <div class="chat-input-area">
          <input type="text" class="chat-input" id="chat-input" placeholder="Ask Penny anything about your finances..." />
          <button class="chat-send-btn" id="chat-send">➤</button>
        </div>
      </div>
    </div>
  `;

    // Event listeners
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send');
    const messagesDiv = document.getElementById('chat-messages');

    function sendMessage(text) {
        if (!text.trim()) return;

        // Add user message
        messages.push({ role: 'user', content: text });
        messagesDiv.innerHTML = renderMessages();
        scrollToBottom();

        // Clear input
        chatInput.value = '';

        // Show typing indicator
        setTimeout(() => {
            // Add typing indicator
            const typingEl = document.createElement('div');
            typingEl.className = 'message assistant';
            typingEl.id = 'typing-message';
            typingEl.innerHTML = `
        <div class="message-avatar"><i class="ph ph-sparkle"></i></div>
        <div class="message-bubble">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      `;
            messagesDiv.appendChild(typingEl);
            scrollToBottom();

            // Reply after delay
            setTimeout(() => {
                const typing = document.getElementById('typing-message');
                if (typing) typing.remove();

                // Find a response
                let response = getPersonalizedResponse(text, context);
                messages.push({ role: 'assistant', content: response });
                messagesDiv.innerHTML = renderMessages();
                scrollToBottom();
            }, 1500);
        }, 300);
    }

    sendBtn.addEventListener('click', () => sendMessage(chatInput.value));

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage(chatInput.value);
    });

    // Simulation buttons
    document.querySelector('.simulation-area').addEventListener('click', (e) => {
      const btn = e.target.closest('.simulation-btn');
      if (!btn) return;

      if (btn.dataset.reset) {
        window.dispatchEvent(new CustomEvent('mm:simulation_update', { detail: null }));
        sendMessage("Reset the forecast simulation.");
        return;
      }

      const impact = parseFloat(btn.dataset.impact);
      const label = btn.dataset.label;
      
      // Dispatch for Forecast page
      window.dispatchEvent(new CustomEvent('mm:simulation_update', { 
        detail: { impact, label } 
      }));

      // Penny acknowledges
      sendMessage(`What if I ${label.toLowerCase()}? Show me the impact!`);
    });

    // Quick reply buttons
    document.getElementById('quick-replies').addEventListener('click', (e) => {
        const btn = e.target.closest('.quick-reply-btn');
        if (btn) sendMessage(btn.dataset.query);
    });

    function scrollToBottom() {
        if (messagesDiv) messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
}

function renderMessages() {
    return messages.map(msg => `
    <div class="message ${msg.role === 'user' ? 'user' : 'assistant'}">
      <div class="message-avatar">${msg.role === 'user' ? '<i class="ph ph-user"></i>' : '<i class="ph ph-sparkle"></i>'}</div>
      <div class="message-bubble">${formatMessage(msg.content)}</div>
    </div>
  `).join('');
}

function formatMessage(text) {
    if (!text) return '';
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

function getPersonalizedResponse(input, ctx) {
    const lower = input.toLowerCase();
    
    // Check quick replies first
    if (aiResponses[input]) {
        // Personalize the mock responses
        return aiResponses[input]
            .replace(/₹3,200/g, `₹${ctx.income.toLocaleString()}`)
            .replace(/41%/g, `${ctx.savingsRate}%`)
            .replace(/Alex/g, ctx.name);
    }

    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        return `Hey ${ctx.name}! <i class="ph ph-sparkle"></i> Great to see you! How can I help you today? Your current balance is ₹${ctx.balance.toLocaleString()}.`;
    }
    
    if (lower.includes('balance') || lower.includes('how much')) {
        return `Your current balance is **₹${ctx.balance.toLocaleString()}**. You've earned ₹${ctx.income.toLocaleString()} and spent ₹${ctx.expenses.toLocaleString()} recently.`;
    }

    if (lower.includes('budget')) {
        const needs = ctx.income * 0.5;
        const wants = ctx.income * 0.3;
        const savings = ctx.income * 0.2;
        const achievementStr = ctx.savingsRate >= 20 ? "You're doing amazing! <i class='ph ph-confetti'></i>" : "Let's try to get that savings rate up! <i class='ph ph-rocket'></i>";
        return `Based on your income of **₹${ctx.income.toLocaleString()}**, I recommend:\n\n• **Needs (50%)**: ₹${needs.toLocaleString()}\n• **Wants (30%)**: ₹${wants.toLocaleString()}\n• **Savings (20%)**: ₹${savings.toLocaleString()}\n\nYou're currently at a **${ctx.savingsRate}% savings rate**. ${achievementStr}`;
    }

    if (lower.includes('save') || lower.includes('saving')) {
        return `Here are some savings tips, ${ctx.name}! <i class="ph ph-wallet"></i>\n\n1. You've spent ₹${ctx.expenses.toLocaleString()} recently. Try to cut back on small recurring costs.\n2. Set a strict budget for your top spending category.\n3. Your savings rate is ${ctx.savingsRate}% — let's aim for 20% by next month!\n\nConsistency is key! <i class="ph ph-sparkle"></i>`;
    }

    return `That's a great question! <i class="ph ph-sparkle"></i> Based on your real-time data from Supabase, your finances are looking healthy with a **${ctx.savingsRate}% savings rate**. \n\nYour total balance is **₹${ctx.balance.toLocaleString()}**. Keep tracking your spending and you'll reach your level ${ctx.level} goals in no time! <i class="ph ph-confetti"></i>`;
}
