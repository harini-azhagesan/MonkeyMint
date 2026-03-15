// ── Financial Forecast Page ──
import { supabase } from '../lib/supabaseClient.js';
import { createLineChart, createGradient, destroyChart } from '../utils/charts.js';

let forecastChart = null;
let simulationState = JSON.parse(localStorage.getItem('mm_simulation')) || null;

export function destroyForecast() {
    destroyChart(forecastChart);
    forecastChart = null;
}

export async function renderForecast(container) {
    // Listen for simulation updates from AI Assistant
    const handleSimUpdate = (e) => {
      simulationState = e.detail;
      localStorage.setItem('mm_simulation', JSON.stringify(simulationState));
      renderForecast(container); 
    };
    
    window.addEventListener('mm:simulation_update', handleSimUpdate, { once: true });
    // 1. Fetch Transactions
    const { data: { user } } = await supabase.auth.getUser();
    const { data: txns } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id);

    const expenses = (txns || []).filter(t => t.type === 'expense');
    const incomes = (txns || []).filter(t => t.type === 'income');
    
    const totalExp = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalInc = incomes.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const balance = totalInc - totalExp;

    // Simple monthly avg (mock logic based on real data)
    const monthlyIncome = totalInc > 0 ? totalInc : 5000; // Baseline if no data
    const monthlyExpense = totalExp > 0 ? totalExp : 3000;
    
    const months = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const currentPath = [];
    const reducedSpending = [];
    
    let currentBal = balance;
    let optimizedBal = balance;

    months.forEach((_, i) => {
        currentBal += (monthlyIncome - monthlyExpense);
        optimizedBal += (monthlyIncome - (monthlyExpense * 0.8)); // 20% reduction scenario
        currentPath.push(Math.round(currentBal));
        reducedSpending.push(Math.round(optimizedBal));
    });

    // ── Simulation Logic ──
    let simulatedPath = null;
    if (simulationState) {
      let simBal = balance;
      simulatedPath = [];
      const dailyImpact = simulationState.impact || 0;
      // If it's a "Stop Daily Coffee" (300/day), multiply by 30
      const monthlySimImpact = dailyImpact > 500 ? dailyImpact : dailyImpact * 30; 
      
      months.forEach(() => {
        simBal += (monthlyIncome - monthlyExpense + monthlySimImpact);
        simulatedPath.push(Math.round(simBal));
      });
    }

    const currentEnd = currentPath[currentPath.length - 1];
    const reducedEnd = reducedSpending[reducedSpending.length - 1];
    const simulatedEnd = simulatedPath ? simulatedPath[simulatedPath.length - 1] : null;
    const difference = reducedEnd - currentEnd;

    container.innerHTML = `
    <div class="page-header">
      <h1>Financial Forecast <i class="ph ph-trend-up"></i></h1>
      <p>AI-powered predictions based on your live spending patterns.</p>
    </div>

    <!-- Simulation Banner -->
    ${simulationState ? `
    <div class="card animate-in" style="background:var(--purple-glow); border-color:var(--purple-light); margin-bottom:var(--space-lg); display:flex; align-items:center; justify-content:space-between; padding:var(--space-md) var(--space-lg);">
      <div style="display:flex; align-items:center; gap:var(--space-md);">
        <div style="font-size:24px;">🔮</div>
        <div>
          <div style="font-weight:700; color:var(--text-primary);">Simulation Active: ${simulationState.label}</div>
          <div style="font-size:12px; color:var(--text-secondary);">Showing how this change impacts your 6-month wealth.</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Simulated End Balance</div>
        <div style="font-size:20px; font-weight:800; color:var(--purple-light);">₹${simulatedEnd.toLocaleString()}</div>
      </div>
    </div>
    ` : ''}

    <!-- Key stats -->
    <div class="stats-grid" style="margin-bottom:var(--space-xl);">
      <div class="card animate-in" style="text-align:center;">
        <div class="card-label">Predicted Balance (Aug)</div>
        <div class="card-value" style="color:var(--emerald);">₹${currentEnd.toLocaleString()}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Current path</div>
      </div>
      <div class="card animate-in animate-in-delay-1" style="text-align:center;">
        <div class="card-label">Optimized Scenario</div>
        <div class="card-value" style="color:var(--banana);">₹${reducedEnd.toLocaleString()}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Reduced spending</div>
      </div>
      <div class="card animate-in animate-in-delay-2" style="text-align:center;">
        <div class="card-label">Wealth Difference</div>
        <div class="card-value" style="color:var(--purple-light);">+₹${(simulatedEnd ? simulatedEnd - currentEnd : difference).toLocaleString()}</div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">${simulationState ? 'From simulation' : 'By optimizing spending'}</div>
      </div>
    </div>

    <!-- Forecast Chart -->
    <div class="card animate-in animate-in-delay-2" style="margin-bottom:var(--space-xl);">
      <div class="section-title" style="justify-content:space-between;">
        <span><i class="ph ph-squares-four"></i> 6-Month Balance Prediction</span>
        <div style="display:flex; gap:var(--space-md); font-size:12px; flex-wrap:wrap; justify-content:flex-end;">
          <span style="display:flex; align-items:center; gap:6px; color:var(--text-secondary);">
            <span style="width:20px; height:3px; background:var(--emerald); border-radius:2px; display:inline-block;"></span>
            Current
          </span>
          <span style="display:flex; align-items:center; gap:6px; color:var(--text-secondary);">
            <span style="width:20px; height:3px; background:var(--banana); border-radius:3px; display:inline-block; border-bottom:2px dashed var(--banana);"></span>
            Optimized
          </span>
          ${simulationState ? `
          <span style="display:flex; align-items:center; gap:6px; color:var(--text-secondary);">
            <span style="width:20px; height:3px; background:var(--purple-light); border-radius:2px; display:inline-block; box-shadow:0 0 10px var(--purple-glow);"></span>
            Simulated
          </span>
          ` : ''}
        </div>
      </div>
      <div class="chart-container" style="height:320px;">
        <canvas id="forecast-chart"></canvas>
      </div>
    </div>

    <!-- Scenario Comparison -->
    <div class="section-title" style="margin-bottom:var(--space-md);">⚖️ Scenario Comparison</div>
    <div class="scenario-cards" style="margin-bottom:var(--space-xl);">
      <div class="card scenario-card animate-in animate-in-delay-3">
        <div class="scenario-label">
          <div class="scenario-dot" style="background:var(--emerald);"></div>
          <span style="font-weight:600;">Current Spending</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">Estimated monthly expenses</span>
            <span style="font-weight:600; font-size:13px;">₹${monthlyExpense.toLocaleString()}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">Estimated monthly savings</span>
            <span style="font-weight:600; font-size:13px; color:var(--emerald);">₹${(monthlyIncome - monthlyExpense).toLocaleString()}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">6-month projection</span>
            <span style="font-weight:600; font-size:13px;">₹${currentEnd.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div class="card scenario-card animate-in animate-in-delay-4" style="border-color: rgba(255,213,79,0.2); background: linear-gradient(135deg, rgba(255,213,79,0.05), var(--bg-card));">
        <div class="scenario-label">
          <div class="scenario-dot" style="background:var(--banana);"></div>
          <span style="font-weight:600;">Reduced Spending</span>
          <span class="badge badge-banana" style="margin-left:auto;">Recommended</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">Monthly expenses (Goal)</span>
            <span style="font-weight:600; font-size:13px;">₹${(monthlyExpense * 0.8).toLocaleString()}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">Estimated monthly savings</span>
            <span style="font-weight:600; font-size:13px; color:var(--emerald);">₹${(monthlyIncome - (monthlyExpense * 0.8)).toLocaleString()}</span>
          </div>
          <div style="display:flex; justify-content:space-between; padding:8px 12px; background:var(--bg-glass); border-radius:var(--radius-sm);">
            <span style="color:var(--text-secondary); font-size:13px;">6-month projection</span>
            <span style="font-weight:600; font-size:13px; color:var(--banana);">₹${reducedEnd.toLocaleString()} ✨</span>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Insights -->
    <div class="section-title" style="margin-bottom:var(--space-md);"><i class="ph ph-brain"></i> AI Insights</div>
    <div style="display:flex; flex-direction:column; gap:var(--space-md);">
        <div class="card insight-card animate-in">
          <div class="insight-icon" style="background:var(--emerald-glow);"><i class="ph ph-sparkle"></i></div>
          <div class="insight-text">
            <h3>Live Data Accuracy</h3>
            <p>These predictions are now calculated using your real transaction history from the database. The more you log, the more accurate Penny becomes!</p>
          </div>
        </div>
        <div class="card insight-card animate-in animate-in-delay-1">
          <div class="insight-icon" style="background:var(--banana-glow);"><i class="ph ph-lightbulb"></i></div>
          <div class="insight-text">
            <h3>The 20% Rule</h3>
            <p>Our optimized scenario assumes you reduce non-essential spending by 20%. Based on your data, this could build an extra ₹${difference.toLocaleString()} in your balance by August.</p>
          </div>
        </div>
    </div>
  `;

    // Render forecast chart
    setTimeout(() => {
        const ctx = document.getElementById('forecast-chart');
        if (!ctx) return;
        const context = ctx.getContext('2d');

        const currentGradient = createGradient(context, 'rgba(0,214,143,0.25)', 'rgba(0,214,143,0.01)');
        const reducedGradient = createGradient(context, 'rgba(255,213,79,0.15)', 'rgba(255,213,79,0.01)');

        forecastChart = createLineChart(
            ctx,
            months,
            [
                {
                    label: 'Current Path',
                    data: currentPath,
                    borderColor: '#00d68f',
                    backgroundColor: currentGradient,
                    fill: true,
                    pointBackgroundColor: '#0d0a1a',
                    pointBorderColor: '#00d68f',
                    borderWidth: 3,
                },
                {
                    label: 'Reduced Spending scenario',
                    data: reducedSpending,
                    borderColor: '#ffd54f',
                    backgroundColor: reducedGradient,
                    fill: true,
                    pointBackgroundColor: '#0d0a1a',
                    pointBorderColor: '#ffd54f',
                    borderDash: [6, 4],
                    borderWidth: 3,
                },
                ...(simulatedPath ? [{
                    label: 'Simulated Path',
                    data: simulatedPath,
                    borderColor: '#9b6dff',
                    backgroundColor: createGradient(context, 'rgba(155,109,255,0.2)', 'rgba(155,109,255,0.02)'),
                    fill: true,
                    pointBackgroundColor: '#0d0a1a',
                    pointBorderColor: '#9b6dff',
                    borderWidth: 3,
                    tension: 0.4
                }] : []),
            ],
            {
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
