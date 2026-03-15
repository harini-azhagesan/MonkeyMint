// ── Add Transaction Page ──
import { supabase } from '../lib/supabaseClient.js';
import { categories } from '../data/mockData.js';

let selectedCategory = null;
let transactionType = 'expense';

export function destroyAddTransaction() {
    selectedCategory = null;
    transactionType = 'expense';
}

export function renderAddTransaction(container) {
    const expenseCategories = categories.filter(c => !['salary', 'freelance'].includes(c.id));
    const incomeCategories = categories.filter(c => ['salary', 'freelance', 'gifts', 'other'].includes(c.id));

    const quickExpenses = [
        { label: '<i class="ph ph-coffee"></i> Coffee ₹5', amount: 5, category: 'food' },
        { label: '<i class="ph ph-hamburger"></i> Lunch ₹12', amount: 12, category: 'food' },
        { label: '🚌 Bus ₹2.75', amount: 2.75, category: 'transport' },
        { label: '<i class="ph ph-car"></i> Uber ₹15', amount: 15, category: 'transport' },
        { label: '🎬 Movie ₹14', amount: 14, category: 'entertainment' },
        { label: '💊 Pharmacy ₹20', amount: 20, category: 'health' },
    ];

    container.innerHTML = `
    <div class="page-header">
      <h1>Add Transaction <i class="ph ph-plus-circle"></i></h1>
      <p>Log your income and expenses to stay on track.</p>
    </div>

    <div class="grid-2">
      <!-- Form -->
      <div>
        <div class="card animate-in" style="margin-bottom:var(--space-lg);">
          <div class="section-title"><i class="ph ph-money"></i> Transaction Type</div>
          <div class="toggle-group" style="margin-bottom:var(--space-lg);">
            <button class="toggle-btn active" id="toggle-expense" onclick="window._setTxType('expense')"><i class="ph ph-money"></i> Expense</button>
            <button class="toggle-btn" id="toggle-income" onclick="window._setTxType('income')"><i class="ph ph-wallet"></i> Income</button>
          </div>

          <div class="input-group">
            <label>Amount (₹)</label>
            <input type="number" class="input-field" id="tx-amount" placeholder="0.00" min="0" step="0.01">
          </div>

          <div class="input-group">
            <label>Description</label>
            <input type="text" class="input-field" id="tx-description" placeholder="What was this for?">
          </div>

          <div class="input-group">
            <label>Date</label>
            <input type="date" class="input-field" id="tx-date" value="${new Date().toISOString().split('T')[0]}">
          </div>

          <div id="tx-error" class="badge badge-coral" style="display:none; width:100%; margin-bottom:15px; padding:8px; justify-content:center;"></div>

          <button class="btn btn-primary" style="width:100%; margin-top:var(--space-md); padding:14px;" id="submit-tx">
            ✨ Add Transaction
          </button>
        </div>

        <!-- Quick Add -->
        <div class="card animate-in animate-in-delay-2">
          <div class="section-title"><i class="ph ph-lightning"></i> Quick Add</div>
          <div class="quick-add-grid" id="quick-add-grid">
            ${quickExpenses.map(q => `
              <button class="quick-add-btn" data-amount="${q.amount}" data-category="${q.category}" data-label="${q.label}">
                ${q.label}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Category Selection -->
      <div class="card animate-in animate-in-delay-1">
        <div class="section-title" id="category-title">📂 Expense Category</div>
        <div class="category-grid" id="category-grid">
          ${expenseCategories.map(cat => `
            <div class="category-item" data-id="${cat.id}" onclick="window._selectCategory('${cat.id}')">
              <span class="category-icon">${cat.icon}</span>
              <span>${cat.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Success overlay (hidden) -->
    <div id="success-overlay" class="success-overlay" style="display:none;">
      <div class="success-content">
        <div class="success-icon"><i class="ph ph-sparkle"></i>✅</div>
        <div class="success-text">Transaction Added!</div>
        <p style="color:var(--text-secondary); margin-top:8px; font-size:14px;">Penny is proud of your tracking! 🍌</p>
      </div>
    </div>
  `;

    // Category selection
    window._selectCategory = (id) => {
        selectedCategory = id;
        document.querySelectorAll('.category-item').forEach(item => {
            item.classList.toggle('selected', item.dataset.id === id);
        });
    };

    // Toggle type
    window._setTxType = (type) => {
        transactionType = type;
        const expBtn = document.getElementById('toggle-expense');
        const incBtn = document.getElementById('toggle-income');
        const catTitle = document.getElementById('category-title');
        const catGrid = document.getElementById('category-grid');

        expBtn?.classList.toggle('active', type === 'expense');
        incBtn?.classList.toggle('active', type === 'income');

        const cats = type === 'expense' ? expenseCategories : incomeCategories;
        if (catTitle) catTitle.textContent = type === 'expense' ? '📂 Expense Category' : '📂 Income Category';
        if (catGrid) catGrid.innerHTML = cats.map(cat => `
          <div class="category-item" data-id="${cat.id}" onclick="window._selectCategory('${cat.id}')">
            <span class="category-icon">${cat.icon}</span>
            <span>${cat.name}</span>
          </div>
        `).join('');
        selectedCategory = null;
    };

    // Quick add buttons
    document.getElementById('quick-add-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('.quick-add-btn');
        if (!btn) return;
        document.getElementById('tx-amount').value = btn.dataset.amount;
        document.getElementById('tx-description').value = btn.dataset.label.replace(/^[^\s^₹]+\s?₹?/, '');
        window._selectCategory(btn.dataset.category);

        // Pulse effect
        btn.style.transform = 'scale(0.95)';
        btn.style.borderColor = 'var(--emerald)';
        setTimeout(() => {
            btn.style.transform = '';
            btn.style.borderColor = '';
        }, 300);
    });

    // Submit
    document.getElementById('submit-tx').addEventListener('click', async () => {
        const amount = document.getElementById('tx-amount').value;
        const desc = document.getElementById('tx-description').value;
        const date = document.getElementById('tx-date').value;
        const errorDiv = document.getElementById('tx-error');
        const submitBtn = document.getElementById('submit-tx');

        if (!amount || !desc || !selectedCategory) {
            submitBtn.style.animation = 'none';
            submitBtn.offsetHeight; // reflow
            submitBtn.style.animation = 'shake 0.4s ease';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Saving...';
        errorDiv.style.display = 'none';

        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { error } = await supabase.from('transactions').insert({
                user_id: user.id,
                type: transactionType,
                amount: parseFloat(amount),
                description: desc,
                category: selectedCategory,
                date: date
            });

            if (error) throw error;

            // Show success
            const overlay = document.getElementById('success-overlay');
            overlay.style.display = 'flex';

            setTimeout(() => {
                overlay.style.display = 'none';
                // Reset form
                document.getElementById('tx-amount').value = '';
                document.getElementById('tx-description').value = '';
                selectedCategory = null;
                document.querySelectorAll('.category-item').forEach(i => i.classList.remove('selected'));
                submitBtn.disabled = false;
                submitBtn.innerHTML = '✨ Add Transaction';
            }, 2000);

        } catch (err) {
            errorDiv.textContent = err.message;
            errorDiv.style.display = 'flex';
            submitBtn.disabled = false;
            submitBtn.innerHTML = '✨ Add Transaction';
        }
    });

    // Add shake keyframe
    if (!document.getElementById('shake-style')) {
        const style = document.createElement('style');
        style.id = 'shake-style';
        style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-8px); }
        50% { transform: translateX(8px); }
        75% { transform: translateX(-4px); }
      }
    `;
        document.head.appendChild(style);
    }
}
