// ── Mock Data for MonkeyMint ──

export const userProfile = {
  name: 'Alex Chen',
  level: 7,
  xp: 2850,
  xpToNext: 3500,
  title: 'Smart Saver',
  joined: '2025-09-15',
};

export const financialSummary = {
  totalBalance: 4825.50,
  income: 3200.00,
  expenses: 1874.50,
  healthScore: 78,
  savingsRate: 41.4,
  balanceChange: 12.3,
  incomeChange: 5.1,
  expenseChange: -8.2,
};

export const transactions = [
  { id: 1, type: 'expense', amount: 12.50, category: 'food', description: 'Lunch at Chipotle', date: '2026-03-11', icon: '<i class="ph ph-hamburger"></i>' },
  { id: 2, type: 'expense', amount: 45.00, category: 'shopping', description: 'Amazon purchase', date: '2026-03-10', icon: '🛍️' },
  { id: 3, type: 'income', amount: 1600.00, category: 'salary', description: 'Part-time paycheck', date: '2026-03-09', icon: '<i class="ph ph-wallet"></i>' },
  { id: 4, type: 'expense', amount: 9.99, category: 'entertainment', description: 'Netflix subscription', date: '2026-03-09', icon: '🎬' },
  { id: 5, type: 'expense', amount: 35.00, category: 'transport', description: 'Uber rides', date: '2026-03-08', icon: '<i class="ph ph-car"></i>' },
  { id: 6, type: 'expense', amount: 120.00, category: 'bills', description: 'Phone bill', date: '2026-03-07', icon: '<i class="ph ph-device-mobile"></i>' },
  { id: 7, type: 'expense', amount: 28.50, category: 'food', description: 'Grocery run', date: '2026-03-07', icon: '<i class="ph ph-hamburger"></i>' },
  { id: 8, type: 'income', amount: 500.00, category: 'freelance', description: 'Design project', date: '2026-03-06', icon: '<i class="ph ph-wallet"></i>' },
  { id: 9, type: 'expense', amount: 65.00, category: 'shopping', description: 'New sneakers', date: '2026-03-05', icon: '🛍️' },
  { id: 10, type: 'expense', amount: 22.00, category: 'food', description: 'Dinner with friends', date: '2026-03-04', icon: '<i class="ph ph-hamburger"></i>' },
];

