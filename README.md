# 🐒🍃 MonkeyMint

**MonkeyMint** is a premium, AI-powered financial tracking and goal-setting platform designed specifically for young adults and students. It turns the often-boring task of money management into a proactive, intelligent, and gamified experience.

![MonkeyMint Logo](/public/logo.png)

## ✨ Unique Features

### 🛡️ Monkey Shield — Proactive Protection
Our real-time transaction analyzer that acts as your financial guard. It automatically detects high-spending patterns (like expenses exceeding 80% of your income) and alerts you before your "defenses" are breached.

### 🔮 Monkey See, Monkey Do — AI Simulators
Ever wondered how stopping your daily coffee habit would affect your future? Use our "What If" simulator in the **AI Assistant** to see instant impacts on your **Financial Forecast**.
- ☕ **Stop Coffee**: See how much you'll save.
- 🚀 **Side Hustle**: Visualize your wealth growth with extra income.

### 📈 Smart Forecasting
Interactive charts that predict your balance for the next 6 months. Toggle between your current path and simulated scenarios to make better financial decisions today.

### 🤖 Penny the Monkey (AI Assistant)
Your financial sidekick! Chat with Penny to get personalized advice based on your real data synced from **Supabase**. Penny knows your savings rate, your levels, and your spending habits.

### 🏆 Gamified Goals & Habits
Earn XP and level up as you save! Track streaks for habits like "No unnecessary spending" and work toward major life goals with visual progress tracking.

---

## 🛠️ Tech Stack

- **Frontend**: Vite + Vanilla JS (Modern, fast, and lightweight)
- **Styling**: Vanilla CSS with custom design system tokens (Glassmorphism + Dark/Light modes)
- **Backend**: [Supabase](https://supabase.com/) (Authentication & Real-time Database)
- **Icons**: [Phosphor Icons](https://phosphoricons.com/)
- **PDF Generation**: `html2pdf.js` for Weekly AI Reports.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- A Supabase project

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/harini-azhagesan/MonkeyMint.git
   cd MonkeyMint
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## 📊 Database Schema
You can find the SQL schema for the required `profiles`, `transactions`, `goals`, and `habits` tables in `/supabase/schema.sql`.

---

Developed with ❤️ for the next generation of smart savers.
