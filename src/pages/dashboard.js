// ── Dashboard Page ──
import { supabase } from '../lib/supabaseClient.js';
import { motivationalMessages } from '../data/mockData.js';
import { createLineChart, createGradient, destroyChart } from '../utils/charts.js';

let trendChart = null;

export function destroyDashboard() {
  destroyChart(trendChart);
  trendChart = null;
}

export async function renderDashboard(container) {
  const msg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
  
  // 1. Fetch User Profile
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Update Sidebar name/level if elements exist
  const nameEl = document.getElementById('user-display-name');
  const levelEl = document.getElementById('user-display-level');
  if (nameEl && profile) nameEl.textContent = profile.full_name || 'User';
  if (levelEl && profile) levelEl.innerHTML = `Level ${profile.level} ${profile.title} <i class="ph ph-star"></i>`;

  // 2. Fetch Transactions for Stats
  const { data: txns } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false });

  const recentTxns = (txns || []).slice(0, 5);

  // 3. Calculate Stats
  const income = (txns || [])
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const expenses = (txns || [])
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
  const totalBalance = income - expenses;
  
  // Health Score calculation (simplified for now)
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;
  const healthScore = Math.min(100, Math.max(0, Math.round(savingsRate + 50)));

  container.innerHTML = `
    <div class="page-header">
      <h1>Dashboard <i class="ph ph-squares-four"></i></h1>
      <p>Welcome back, ${profile?.full_name?.split(' ')[0] || 'User'}! Here's your financial overview.</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="card animate-in">
        <div class="stat-card-icon" style="background: rgba(0,214,143,0.15);"><i class="ph ph-wallet"></i></div>
        <div class="card-label">Total Balance</div>
        <div class="card-value" style="color: var(--emerald);">₹${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        <div class="card-change positive">Live update</div>
      </div>
      <div class="card animate-in animate-in-delay-1">
        <div class="stat-card-icon" style="background: rgba(108,60,224,0.15);"><i class="ph ph-arrow-circle-down"></i></div>
        <div class="card-label">Income</div>
        <div class="card-value">₹${income.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        <div class="card-change positive">Total earned</div>
      </div>
      <div class="card animate-in animate-in-delay-2">
        <div class="stat-card-icon" style="background: rgba(255,107,138,0.15);"><i class="ph ph-arrow-circle-up"></i></div>
        <div class="card-label">Expenses</div>
        <div class="card-value" style="color: var(--coral);">₹${expenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        <div class="card-change">Total spent</div>
      </div>
      <div class="card animate-in animate-in-delay-3">
        <div class="stat-card-icon" style="background: rgba(255,213,79,0.15);"><i class="ph ph-lightning"></i></div>
        <div class="card-label">Financial Health Score</div>
        <div class="card-value" style="color: var(--banana);">${healthScore}/100</div>
        <div class="health-bar" style="margin-top:12px;">
          <div class="progress-bar-track">
            <div class="progress-bar-fill" id="health-fill" style="width:0%; background: linear-gradient(90deg, var(--banana), var(--emerald));"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="dashboard-grid">
      <!-- Trend Chart (Mock data for now until we have enough historical data) -->
      <div class="card animate-in animate-in-delay-2">
        <div class="section-title"><i class="ph ph-chart-pie-slice"></i> Balance Trend</div>
        <div class="chart-container" style="height:280px;">
          <canvas id="trend-chart"></canvas>
        </div>
      </div>

      <!-- Sidebar Widgets -->
      <div style="display:flex; flex-direction:column; gap:var(--space-lg);">
        <div class="card animate-in animate-in-delay-3" style="background: linear-gradient(135deg, rgba(108,60,224,0.2), rgba(0,214,143,0.1)); border-color: rgba(108,60,224,0.3);">
          <div class="section-title"><i class="ph ph-sparkle"></i> Penny's Tip</div>
          <p style="font-size:14px; line-height:1.6; color:var(--text-secondary);">${msg}</p>
        </div>

        <div class="card animate-in animate-in-delay-4">
          <div class="section-title"><i class="ph ph-calendar"></i> This Week</div>
          <div style="display:flex; justify-content:space-between; margin-bottom:16px;">
            <div style="text-align:center;">
              <div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">Earned</div>
              <div style="font-family:var(--font-heading); font-size:20px; font-weight:700; color:var(--emerald);">₹${(income/4).toFixed(0)}</div>
            </div>
            <div style="text-align:center;">
              <div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">Spent</div>
              <div style="font-family:var(--font-heading); font-size:20px; font-weight:700; color:var(--coral);">₹${(expenses/4).toFixed(0)}</div>
            </div>
          </div>
          <div class="progress-bar-track" style="height:6px;">
            <div class="progress-bar-fill" style="width:${savingsRate}%; background: linear-gradient(90deg, var(--emerald), var(--banana));"></div>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin-top:8px; text-align:center;">Savings Rate: ${savingsRate.toFixed(1)}%</div>
        </div>
      </div>
    </div>

    <!-- Monkey Shield (AI Alerts) -->
    <div class="section-title" style="margin-bottom:var(--space-md);"><i class="ph ph-shield-check"></i> Monkey Shield — Proactive Protection</div>
    <div class="shield-section">
      ${(income > 0 && expenses > income * 0.8) ? `
        <div class="card shield-card urgent animate-in">
          <div class="shield-icon" style="background:var(--coral-glow); color:var(--coral);"><i class="ph ph-warning-octagon"></i></div>
          <div style="font-weight:700; margin-bottom:4px;">High Spending Alert!</div>
          <p style="font-size:13px; color:var(--text-secondary);">You've spent **${Math.round((expenses/income)*100)}%** of your total income. Penny suggests slowing down to keep your savings goal safe!</p>
          <span class="shield-status" style="color:var(--coral);">High Risk</span>
        </div>
      ` : `
        <div class="card shield-card animate-in">
          <div class="shield-icon" style="background:var(--emerald-glow); color:var(--emerald);"><i class="ph ph-shield-check"></i></div>
          <div style="font-weight:700; margin-bottom:4px;">Defenses Strong</div>
          <p style="font-size:13px; color:var(--text-secondary);">Your current spending is well within your income limits. Your "Shield" is active and healthy!</p>
          <span class="shield-status" style="color:var(--emerald);">Secure</span>
        </div>
      `}

      <div class="card shield-card warning animate-in animate-in-delay-1">
        <div class="shield-icon" style="background:var(--banana-glow); color:var(--banana);"><i class="ph ph-lightning"></i></div>
        <div style="font-weight:700; margin-bottom:4px;">Subscription Check</div>
        <p style="font-size:13px; color:var(--text-secondary);">Penny detected recurrent patterns. You might have ₹1,200 in upcoming subscriptions this week.</p>
        <span class="shield-status" style="color:var(--banana);">Watchlist</span>
      </div>

      <div class="card shield-card animate-in animate-in-delay-2">
        <div class="shield-icon" style="background:var(--purple-glow); color:var(--purple-light);"><i class="ph ph-target"></i></div>
        <div style="font-weight:700; margin-bottom:4px;">Savings Streak</div>
        <p style="font-size:13px; color:var(--text-secondary);">You're on a **5-day** savings streak! Keep it up to evolve your Monkey to the next level.</p>
        <span class="shield-status" style="color:var(--purple-light);">Active</span>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="card animate-in animate-in-delay-4" style="margin-top:var(--space-xl);">
      <div class="section-title" style="justify-content:space-between;">
        <span><i class="ph ph-receipt"></i> Recent Transactions</span>
        <a href="#add-transaction" style="font-size:13px; color:var(--purple-light); text-decoration:none;">+ Add New</a>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px; margin-top:8px;" id="dashboard-recent-txns">
        ${recentTxns.length > 0 ? recentTxns.map(tx => `
          <div style="display:flex; align-items:center; justify-content:space-between; padding:12px; background:var(--bg-glass); border-radius:var(--radius-md); transition: background var(--transition-fast);">
            <div style="display:flex; align-items:center; gap:12px;">
              <span style="font-size:24px;">${tx.category.toLowerCase().includes('food') ? '🍔' : tx.category.toLowerCase().includes('salary') ? '💰' : '💳'}</span>
              <div>
                <div style="font-size:14px; font-weight:500;">${tx.description || tx.category}</div>
                <div style="font-size:12px; color:var(--text-muted);">${tx.date}</div>
              </div>
            </div>
            <div style="font-family:var(--font-heading); font-weight:700; font-size:15px; color:${tx.type === 'income' ? 'var(--emerald)' : 'var(--coral)'};">
              ${tx.type === 'income' ? '+' : '-'}₹${parseFloat(tx.amount).toFixed(2)}
            </div>
          </div>
        `).join('') : '<p style="text-align:center; color:var(--text-muted); padding:20px;">No transactions yet.</p>'}
      </div>
    </div>
  `;

  // Animate health score bar
  setTimeout(() => {
    const fill = document.getElementById('health-fill');
    if (fill) fill.style.width = healthScore + '%';
  }, 300);

  // Still use some mock data for the trend chart until we have enough real DB entries to plot a trend
  const mockTrend = [
    { month: 'Jan', balance: totalBalance * 0.8, income: income * 0.9, expenses: expenses * 0.8 },
    { month: 'Feb', balance: totalBalance * 0.9, income: income * 0.95, expenses: expenses * 0.9 },
    { month: 'Mar', balance: totalBalance, income: income, expenses: expenses },
  ];

  setTimeout(() => {
    const ctx = document.getElementById('trend-chart');
    if (!ctx) return;
    const context = ctx.getContext('2d');

    const balGradient = createGradient(context, 'rgba(0,214,143,0.3)', 'rgba(0,214,143,0.01)');
    const incGradient = createGradient(context, 'rgba(108,60,224,0.2)', 'rgba(108,60,224,0.01)');

    trendChart = createLineChart(
      ctx,
      mockTrend.map(m => m.month),
      [
        {
          label: 'Balance',
          data: mockTrend.map(m => m.balance),
          borderColor: '#00d68f',
          backgroundColor: balGradient,
          fill: true,
          pointBackgroundColor: '#0d0a1a',
          pointBorderColor: '#00d68f',
        },
        {
          label: 'Income',
          data: mockTrend.map(m => m.income),
          borderColor: '#9b6dff',
          backgroundColor: incGradient,
          fill: true,
          pointBackgroundColor: '#0d0a1a',
          pointBorderColor: '#9b6dff',
        },
        {
          label: 'Expenses',
          data: mockTrend.map(m => m.expenses),
          borderColor: '#ff6b8a',
          backgroundColor: 'transparent',
          fill: false,
          pointBackgroundColor: '#0d0a1a',
          pointBorderColor: '#ff6b8a',
          borderDash: [5, 5],
        },
      ],
      {
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'end',
            labels: {
              color: 'rgba(240,238,246,0.6)',
              font: { family: "'Inter', sans-serif", size: 11 },
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16,
            },
          },
        },
        scales: {
          y: {
            grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
            ticks: {
              color: 'rgba(240,238,246,0.4)',
              font: { family: "'Inter', sans-serif", size: 11 },
              callback: v => '₹' + v.toLocaleString(),
            },
            border: { display: false },
          },
        },
      }
    );
  }, 400);
}
