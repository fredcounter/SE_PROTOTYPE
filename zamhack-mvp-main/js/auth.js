// Authentication system for ZamHack MVP
class AuthManager {
    constructor() {
        this.currentUser = this.getStoredUser();
        this.init();
    }

    // Initialize authentication system
    init() {
        this.setupEventListeners();
        this.checkAuthState();
    }

    // Mock user database
    getUsersData() {
        return {
            'student@test.com': {
                id: 1,
                email: 'student@test.com',
                password: 'password123',
                role: 'student',
                name: 'James Rodriguez',
                avatar: 'https://ui-avatars.com/api/?name=James+Rodriguez&background=43B0AF&color=fff',
                profile: {
                    university: 'Western Mindanao State University',
                    year: '4th Year',
                    course: 'Computer Science',
                    skills: ['JavaScript', 'Python', 'React', 'Node.js'],
                    completedChallenges: 12,
                    points: 2450,
                    rank: 'Advanced'
                }
            },
            'company@test.com': {
                id: 2,
                email: 'company@test.com',
                password: 'password123',
                role: 'company',
                name: 'Maria Santos',
                avatar: 'https://ui-avatars.com/api/?name=Maria+Santos&background=67FFF2&color=2A3056',
                profile: {
                    company: 'TechConnect Zamboanga',
                    position: 'HR Manager',
                    industry: 'Software Development',
                    employees: 85,
                    activeChallenges: 5,
                    candidatesHired: 18
                }
            },
            'admin@test.com': {
                id: 3,
                email: 'admin@test.com',
                password: 'password123',
                role: 'admin',
                name: 'Admin User',
                avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=2A3056&color=67FFF2',
                profile: {
                    role: 'Platform Administrator',
                    permissions: ['all'],
                    lastLogin: new Date().toISOString()
                }
            }
        };
    }

    // Get the correct base path based on current location
    getBasePath() {
        const currentPath = window.location.pathname;
        const currentDir = currentPath.substring(0, currentPath.lastIndexOf('/'));
        
        // If we're in the root directory
        if (currentPath.endsWith('index.html') || currentPath === '/' || currentPath === '') {
            return '';
        }
        
        // If we're in pages/auth/
        if (currentPath.includes('/pages/auth/')) {
            return '../..';
        }
        
        // If we're in pages/student/, pages/company/, or pages/admin/
        if (currentPath.includes('/pages/')) {
            return '..';
        }
        
        // Default fallback
        return '';
    }

