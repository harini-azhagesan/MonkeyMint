// ── MonkeyMint — Main Application ──
import './style.css';
import { supabase } from './lib/supabaseClient.js';
import { renderDashboard, destroyDashboard } from './pages/dashboard.js';
import { renderAddTransaction, destroyAddTransaction } from './pages/addTransaction.js';
import { renderSpendingInsights, destroySpendingInsights } from './pages/spendingInsights.js';
import { renderGoals } from './pages/goals.js';
import { renderForecast, destroyForecast } from './pages/forecast.js';
import { renderAssistant } from './pages/assistant.js';
import { renderWeeklyReport } from './pages/weeklyReport.js';
import { renderLogin } from './pages/login.js';
import { motivationalMessages } from './data/mockData.js';

// Page registry
const pages = {
  'dashboard': { render: renderDashboard, destroy: destroyDashboard },
  'add-transaction': { render: renderAddTransaction, destroy: destroyAddTransaction },
  'spending-insights': { render: renderSpendingInsights, destroy: destroySpendingInsights },
  'goals': { render: renderGoals, destroy: null },
  'forecast': { render: renderForecast, destroy: destroyForecast },
  'assistant': { render: renderAssistant, destroy: null },
  'weekly-report': { render: renderWeeklyReport, destroy: null },
};

let currentPage = null;
let initialized = false;

async function navigateTo(pageName) {
  const container = document.getElementById('page-container');

  // Destroy current page's charts etc.
  if (currentPage && pages[currentPage]?.destroy) {
    pages[currentPage].destroy();
  }

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageName);
  });

  // Fade transition
  container.style.opacity = '0';
  container.style.transform = 'translateY(10px)';

  setTimeout(async () => {
    if (pages[pageName]) {
      // Support both async and sync render functions
      await pages[pageName].render(container);
      currentPage = pageName;
    }

    container.style.opacity = '1';
    container.style.transform = 'translateY(0)';
  }, 200);

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('visible');
}

// ── Profile Sync ──
async function syncProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profile) {
    const nameEl = document.getElementById('user-display-name');
    const levelEl = document.getElementById('user-display-level');
    
    if (nameEl) nameEl.textContent = profile.full_name || user.email.split('@')[0];
    if (levelEl) levelEl.innerHTML = `Level ${profile.level || 1} ${profile.title || 'Saver'} <i class="ph ph-star"></i>`;
  }
}


// ── Mobile Menu ──
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (toggle) {
    toggle.replaceWith(toggle.cloneNode(true)); // Clear existing listeners
    const newToggle = document.getElementById('menu-toggle');

    newToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('visible');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
    });
  }
}

// ── Hash Router ──
function initRouter() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.replaceWith(link.cloneNode(true)); // Clear listeners
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      window.location.hash = page;
    });
  });

  window.addEventListener('hashchange', () => {
    const page = window.location.hash.slice(1) || 'dashboard';
    navigateTo(page);
  });
}

// ── Theme Management ──
function initTheme() {
  const savedTheme = localStorage.getItem('money-monkey-theme') || 'dark';
  document.body.classList.toggle('light-mode', savedTheme === 'light');
  syncThemeToggle();
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-mode');
  localStorage.setItem('money-monkey-theme', isLight ? 'light' : 'dark');
  syncThemeToggle();
}

function syncThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isLight = document.body.classList.contains('light-mode');
  btn.innerHTML = isLight ? '<i class="ph ph-moon"></i>' : '<i class="ph ph-sun"></i>';
  btn.title = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
}

async function showApp(container) {
  document.body.classList.remove('logged-out');
  document.getElementById('sidebar').style.display = '';
  document.getElementById('mobile-header').style.display = '';
  document.getElementById('main-content').style.marginLeft = '';
  container.innerHTML = '';
  
  if (!initialized) {
    initRouter();
    initMobileMenu();
    initTheme(); // Initialize theme
    syncProfile(); // Fetch real user profile for sidebar
    
    // Theme toggle listener
    document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
    
    initialized = true;
  }
  
  const initialPage = window.location.hash.slice(1) || 'dashboard';
  await navigateTo(initialPage);
}

function showLogin(container) {
  document.body.classList.add('logged-out');
  document.getElementById('sidebar').style.display = 'none';
  document.getElementById('mobile-header').style.display = 'none';
  document.getElementById('main-content').style.marginLeft = '0';
  initialized = false;
  renderLogin(container);
}

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('page-container');

  supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
      showApp(container);
    } else {
      showLogin(container);
    }
  });

  // Handle Logout button
  window.handleLogout = async () => {
    await supabase.auth.signOut();
  };
});
