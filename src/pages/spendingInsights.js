// ── Spending Insights Page ──
import { supabase } from '../lib/supabaseClient.js';
import { categories } from '../data/mockData.js';
import { createDoughnutChart, createBarChart, destroyChart } from '../utils/charts.js';

let pieChart = null;
let barChart = null;

export function destroySpendingInsights() {
  destroyChart(pieChart);
  destroyChart(barChart);
  pieChart = null;
  barChart = null;
}

export async function renderSpendingInsights(container) {
  // 1. Fetch Transactions
  const { data: { user } } = await supabase.auth.getUser();
  const { data: txns } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id);

  const expenses = (txns || []).filter(t => t.type === 'expense');
  const incomes = (txns || []).filter(t => t.type === 'income');
  
  const totalSpending = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalIncome = incomes.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalSpending) / totalIncome) * 100) : 0;

  // Group by category
  const categoryGroups = {};
  expenses.forEach(t => {
    categoryGroups[t.category] = (categoryGroups[t.category] || 0) + parseFloat(t.amount);
  });

  const spendingByCategory = Object.entries(categoryGroups).map(([catId, amount]) => {
    const meta = categories.find(c => c.id === catId);
    return {
      category: meta ? meta.name : catId,
      amount,
      icon: meta ? meta.icon : '💳',
      color: meta ? meta.color : '#9b6dff'
    };
  }).sort((a, b) => b.amount - a.amount);

  const topCategory = spendingByCategory[0] || { category: 'None', amount: 0, icon: '💳', color: '#9b6dff' };

  // Group by day of week
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dailyGroups = [0,0,0,0,0,0,0];
  expenses.forEach(t => {
    const d = new Date(t.date).getDay();
    dailyGroups[d] += parseFloat(t.amount);
  });
  const weeklySpendingData = days.map((day, i) => ({ day, amount: dailyGroups[i] }));
  const highestDay = weeklySpendingData.reduce((max, d) => d.amount > max.amount ? d : max, weeklySpendingData[0]);

  const insights = [
    {
      icon: '<i class="ph ph-calendar"></i>',
      title: `Your biggest spending day is ${highestDay.day}`,
      text: `You tend to spend ₹${highestDay.amount.toFixed(0)} on ${highestDay.day}s. Consider planning lower-cost activities on this day.`,
      bgColor: 'rgba(108,60,224,0.15)',
    },
    {
      icon: topCategory.icon,
      title: `${topCategory.category} is your top expense`,
      text: `${topCategory.category} makes up ${totalSpending > 0 ? Math.round(topCategory.amount / totalSpending * 100) : 0}% of your spending at ₹${topCategory.amount.toFixed(0)}.`,
      bgColor: 'rgba(255,107,138,0.15)',
    },
    {
      icon: '📉',
      title: 'Real-time financial tracking',
      text: `Your data is now live from Supabase. Any new transaction will update these insights immediately. <i class="ph ph-sparkle"></i>`,
      bgColor: 'rgba(0,214,143,0.15)',
    },
    {
      icon: '<i class="ph ph-lightbulb"></i>',
      title: `Savings Rate: ${savingsRate}%`,
      text: totalIncome > 0 ? `You are saving ${savingsRate}% of your income. Keep pushing for that 20%+ target!` : 'Start logging income to see your savings rate!',
      bgColor: 'rgba(255,213,79,0.15)',
    },
  ];

  container.innerHTML = `
    <div class="page-header">
      <h1>Spending Insights <i class="ph ph-chart-pie-slice"></i></h1>
      <p>Understand your spending patterns with real-time analysis.</p>
    </div>

    <!-- Summary badges -->
    <div style="display:flex; flex-wrap:wrap; gap:var(--space-md); margin-bottom:var(--space-xl);">
      <div class="badge badge-coral">Total: ₹${totalSpending.toLocaleString()}</div>
      <div class="badge badge-emerald">Savings Rate: ${savingsRate}%</div>
      <div class="badge badge-purple">Total In: ₹${totalIncome.toLocaleString()}</div>
      <div class="badge badge-banana">Top: ${topCategory.icon} ${topCategory.category}</div>
    </div>

    <!-- Charts -->
    <div class="grid-2" style="margin-bottom:var(--space-xl);">
      <!-- Pie Chart -->
      <div class="card animate-in">
        <div class="section-title">🍩 Spending by Category</div>
        <div class="chart-container" style="height:300px; display:flex; align-items:center; justify-content:center;">
          <canvas id="spending-pie"></canvas>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:16px; justify-content:center;">
          ${spendingByCategory.map(c => `
            <div style="display:flex; align-items:center; gap:6px; font-size:12px; color:var(--text-secondary);">
              <span style="width:10px; height:10px; border-radius:50%; background:${c.color}; display:inline-block;"></span>
              ${c.icon} ${c.category}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Bar Chart -->
      <div class="card animate-in animate-in-delay-1">
        <div class="section-title"><i class="ph ph-squares-four"></i> Daily Spending Pattern</div>
        <div class="chart-container" style="height:300px;">
          <canvas id="spending-bar"></canvas>
        </div>
        <div style="text-align:center; margin-top:12px; font-size:12px; color:var(--text-muted);">
          Average per day: ₹${Math.round(totalSpending / 7)}
        </div>
      </div>
    </div>

    <!-- Smart Insights -->
    <div class="section-title" style="margin-bottom:var(--space-md);"><i class="ph ph-brain"></i> Smart Insights</div>
    <div class="grid-2">
      ${insights.map((ins, i) => `
        <div class="card insight-card animate-in animate-in-delay-${i + 1}">
          <div class="insight-icon" style="background:${ins.bgColor};">${ins.icon}</div>
          <div class="insight-text">
            <h3>${ins.title}</h3>
            <p>${ins.text}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // Render charts
  setTimeout(() => {
    const pieCtx = document.getElementById('spending-pie');
    if (pieCtx && spendingByCategory.length > 0) {
      pieChart = createDoughnutChart(
        pieCtx,
        spendingByCategory.map(c => c.category),
        spendingByCategory.map(c => c.amount),
        spendingByCategory.map(c => c.color),
        {
          plugins: {
            tooltip: {
              callbacks: {
                label: (ctx) => ` ₹${ctx.parsed} (${Math.round(ctx.parsed / totalSpending * 100)}%)`,
              },
            },
          },
        }
      );
    } else if (pieCtx) {
      const ctx = pieCtx.getContext('2d');
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.textAlign = 'center';
      ctx.fillText('No data available', pieCtx.width/2, pieCtx.height/2);
    }

    const barCtx = document.getElementById('spending-bar');
    if (barCtx) {
      const avg = totalSpending / 7;
      const barColors = weeklySpendingData.map(d =>
        d.amount > avg * 1.5 ? 'rgba(255,107,138,0.7)' :
          d.amount > avg ? 'rgba(255,213,79,0.7)' :
            'rgba(0,214,143,0.7)'
      );
      barChart = createBarChart(
        barCtx,
        weeklySpendingData.map(d => d.day),
        weeklySpendingData.map(d => d.amount),
        barColors,
        {
          scales: {
            y: {
              grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
              ticks: {
                color: 'rgba(240,238,246,0.4)',
                font: { family: "'Inter', sans-serif", size: 11 },
                callback: v => '₹' + v,
              },
              border: { display: false },
            },
          },
        }
      );
    }
  }, 400);
}
