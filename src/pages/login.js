// ── Login Page ──
import { supabase } from '../lib/supabaseClient.js';

export function renderLogin(container, onLogin) {
    let isSignUp = false;

    function updateFormHTML() {
        container.innerHTML = `
        <div class="login-wrapper">
          <div class="login-card">
            <!-- Logo -->
            <div class="login-logo">
              <span class="login-logo-icon"><img src="/logo.png" alt="MonkeyMint Logo" style="width:48px; height:48px; border-radius:12px;"></span>
              <h1 class="login-title">Monkey<span class="highlight">Mint</span></h1>
              <p class="login-subtitle">Your AI-powered financial sidekick</p>
            </div>

            <!-- Form -->
            <form id="login-form" class="login-form">
              ${isSignUp ? `
              <div class="input-group">
                <label for="login-name">Full Name</label>
                <input type="text" class="input-field" id="login-name" placeholder="John Doe" required>
              </div>
              ` : ''}
              <div class="input-group">
                <label for="login-email">Email</label>
                <input type="email" class="input-field" id="login-email" placeholder="you@example.com" required>
              </div>

              <div class="input-group">
                <label for="login-password">Password</label>
                <div class="password-wrapper">
                  <input type="password" class="input-field" id="login-password" placeholder="Enter your password" required minlength="6">
                  <button type="button" class="password-toggle" id="pw-toggle" aria-label="Toggle password visibility">👁️</button>
                </div>
              </div>

              <div id="auth-error" class="badge badge-coral" style="display:none; width:100%; margin-bottom:15px; padding:8px; justify-content:center;"></div>

              <button type="submit" class="btn btn-primary login-btn" id="login-submit">
                <i class="ph ph-rocket"></i> ${isSignUp ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <!-- Divider -->
            <div class="login-divider">
              <span>or</span>
            </div>

            <!-- Google button -->
            <button class="google-btn" id="google-login">
              <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              Continue with Google
            </button>

            <!-- Sign up toggler -->
            <p class="login-footer">
              ${isSignUp ? 'Already have an account?' : 'Don\'t have an account?'} 
              <a href="#" class="signup-link" id="auth-toggle-link">${isSignUp ? 'Sign In' : 'Sign up free'}</a>
            </p>
          </div>

          <div class="login-bg-decor">
            <div class="floating-emoji e1"><i class="ph ph-sparkle"></i></div>
            <div class="floating-emoji e2"></div>
            <div class="floating-emoji e3"><i class="ph ph-wallet"></i></div>
            <div class="floating-emoji e4"><i class="ph ph-squares-four"></i></div>
            <div class="floating-emoji e5">🌴</div>
          </div>
        </div>
        `;
        attachEvents();
    }

    function attachEvents() {
        const pwToggle = document.getElementById('pw-toggle');
        const pwField = document.getElementById('login-password');
        pwToggle?.addEventListener('click', () => {
            const isPassword = pwField.type === 'password';
            pwField.type = isPassword ? 'text' : 'password';
            pwToggle.innerHTML = isPassword ? '<i class="ph ph-eye-closed"></i>' : '<i class="ph ph-eye"></i>';
        });

        document.getElementById('auth-toggle-link').addEventListener('click', (e) => {
            e.preventDefault();
            isSignUp = !isSignUp;
            updateFormHTML();
        });

        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const errorDiv = document.getElementById('auth-error');
            const btn = document.getElementById('login-submit');

            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-circle-notch ph-spin"></i> Processing...';
            errorDiv.style.display = 'none';

            try {
                if (isSignUp) {
                    const fullName = document.getElementById('login-name').value;
                    const { error } = await supabase.auth.signUp({
                        email,
                        password,
                        options: { data: { full_name: fullName } }
                    });
                    if (error) throw error;
                    alert('Signup successful! Please check your email for verification.');
                    isSignUp = false;
                    updateFormHTML();
                } else {
                    const { error } = await supabase.auth.signInWithPassword({ email, password });
                    if (error) throw error;
                    // Auth state change in main.js will handle the transition
                }
            } catch (err) {
                errorDiv.textContent = err.message;
                errorDiv.style.display = 'flex';
                btn.disabled = false;
                btn.innerHTML = `<i class="ph ph-rocket"></i> ${isSignUp ? 'Create Account' : 'Sign In'}`;
            }
        });

        document.getElementById('google-login').addEventListener('click', async () => {
          await supabase.auth.signInWithOAuth({ 
            provider: 'google',
            options: {
              redirectTo: window.location.origin
            }
          });
        });
    }

    updateFormHTML();
}
