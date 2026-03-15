// ── Goals & Habit Tracker Page ──
import { supabase } from '../lib/supabaseClient.js';
import { motivationalMessages } from '../data/mockData.js';

export async function renderGoals(container) {
    // 1. Fetch User Data
    const { data: { user } } = await supabase.auth.getUser();
    
    // Fetch Profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    // Fetch Goals
    const { data: userGoals } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Fetch Habits
    const { data: userHabits } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Fetch Achievements
    const { data: userAchievements } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', user.id);

    const xpPercent = profile ? Math.round((profile.xp / profile.xp_to_next) * 100) : 0;

    const iconOptions = [
        '<i class="ph ph-target"></i>',
        '<i class="ph ph-shield-check"></i>',
        '<i class="ph ph-laptop"></i>',
        '<i class="ph ph-airplane"></i>',
        '<i class="ph ph-books"></i>',
        '<i class="ph ph-house"></i>'
    ];
    
    const colorOptions = [
        { name: 'emerald', hex: 'var(--emerald)' },
        { name: 'banana', hex: 'var(--banana)' },
        { name: 'purple', hex: 'var(--purple-light)' },
        { name: 'coral', hex: 'var(--coral)' },
        { name: 'grape', hex: '#9b6dff' }
    ];

    container.innerHTML = `
    <div class="page-header">
      <h1>Goals & Habits <i class="ph ph-target"></i></h1>
      <p>Track your financial goals, build healthy habits, and earn achievements.</p>
    </div>

    <!-- Level Progression -->
    <div class="card level-bar animate-in" style="margin-bottom:var(--space-xl); background: linear-gradient(135deg, rgba(108,60,224,0.15), rgba(0,214,143,0.08)); border-color: rgba(108,60,224,0.2);">
      <div class="level-info">
        <div class="level-number">${profile?.level || 1}</div>
        <div class="level-label">Level</div>
      </div>
      <div class="level-progress">
        <div class="level-progress-text">
          <span>${profile?.title || 'Beginner Saver'}</span>
          <span>${(profile?.xp || 0).toLocaleString()} / ${(profile?.xp_to_next || 1000).toLocaleString()} XP</span>
        </div>
        <div class="progress-bar-track" style="height:10px;">
          <div class="progress-bar-fill" id="xp-fill" style="width:0%; background: linear-gradient(90deg, var(--purple-deep), var(--purple-light), var(--emerald));"></div>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin-top:6px; text-align:center;">
          ${(profile?.xp_to_next || 1000) - (profile?.xp || 0)} XP to Level ${(profile?.level || 1) + 1} <i class="ph ph-rocket"></i>
        </div>
      </div>
    </div>

    <!-- Savings Goals -->
    <div class="header-actions">
      <div class="section-title" style="margin-bottom:0;"><i class="ph ph-trophy"></i> Savings Goals</div>
      <button class="btn btn-emerald btn-sm" id="btn-add-goal">+ Add Goal</button>
    </div>
    
    <!-- Goal Creator Form -->
    <div class="goal-creator" id="goal-creator-form">
      <div id="goal-error" class="badge badge-coral" style="display:none; width:100%; margin-bottom:15px; padding:8px; justify-content:center;"></div>
      <div class="form-group">
        <input type="text" class="form-control" placeholder="Goal name" id="goal-name" style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-light); margin-bottom: 15px; padding: 12px 16px; border-radius: 12px; width: 100%; color: #fff;">
      </div>
      <div class="form-group">
        <input type="number" class="form-control" placeholder="Target amount (₹)" id="goal-target" style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-light); margin-bottom: 20px; padding: 12px 16px; border-radius: 12px; width: 100%; color: #fff;">
      </div>
      
      <div class="icon-selector" id="goal-icon-selector">
        ${iconOptions.map((icon, i) => `
          <div class="icon-option ${i === 0 ? 'selected active-icon' : ''}" data-icon='${icon}' style="color: ${i === 0 ? '#ff6b8a' : 'var(--text-secondary)'}; background: rgba(255,255,255,0.05);">
            ${icon}
          </div>
        `).join('')}
      </div>
      
      <div class="color-selector" id="goal-color-selector">
        ${colorOptions.map((c, i) => `
          <div class="color-option ${i === 0 ? 'selected' : ''}" data-color="${c.hex}" style="${i === 0 ? `background: ${c.hex}; color: #fff;` : 'background: rgba(255,255,255,0.05); color: var(--text-secondary);' }">
            ${c.name}
          </div>
        `).join('')}
      </div>
      
      <button class="btn btn-emerald" style="width:100%; height: 50px; font-size: 16px;" id="btn-save-goal">Create Goal</button>
    </div>

    <div class="grid-2" style="margin-bottom:var(--space-xl);" id="goals-list">
      ${(userGoals || []).length > 0 ? userGoals.map((goal, i) => {
        const percent = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));
        const remaining = goal.target_amount - goal.current_amount;
        return `
          <div class="card goal-card animate-in animate-in-delay-${i + 1}">
            <div class="goal-header">
              <div class="goal-title">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: ${goal.color}33; color: ${goal.color}; display: flex; align-items: center; justify-content: center; margin-right: 8px;">
                  ${goal.icon}
                </div> 
                ${goal.name}
              </div>
              <span class="badge badge-${percent >= 70 ? 'emerald' : percent >= 40 ? 'banana' : 'purple'}">${percent}%</span>
            </div>
            <div class="progress-bar-track" style="margin-bottom:8px;">
              <div class="progress-bar-fill goal-fill" data-width="${percent}" style="width:0%; background: linear-gradient(90deg, ${goal.color}, ${goal.color}aa);"></div>
            </div>
            <div class="goal-progress-info">
              <span>₹${parseFloat(goal.current_amount).toLocaleString()} saved</span>
              <span>₹${Math.max(0, remaining).toLocaleString()} to go</span>
            </div>
            <div class="goal-amount" style="margin-top:8px;">
              <i class="ph ph-target"></i> Target: ₹${parseFloat(goal.target_amount).toLocaleString()}
            </div>
          </div>
        `;
    }).join('') : `
      <div class="empty-state" style="grid-column: 1 / -1; padding: 40px; text-align: center; background: var(--bg-glass); border-radius: 16px; border: 1px dashed var(--border-light); width: 100%;">
        No goals yet. Add your first savings goal! <i class="ph ph-target"></i>
      </div>
    `}
    </div>

    <!-- Habit Streaks -->
    <div class="header-actions">
      <div class="section-title" style="margin-bottom:0;"><i class="ph ph-fire"></i> Habit Streaks</div>
      <button class="btn btn-banana btn-sm" id="btn-add-habit" style="color:#000;">+ Add Habit</button>
    </div>
    
    <!-- Habit Creator Form -->
    <div class="habit-creator" id="habit-creator-form">
      <div id="habit-error" class="badge badge-coral" style="display:none; width:100%; margin-bottom:15px; padding:8px; justify-content:center;"></div>
      <div class="form-group">
        <input type="text" class="form-control" placeholder="Habit name (e.g., No unnecessary spending)" id="habit-name" style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-light); margin-bottom: 20px; padding: 12px 16px; border-radius: 12px; width: 100%; color: #fff;">
      </div>
      <div class="icon-selector" id="habit-icon-selector">
        ${['<i class="ph ph-fire"></i>', '<i class="ph ph-bowl-food"></i>', '<i class="ph ph-squares-four"></i>', '<i class="ph ph-bicycle"></i>', '<i class="ph ph-coffee"></i>', '<i class="ph ph-books"></i>'].map((icon, i) => `
          <div class="icon-option ${i === 0 ? 'selected' : ''}" data-icon='${icon}' style="background: rgba(255,255,255,0.05); color: var(--banana);">
            ${icon}
          </div>
        `).join('')}
      </div>
      <button class="btn btn-banana" style="width:100%; height: 50px; font-size: 16px; color:#000;" id="btn-save-habit">Start Tracking Habit</button>
    </div>

    <div style="display:flex; flex-direction:column; gap:var(--space-md); margin-bottom:var(--space-xl);" id="habits-list">
      ${(userHabits || []).length > 0 ? userHabits.map((habit, i) => `
        <div class="card streak-card animate-in animate-in-delay-${i + 1}">
          <div class="streak-icon" style="color: var(--banana); background: rgba(255,213,79,0.15); width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px;">${habit.icon}</div>
          <div class="streak-info">
            <h3>${habit.name}</h3>
            <p>${habit.description || 'Consistency is key!'} · Best: ${habit.best_streak} days</p>
          </div>
          <div class="streak-count">${habit.streak} <i class="ph ph-fire" style="font-size:14px;"></i></div>
        </div>
      `).join('') : `
        <div class="empty-state" style="padding: 40px; text-align: center; background: var(--bg-glass); border-radius: 16px; border: 1px dashed var(--border-light);">
          No habits tracked yet. Start building good habits! <i class="ph ph-fire"></i>
        </div>
      `}
    </div>

    <!-- Achievements -->
    <div class="section-title" style="margin-bottom:var(--space-md);">🏅 Achievements</div>
    <div class="achievements-grid">
      ${(userAchievements || []).length > 0 ? userAchievements.map((a, i) => `
        <div class="card achievement-item animate-in animate-in-delay-${(i % 4) + 1}">
          <div class="achievement-icon">${a.icon}</div>
          <div class="achievement-name">${a.name}</div>
          <div class="achievement-desc">${a.description}</div>
        </div>
      `).join('') : `
        <div class="empty-state" style="grid-column: 1 / -1; padding: 20px; color: var(--text-muted);">
          Unlock achievements by managing your finances! 🔒
        </div>
      `}
    </div>
    `;

    // ── Bind Events ──
    const btnAddGoal = document.getElementById('btn-add-goal');
    const goalForm = document.getElementById('goal-creator-form');
    btnAddGoal?.addEventListener('click', () => {
        goalForm.classList.toggle('open');
    });

    const btnAddHabit = document.getElementById('btn-add-habit');
    const habitForm = document.getElementById('habit-creator-form');
    btnAddHabit?.addEventListener('click', () => {
        habitForm.classList.toggle('open');
    });

    // Selection indicators
    let selectedGoalIcon = iconOptions[0];
    let selectedGoalColor = colorOptions[0].hex;
    let selectedHabitIcon = '<i class="ph ph-fire"></i>';

    document.querySelectorAll('#goal-icon-selector .icon-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            const target = e.currentTarget;
            document.querySelectorAll('#goal-icon-selector .icon-option').forEach(o => {
                o.classList.remove('selected', 'active-icon');
                o.style.color = 'var(--text-secondary)';
            });
            target.classList.add('selected', 'active-icon');
            target.style.color = '#ff6b8a';
            selectedGoalIcon = target.dataset.icon;
        });
    });

    document.querySelectorAll('#habit-icon-selector .icon-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            document.querySelectorAll('#habit-icon-selector .icon-option').forEach(o => o.classList.remove('selected'));
            e.currentTarget.classList.add('selected');
            selectedHabitIcon = e.currentTarget.dataset.icon;
        });
    });

    document.querySelectorAll('#goal-color-selector .color-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            const target = e.currentTarget;
            document.querySelectorAll('#goal-color-selector .color-option').forEach(o => {
                o.classList.remove('selected');
                o.style.background = 'rgba(255,255,255,0.05)';
                o.style.color = 'var(--text-secondary)';
            });
            target.classList.add('selected');
            target.style.background = target.dataset.color;
            target.style.color = '#fff';
            selectedGoalColor = target.dataset.color;
        });
    });

    // Save Logic
    document.getElementById('btn-save-goal')?.addEventListener('click', async () => {
        const name = document.getElementById('goal-name').value;
        const target = document.getElementById('goal-target').value;
        const submitBtn = document.getElementById('btn-save-goal');
        const errorDiv = document.getElementById('goal-error');

        if (!name || !target) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving...';
        
        try {
            const { error } = await supabase.from('goals').insert({
                user_id: user.id,
                name: name,
                target_amount: parseFloat(target),
                icon: selectedGoalIcon,
                color: selectedGoalColor
            });
            if (error) throw error;
            renderGoals(container); // Refresh
        } catch (err) {
            errorDiv.textContent = err.message;
            errorDiv.style.display = 'flex';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Goal';
        }
    });

    document.getElementById('btn-save-habit')?.addEventListener('click', async () => {
        const name = document.getElementById('habit-name').value;
        const submitBtn = document.getElementById('btn-save-habit');
        const errorDiv = document.getElementById('habit-error');

        if (!name) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Starting...';

        try {
            const { error } = await supabase.from('habits').insert({
                user_id: user.id,
                name: name,
                icon: selectedHabitIcon
            });
            if (error) throw error;
            renderGoals(container); // Refresh
        } catch (err) {
            errorDiv.textContent = err.message;
            errorDiv.style.display = 'flex';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Start Tracking Habit';
        }
    });

    // Animate progress bars
    setTimeout(() => {
        const xpFill = document.getElementById('xp-fill');
        if (xpFill) xpFill.style.width = xpPercent + '%';

        document.querySelectorAll('.goal-fill').forEach(fill => {
            fill.style.width = fill.dataset.width + '%';
        });
    }, 300);
}
