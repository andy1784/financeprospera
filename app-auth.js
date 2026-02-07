class AuthApp {
    constructor() {
        this.currentTab = 'login';
        this.init();
    }

    init() {
        // Check initial session
        this.checkSession();

        // Listen for auth state changes
        if (window.supabaseClient) {
            window.supabaseClient.auth.onAuthStateChange((event, session) => {
                if (event === 'SIGNED_IN') {
                    this.handleLoginSuccess(session.user);
                } else if (event === 'SIGNED_OUT') {
                    this.handleLogout();
                }
            });
        }

        // Form Submission
        document.getElementById('auth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Add logout button to header if not exists (will handle in UI update)
        this.addLogoutButton();
    }

    async checkSession() {
        if (!window.supabaseClient) return;

        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (session) {
            this.handleLoginSuccess(session.user);
        } else {
            this.handleLogout(); // Ensure modal is shown
        }
    }

    switchTab(tab) {
        this.currentTab = tab;
        document.getElementById('tab-login').classList.toggle('active', tab === 'login');
        document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
        document.getElementById('auth-submit').textContent = tab === 'login' ? 'Login' : 'Sign Up';
        document.getElementById('auth-error').textContent = '';
    }

    async handleSubmit() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('auth-error');

        if (!email || !password) {
            errorDiv.textContent = 'Please fill in all fields';
            return;
        }

        if (!window.supabaseClient) {
            errorDiv.textContent = 'Supabase client not initialized. Check config.';
            return;
        }

        errorDiv.textContent = 'Processing...';

        try {
            let result;
            if (this.currentTab === 'signup') {
                result = await window.supabaseClient.auth.signUp({
                    email,
                    password
                });
            } else {
                result = await window.supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });
            }

            if (result.error) throw result.error;

            if (this.currentTab === 'signup' && !result.data.session) {
                errorDiv.textContent = 'Check your email for the confirmation link!';
            }
            // If session exists, onAuthStateChange will handle success
        } catch (error) {
            errorDiv.textContent = error.message;
        }
    }

    handleLoginSuccess(user) {
        console.log('User signed in:', user.email);
        document.getElementById('auth-modal').style.display = 'none';

        // Re-initialize main app to fetch data
        // Assuming FinanceDashboard is global or we can trigger it
        if (window.financeApp) {
            console.log('Reloading finance data...');
            window.financeApp.loadData();
        }
    }

    handleLogout() {
        document.getElementById('auth-modal').style.display = 'flex';
        // Clear data from UI if needed?
    }

    addLogoutButton() {
        const nav = document.querySelector('nav');
        if (!document.getElementById('logout-btn')) {
            const btn = document.createElement('button');
            btn.id = 'logout-btn';
            btn.className = 'nav-btn';
            btn.textContent = 'Logout';
            btn.onclick = () => this.logout();
            btn.style.backgroundColor = '#e74c3c';
            btn.style.color = '#fff';
            nav.appendChild(btn);
        }
    }

    async logout() {
        if (window.supabaseClient) {
            await window.supabaseClient.auth.signOut();
        }
    }
}

const authApp = new AuthApp();