export const categories = [
  { id: 'food', name: 'Food & Drinks', icon: '<i class="ph ph-hamburger"></i>', color: '#ff6b8a' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#9b6dff' },
  { id: 'transport', name: 'Transport', icon: '<i class="ph ph-car"></i>', color: '#4fc3f7' },
  { id: 'bills', name: 'Bills', icon: '<i class="ph ph-device-mobile"></i>', color: '#ffd54f' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#ff9800' },
  { id: 'health', name: 'Health', icon: '💊', color: '#00d68f' },
  { id: 'education', name: 'Education', icon: '📚', color: '#42a5f5' },
  { id: 'travel', name: 'Travel', icon: '✈️', color: '#ab47bc' },
  { id: 'salary', name: 'Salary', icon: '<i class="ph ph-wallet"></i>', color: '#00d68f' },
  { id: 'freelance', name: 'Freelance', icon: '<i class="ph ph-laptop"></i>', color: '#26c6da' },
  { id: 'gifts', name: 'Gifts', icon: '🎁', color: '#ec407a' },
  { id: 'other', name: 'Other', icon: '📦', color: '#78909c' },
];

export const spendingByCategory = [
  { category: 'Food & Drinks', amount: 342, color: '#ff6b8a', icon: '<i class="ph ph-hamburger"></i>' },
  { category: 'Shopping', amount: 289, color: '#9b6dff', icon: '🛍️' },
  { category: 'Bills', amount: 485, color: '#ffd54f', icon: '<i class="ph ph-device-mobile"></i>' },
  { category: 'Transport', amount: 178, color: '#4fc3f7', icon: '<i class="ph ph-car"></i>' },
  { category: 'Entertainment', amount: 156, color: '#ff9800', icon: '🎬' },
  { category: 'Health', amount: 89, color: '#00d68f', icon: '<i class="ph ph-pill"></i>' },
  { category: 'Education', amount: 120, color: '#42a5f5', icon: '<i class="ph ph-books"></i>' },
];

export const weeklySpending = [
  { day: 'Mon', amount: 45 },
  { day: 'Tue', amount: 32 },
  { day: 'Wed', amount: 67 },
  { day: 'Thu', amount: 28 },
  { day: 'Fri', amount: 89 },
  { day: 'Sat', amount: 124 },
  { day: 'Sun', amount: 56 },
];

export const monthlyTrend = [
  { month: 'Oct', income: 2800, expenses: 2100, balance: 3200 },
  { month: 'Nov', income: 3100, expenses: 2350, balance: 3950 },
  { month: 'Dec', income: 3400, expenses: 2800, balance: 4550 },
  { month: 'Jan', income: 3000, expenses: 2200, balance: 5350 },
  { month: 'Feb', income: 3200, expenses: 1950, balance: 6600 },
  { month: 'Mar', income: 3200, expenses: 1874, balance: 4825 },
];

export const goals = [
  { id: 1, name: 'Emergency Fund', icon: '<i class="ph ph-shield-check"></i>', target: 5000, current: 3250, color: '#00d68f', deadline: '2026-06-01' },
  { id: 2, name: 'New Laptop', icon: '<i class="ph ph-laptop"></i>', target: 1500, current: 890, color: '#9b6dff', deadline: '2026-08-15' },
  { id: 3, name: 'Summer Trip', icon: '<i class="ph ph-airplane"></i>', target: 2000, current: 650, color: '#4fc3f7', deadline: '2026-07-01' },
  { id: 4, name: 'Investment Fund', icon: '<i class="ph ph-chart-pie-slice"></i>', target: 3000, current: 1200, color: '#ffd54f', deadline: '2026-12-31' },
];

export const habits = [
  { id: 1, name: 'No unnecessary spending', icon: '<i class="ph ph-fire"></i>', streak: 3, best: 12, description: 'Days without impulse purchases' },
  { id: 2, name: 'Pack lunch from home', icon: '<i class="ph ph-bowl-food"></i>', streak: 7, best: 14, description: 'Days of homemade meals' },
  { id: 3, name: 'Daily budget review', icon: '<i class="ph ph-squares-four"></i>', streak: 5, best: 21, description: 'Days of checking your budget' },
];

export const achievements = [
  { id: 1, name: 'First Steps', icon: '<i class="ph ph-egg"></i>', desc: 'Add your first transaction', unlocked: true },
  { id: 2, name: 'Penny Pincher', icon: '<i class="ph ph-coin"></i>', desc: 'Save ₹100 in a week', unlocked: true },
  { id: 3, name: 'Budget Boss', icon: '<i class="ph ph-crown"></i>', desc: 'Stay under budget for a month', unlocked: true },
  { id: 4, name: 'Streak Master', icon: '<i class="ph ph-fire"></i>', desc: '7-day saving streak', unlocked: true },
  { id: 5, name: 'Goal Getter', icon: '<i class="ph ph-target"></i>', desc: 'Complete your first goal', unlocked: false },
  { id: 6, name: 'Jungle King', icon: '<i class="ph ph-tree"></i>', desc: 'Reach Level 10', unlocked: false },
  { id: 7, name: 'Diamond Hands', icon: '<i class="ph ph-diamond"></i>', desc: 'Save ₹5000 total', unlocked: false },
  { id: 8, name: 'Monkey Mint', icon: '<i class="ph ph-sparkle"></i>', desc: 'Reach Level 20', unlocked: false },
];

export const forecastData = {
  months: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  currentPath: [4825, 5150, 5490, 5800, 6050, 6250],
  reducedSpending: [4825, 5500, 6200, 7000, 7900, 8900],
};

export const forecastInsights = [
  { title: 'Current trajectory', icon: '<i class="ph ph-squares-four"></i>', text: 'At your current rate, you\'ll have ₹6,250 by August. That\'s a 29% growth from today.', color: 'purple' },
  { title: 'Savings opportunity', icon: '<i class="ph ph-lightbulb"></i>', text: 'Reducing dining out by 30% could save you ₹102/month — that\'s ₹612 extra by August!', color: 'emerald' },
  { title: 'Goal alignment', icon: '<i class="ph ph-target"></i>', text: 'Your Emergency Fund goal needs ₹1,750 more. At current pace, you\'ll hit it by May.', color: 'banana' },
];

export const chatMessages = [
  { role: 'assistant', content: 'Hey there! <i class="ph ph-sparkle"></i> I\'m Penny, your financial sidekick! I\'ve been looking at your spending and I have some great tips. What would you like to know?' },
];

export const aiResponses = {
  'How am I doing?': 'You\'re doing great! <i class="ph ph-confetti"></i> Your savings rate is 41.4% this month - that\'s way above average for your age group. You\'ve also cut spending by 8.2% compared to last month. Keep it up, monkey mint! <i class="ph ph-sparkle"></i><i class="ph ph-wallet"></i>',
  'Where can I save?': 'Looking at your data, here are 3 quick wins:\n\n1. <i class="ph ph-hamburger"></i> **Food & Drinks** (₹342/mo) — Try meal prepping 2 days/week to save ~₹80/mo\n2. 🛍️ **Shopping** (₹289/mo) — Use the 48-hour rule before buying non-essentials\n3. <i class="ph ph-car"></i> **Transport** (₹178/mo) — Public transit 2x/week could save ~₹45/mo\n\nTotal potential savings: **₹125/month!** <i class="ph ph-confetti"></i>',
  'Spending analysis': 'Here\'s your spending breakdown:\n\n<i class="ph ph-device-mobile"></i> **Bills** (26%) — Your biggest expense, but mostly fixed costs\n<i class="ph ph-hamburger"></i> **Food** (18%) — Slightly above average, room to optimize\n🛍️ **Shopping** (15%) — Down 12% from last month! <i class="ph ph-confetti"></i>\n<i class="ph ph-car"></i> **Transport** (9%) — Pretty reasonable\n🎬 **Entertainment** (8%) — Well controlled!\n\nOverall spending health: **Good** ✅',
  'Tips for students': 'Here are my top student money tips! <i class="ph ph-graduation-cap"></i>\n\n1. 📚 Use student discounts everywhere (UNiDAYS, Student Beans)\n2. 🍱 Meal prep on Sundays — saves avg. ₹200/mo\n3. <i class="ph ph-device-mobile"></i> Split streaming services with friends\n4. 🚲 Walk or bike for trips under 2 miles\n5. <i class="ph ph-wallet"></i> Automate your savings — even ₹25/week adds up to ₹1,300/year!\n\nSmall changes = big results! <i class="ph ph-sparkle"></i>✨',
};

export const weeklyReport = {
  dateRange: 'Mar 3 - Mar 9, 2026',
  income: 2100.00,
  expenses: 1245.50,
  savings: 854.50,
  topCategory: { name: 'Food & Drinks', amount: 342, icon: '<i class="ph ph-hamburger"></i>' },
  savingsRate: 40.7,
  transactions: 23,
  avgDaily: 177.93,
  comparedToLastWeek: {
    income: 8.2,
    expenses: -12.5,
    savings: 34.1,
  },
  suggestions: [
    { icon: '<i class="ph ph-hamburger"></i>', title: 'Reduce dining out', text: 'You spent ₹185 eating out this week. Try cooking at home 2 more times to save ~₹50/week.', color: 'coral' },
    { icon: '<i class="ph ph-wallet"></i>', title: 'Boost your emergency fund', text: 'You\'re 65% to your goal! Add ₹50 extra this week to stay on track for June.', color: 'emerald' },
    { icon: '<i class="ph ph-squares-four"></i>', title: 'Review subscriptions', text: 'You have 4 active subscriptions totaling ₹45/mo. Check if you\'re using all of them.', color: 'purple' },
    { icon: '<i class="ph ph-trophy"></i>', title: 'Great job on transport!', text: 'Transport spending is down 22% vs. last week. Keep using public transit!', color: 'banana' },
  ],
};

export const motivationalMessages = [
  `<i class="ph ph-star"></i> You've saved 41% of your income this month — that's amazing!`,
  `<i class="ph ph-sparkle"></i> Penny says: Small savings today = big dreams tomorrow!`,
  `<i class="ph ph-fire"></i> 3-day streak without unnecessary spending! Keep it up!`,
  "💪 You're on track to hit your emergency fund goal by May!",
  `<i class="ph ph-target"></i> Pro tip: Students who track spending save 23% more!`,
  "🍌 Banana fact: You've avoided ₹230 in impulse purchases this month!",
];