    // Setup event listeners
    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Registration form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Logout button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-logout]')) {
                this.logout();
            }
        });

        // Demo login buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-demo-login]')) {
                const role = e.target.getAttribute('data-demo-login');
                this.demoLogin(role);
            }
        });
    }

    // Handle login form submission
    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        // Show loading state
        this.showLoading('loginBtn', 'Signing in...');

        // Simulate API delay
        await this.delay(1000);

        const result = this.authenticate(email, password);

        if (result.success) {
            this.setCurrentUser(result.user);
            this.showAlert('Welcome back!', 'success');
            this.redirectToDashboard(result.user.role);
        } else {
            this.showAlert(result.message, 'error');
        }

        this.hideLoading('loginBtn', 'Sign In');
    }

    // Handle registration form submission
    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            role: formData.get('role'),
            confirmPassword: formData.get('confirmPassword')
        };

        // Show loading state
        this.showLoading('registerBtn', 'Creating account...');

        // Simulate API delay
        await this.delay(1500);

        const result = this.register(userData);

        if (result.success) {
            this.showAlert('Account created successfully! Please log in.', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            this.showAlert(result.message, 'error');
        }

        this.hideLoading('registerBtn', 'Create Account');
    }

    // Authenticate user
    authenticate(email, password) {
        const users = this.getUsersData();
        const user = users[email];

        if (!user) {
            return { success: false, message: 'Invalid email or password' };
        }

        if (user.password !== password) {
            return { success: false, message: 'Invalid email or password' };
        }

        return { success: true, user: user };
    }

    // Register new user
    register(userData) {
        // Basic validation
        if (userData.password !== userData.confirmPassword) {
            return { success: false, message: 'Passwords do not match' };
        }

        if (userData.password.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters' };
        }

        const users = this.getUsersData();
        if (users[userData.email]) {
            return { success: false, message: 'Email already exists' };
        }

        // In a real app, this would save to database
        return { success: true, message: 'Registration successful' };
    }

    // Demo login for testing
    demoLogin(role) {
        const users = this.getUsersData();
        let user = null;

        switch (role) {
            case 'student':
                user = users['student@test.com'];
                break;
            case 'company':
                user = users['company@test.com'];
                break;
            case 'admin':
                user = users['admin@test.com'];
                break;
        }

        if (user) {
            this.setCurrentUser(user);
            this.showAlert(`Logged in as ${role}`, 'success');
            this.redirectToDashboard(user.role);
        }
    }

    // Set current user and store in localStorage
    setCurrentUser(user) {
        this.currentUser = user;
        localStorage.setItem('zamhack_user', JSON.stringify(user));
        this.updateUI();
    }

    // Get stored user from localStorage
    getStoredUser() {
        const stored = localStorage.getItem('zamhack_user');
        return stored ? JSON.parse(stored) : null;
    }

    // Check authentication state on page load
    checkAuthState() {
        const currentPath = window.location.pathname;
        const publicPages = ['index.html', 'login.html', 'register.html'];
        const isPublicPage = publicPages.some(page => currentPath.endsWith(page)) || 
                            currentPath === '/' || currentPath === '';
        
        // If user is on a public page, no auth check needed
        if (isPublicPage) {
            if (this.currentUser) {
                this.updateUI();
            }
            return;
        }

        // If user is not authenticated and on a protected page, redirect to login
        if (!this.currentUser) {
            this.redirectToLogin();
            return;
        }

        // Check role-based access
        if (!this.hasPageAccess(currentPath, this.currentUser.role)) {
            this.redirectToDashboard(this.currentUser.role);
            return;
        }

        this.updateUI();
    }

    // Check if user has access to current page
    hasPageAccess(currentPath, userRole) {
        const rolePages = {
            student: ['student'],
            company: ['company'],
            admin: ['admin']
        };

        const allowedRoles = rolePages[userRole];
        return allowedRoles && allowedRoles.some(role => currentPath.includes(`/${role}/`));
    }

    // Redirect to appropriate dashboard - FIXED VERSION
    redirectToDashboard(role) {
        const basePath = this.getBasePath();
        const dashboards = {
            student: `${basePath}/pages/student/dashboard.html`,
            company: `${basePath}/pages/company/dashboard.html`,
            admin: `${basePath}/pages/admin/dashboard.html`
        };

        const dashboard = dashboards[role];
        if (dashboard) {
            // Clean up the path to avoid double slashes
            const cleanPath = dashboard.replace(/\/+/g, '/').replace(/^\//, '');
            window.location.href = cleanPath;
        }
    }

    // Redirect to login page - FIXED VERSION
    redirectToLogin() {
        const basePath = this.getBasePath();
        const loginPath = `${basePath}/pages/auth/login.html`.replace(/\/+/g, '/').replace(/^\//, '');
        window.location.href = loginPath;
    }

// Get correct navigation path based on current location
    getNavigationPath(targetPath) {
        const currentPath = window.location.pathname;
        
        // If we're in pages/student/ or pages/company/ or pages/admin/
        if (currentPath.includes('/pages/student/') || 
            currentPath.includes('/pages/company/') || 
            currentPath.includes('/pages/admin/')) {
            return `../../${targetPath}`;
        }
        
        // If we're in pages/auth/
        if (currentPath.includes('/pages/auth/')) {
            return `../../${targetPath}`;
        }
        
        // If we're in pages/ directory
        if (currentPath.includes('/pages/')) {
            return `../${targetPath}`;
        }
        
        // If we're in root directory
        return targetPath;
    }

    // Redirect to appropriate dashboard
    redirectToDashboard(role) {
        const dashboards = {
            student: 'pages/student/dashboard.html',
            company: 'pages/company/dashboard.html',
            admin: 'pages/admin/dashboard.html'
        };

        const targetPath = dashboards[role];
        if (targetPath) {
            const fullPath = this.getNavigationPath(targetPath);
            window.location.href = fullPath;
        }
    }

    // Redirect to login page
    redirectToLogin() {
        const loginPath = this.getNavigationPath('pages/auth/login.html');
        window.location.href = loginPath;
    }

    // Logout user
    logout() {
        this.currentUser = null;
        localStorage.removeItem('zamhack_user');
        this.showAlert('Logged out successfully', 'success');
        setTimeout(() => {
            const indexPath = this.getNavigationPath('index.html');
            window.location.href = indexPath;
        }, 1000);
    }
    // Update UI based on authentication state
    updateUI() {
        const userMenu = document.querySelector('.user-menu');
        const authButtons = document.querySelector('.nav-actions .cta-buttons');
        const userAvatar = document.querySelector('.user-avatar');
        const userName = document.querySelector('.user-name');

        if (this.currentUser) {
            // Show user menu
            if (userMenu) {
                userMenu.style.display = 'block';
            }
            if (authButtons) {
                authButtons.style.display = 'none';
            }
            if (userAvatar) {
                userAvatar.src = this.currentUser.avatar;
                userAvatar.alt = this.currentUser.name;
            }
            if (userName) {
                userName.textContent = this.currentUser.name;
            }

            // Update any welcome messages
            const welcomeElements = document.querySelectorAll('[data-user-name]');
            welcomeElements.forEach(el => {
                el.textContent = this.currentUser.name;
            });
        } else {
            // Show auth buttons
            if (userMenu) {
                userMenu.style.display = 'none';
            }
            if (authButtons) {
                authButtons.style.display = 'flex';
            }
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Check user role
    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    // Utility functions
    showAlert(message, type = 'info') {
        const alertContainer = this.getAlertContainer();
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <span>${message}</span>
            <button type="button" class="alert-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        alertContainer.appendChild(alert);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 5000);
    }

    getAlertContainer() {
        let container = document.querySelector('.alert-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'alert-container';
            container.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: 2000;
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }
        return container;
    }

    showLoading(buttonId, text) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = true;
            button.innerHTML = `
                <div class="spinner"></div>
                ${text}
            `;
        }
    }

    hideLoading(buttonId, originalText) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = false;
            button.innerHTML = originalText;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize authentication manager
const auth = new AuthManager();

// Export for global access
window.auth = auth;