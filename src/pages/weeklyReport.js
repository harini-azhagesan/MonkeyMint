import { supabase } from '../lib/supabaseClient.js';
import { categories } from '../data/mockData.js';
import html2pdf from 'html2pdf.js';

export async function renderWeeklyReport(container) {
  // 1. Fetch Data
  const { data: { user } } = await supabase.auth.getUser();
  const { data: txns } = await supabase.from('transactions').select('*').eq('user_id', user.id);
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  // 2. Process Weekly Metrics
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const thisWeekTxns = (txns || []).filter(t => new Date(t.date) >= oneWeekAgo);
  const lastWeekTxns = (txns || []).filter(t => new Date(t.date) >= twoWeeksAgo && new Date(t.date) < oneWeekAgo);

  const calcStats = (list) => {
    const inc = list.filter(t => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
    const exp = list.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
    return { inc, exp, count: list.length };
  };

  const current = calcStats(thisWeekTxns);
  const previous = calcStats(lastWeekTxns);

  const savingsRate = current.inc > 0 ? Math.round(((current.inc - current.exp) / current.inc) * 100) : 0;
  
  // Find top category this week
  const catGroups = {};
  thisWeekTxns.filter(t => t.type === 'expense').forEach(t => {
    catGroups[t.category] = (catGroups[t.category] || 0) + parseFloat(t.amount);
  });
  const topCatId = Object.entries(catGroups).sort((a,b) => b[1] - a[1])[0]?.[0];
  const topCatMeta = categories.find(c => c.id === topCatId) || { name: 'Other', icon: '💳' };
  const topCatAmount = catGroups[topCatId] || 0;

  const dateRange = `${oneWeekAgo.toLocaleDateString('en-US', {month:'short', day:'numeric'})} - ${now.toLocaleDateString('en-US', {month:'short', day:'numeric'})}`;

  const r = {
    dateRange,
    savingsRate,
    transactions: current.count,
    avgDaily: current.exp / 7,
    income: current.inc,
    expenses: current.exp,
    savings: current.inc - current.exp,
    topCategory: {
        name: topCatMeta.name,
        icon: topCatMeta.icon,
        amount: topCatAmount
    },
    comparedToLastWeek: {
        income: previous.inc > 0 ? Math.round(((current.inc - previous.inc) / previous.inc) * 100) : 0,
        expenses: previous.exp > 0 ? Math.round(((current.exp - previous.exp) / previous.exp) * 100) : 0,
        savings: (previous.inc - previous.exp) > 0 ? Math.round(((current.inc - current.exp - (previous.inc - previous.exp)) / (previous.inc - previous.exp)) * 100) : 0
    },
    suggestions: [
        { title: 'Top Spending Alert', text: `You spent ₹${topCatAmount.toLocaleString()} on ${topCatMeta.name} this week. Try to reduce this by 10% next week.`, icon: topCatMeta.icon, color: 'coral' },
        { title: 'Savings Goal', text: `Your savings rate is ${savingsRate}%. Maintaining over 20% will help you unlock the next tier!`, icon: '<i class="ph ph-shooting-star"></i>', color: 'emerald' },
        { title: 'Income Trend', text: current.inc > previous.inc ? 'Your income is up! Consider moving the surplus to your high-interest savings.' : 'Plan your expenses carefully as income is stable this week.', icon: '<i class="ph ph-chart-line-up"></i>', color: 'purple' }
    ]
  };

  container.innerHTML = `
    <div class="page-header" style="text-align:center; position:relative;">
      <h1>Weekly AI Report <i class="ph ph-file-text"></i></h1>
      <p>Your personalized financial summary for ${r.dateRange}</p>
      <button id="download-report" class="btn btn-primary" style="position:absolute; right:0; top:50%; transform:translateY(-50%);">
        <i class="ph ph-arrow-circle-down"></i> Download PDF
      </button>
    </div>

    <div id="report-content-area">
    <!-- Report Header Card -->
    <div class="card animate-in" style="text-align:center; margin-bottom:var(--space-xl); background: linear-gradient(135deg, rgba(108,60,224,0.15), rgba(0,214,143,0.08)); border-color: rgba(108,60,224,0.2);">
      <div style="font-size:48px; margin-bottom:var(--space-md);"><i class="ph ph-sparkle"></i><i class="ph ph-squares-four"></i></div>
      <h2 style="font-family:var(--font-heading); font-size:22px; font-weight:700; margin-bottom:8px;">
        Weekly Financial Report
      </h2>
      <p style="color:var(--text-secondary); font-size:14px;">${r.dateRange}</p>
      <div style="display:flex; justify-content:center; gap:var(--space-md); margin-top:var(--space-md);">
        <span class="badge badge-emerald">Savings Rate: ${r.savingsRate}%</span>
        <span class="badge badge-purple">${r.transactions} Transactions</span>
        <span class="badge badge-banana">Avg: ₹${r.avgDaily.toFixed(0)}/day</span>
      </div>
    </div>

    <!-- Metric Cards -->
    <div class="report-grid">
      <div class="card report-metric animate-in animate-in-delay-1">
        <div class="report-metric-icon"><i class="ph ph-wallet"></i></div>
        <div class="report-metric-value" style="color:var(--emerald);">₹${r.income.toLocaleString()}</div>
        <div class="report-metric-label">Income</div>
        <div class="card-change ${r.comparedToLastWeek.income >= 0 ? 'positive' : 'negative'}" style="justify-content:center; margin-top:8px;">
            ${r.comparedToLastWeek.income >= 0 ? '↑' : '↓'} ${Math.abs(r.comparedToLastWeek.income)}% vs last week
        </div>
      </div>

      <div class="card report-metric animate-in animate-in-delay-2">
        <div class="report-metric-icon"><i class="ph ph-arrow-circle-up"></i></div>
        <div class="report-metric-value" style="color:var(--coral);">₹${r.expenses.toLocaleString()}</div>
        <div class="report-metric-label">Expenses</div>
        <div class="card-change ${r.comparedToLastWeek.expenses <= 0 ? 'positive' : 'negative'}" style="justify-content:center; margin-top:8px;">
            ${r.comparedToLastWeek.expenses >= 0 ? '↑' : '↓'} ${Math.abs(r.comparedToLastWeek.expenses)}% vs last week
        </div>
      </div>

      <div class="card report-metric animate-in animate-in-delay-3">
        <div class="report-metric-icon"><i class="ph ph-bank"></i></div>
        <div class="report-metric-value" style="color:var(--banana);">₹${r.savings.toLocaleString()}</div>
        <div class="report-metric-label">Savings</div>
        <div class="card-change ${r.comparedToLastWeek.savings >= 0 ? 'positive' : 'negative'}" style="justify-content:center; margin-top:8px;">
            ${r.comparedToLastWeek.savings >= 0 ? '↑' : '↓'} ${Math.abs(r.comparedToLastWeek.savings)}% vs last week
        </div>
      </div>

      <div class="card report-metric animate-in animate-in-delay-4">
        <div class="report-metric-icon">${r.topCategory.icon}</div>
        <div class="report-metric-value" style="color:var(--purple-light);">₹${r.topCategory.amount.toLocaleString()}</div>
        <div class="report-metric-label">Top: ${r.topCategory.name}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:8px;">Biggest spend category</div>
      </div>
    </div>

    <!-- Weekly Breakdown Bar -->
    <div class="card animate-in animate-in-delay-3" style="margin-bottom:var(--space-xl);">
      <div class="section-title"><i class="ph ph-squares-four"></i> Income vs Expenses</div>
      <div style="margin-top:var(--space-md);">
        <div style="display:flex; align-items:center; gap:var(--space-md); margin-bottom:var(--space-md);">
          <span style="font-size:13px; color:var(--text-secondary); width:80px;">Income</span>
          <div class="progress-bar-track" style="flex:1; height:20px; border-radius:var(--radius-md);">
            <div class="progress-bar-fill" id="income-bar" style="width:0%; background: linear-gradient(90deg, var(--emerald), var(--emerald-light)); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:flex-end; padding-right:8px;">
              <span style="font-size:11px; font-weight:600;">₹${r.income.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:var(--space-md); margin-bottom:var(--space-md);">
          <span style="font-size:13px; color:var(--text-secondary); width:80px;">Expenses</span>
          <div class="progress-bar-track" style="flex:1; height:20px; border-radius:var(--radius-md);">
            <div class="progress-bar-fill" id="expense-bar" style="width:0%; background: linear-gradient(90deg, var(--coral), #ff8fa8); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:flex-end; padding-right:8px;">
              <span style="font-size:11px; font-weight:600;">₹${r.expenses.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:var(--space-md);">
          <span style="font-size:13px; color:var(--text-secondary); width:80px;">Saved</span>
          <div class="progress-bar-track" style="flex:1; height:20px; border-radius:var(--radius-md);">
            <div class="progress-bar-fill" id="savings-bar" style="width:0%; background: linear-gradient(90deg, var(--banana), var(--banana-light)); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:flex-end; padding-right:8px;">
              <span style="font-size:11px; font-weight:600;">₹${r.savings.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Improvement Suggestions -->
    <div class="section-title" style="margin-bottom:var(--space-md);"><i class="ph ph-lightbulb"></i> Personalized Suggestions</div>
    <div class="grid-2">
      ${r.suggestions.map((s, i) => `
        <div class="card suggestion-card animate-in animate-in-delay-${(i % 4) + 1}">
          <div class="suggestion-icon" style="background:var(--${s.color}-glow);">${s.icon}</div>
          <div class="suggestion-content">
            <h3>${s.title}</h3>
            <p>${s.text}</p>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Penny's Summary -->
    <div class="card animate-in" style="margin-top:var(--space-xl); text-align:center; background: linear-gradient(135deg, rgba(108,60,224,0.1), rgba(0,214,143,0.08));">
      <div style="font-size:48px; margin-bottom:var(--space-md);"><i class="ph ph-sparkle"></i></div>
      <h3 style="font-family:var(--font-heading); font-size:18px; margin-bottom:8px;">Penny's Verdict</h3>
      <p style="color:var(--text-secondary); font-size:14px; max-width:500px; margin:0 auto; line-height:1.7;">
        "Great week, ${profile?.full_name?.split(' ')[0] || 'User'}! <i class="ph ph-confetti"></i> You saved ${r.savingsRate}% of your income. 
        Keep this up and you'll hit your goals in no time! Your live data is now synced with Supabase. <i class="ph ph-trophy"></i>"
      </p>
    </div>
    </div> <!-- end report-content-area -->
  `;

  // Download PDF logic
  document.getElementById('download-report').addEventListener('click', () => {
    const element = document.getElementById('report-content-area');
    const opt = {
      margin: 0.5,
      filename: `MonkeyMint_WeeklyReport_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    const btn = document.getElementById('download-report');
    btn.innerHTML = '⏳ Generating...';
    btn.style.pointerEvents = 'none';

    html2pdf().set(opt).from(element).save().then(() => {
      btn.innerHTML = '✅ Downloaded!';
      setTimeout(() => {
        btn.innerHTML = '<i class="ph ph-arrow-circle-down"></i> Download PDF';
        btn.style.pointerEvents = 'auto';
      }, 3000);
    });
  });

  // Animate progress bars
  setTimeout(() => {
    const total = r.income || 1;
    const incomeBar = document.getElementById('income-bar');
    const expenseBar = document.getElementById('expense-bar');
    const savingsBar = document.getElementById('savings-bar');

    if (incomeBar) incomeBar.style.width = '100%';
    if (expenseBar) expenseBar.style.width = Math.min(100, Math.round(r.expenses / total * 100)) + '%';
    if (savingsBar) savingsBar.style.width = Math.max(0, Math.min(100, Math.round(r.savings / total * 100))) + '%';
  }, 400);
}
