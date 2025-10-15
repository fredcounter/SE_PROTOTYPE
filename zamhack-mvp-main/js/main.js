// Global functionality for ZamHack Platform
class ZamHackApp {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeComponents();
        this.setupAnimations();
    }

    setupEventListeners() {
        // Mobile menu toggle
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-mobile-menu]')) {
                this.toggleMobileMenu();
            }
        });

        // User dropdown menu
        document.addEventListener('click', (e) => {
            if (e.target.matches('.user-avatar') || e.target.closest('.user-menu')) {
                this.toggleUserDropdown();
            } else {
                this.closeUserDropdown();
            }
        });

        // Modal handling
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-modal]')) {
                this.openModal(e.target.getAttribute('data-modal'));
            }
            if (e.target.matches('.modal-close, .modal-overlay')) {
                this.closeModal();
            }
        });

        // Smooth scrolling for anchor links
        document.addEventListener('click', (e) => {
            if (e.target.matches('a[href^="#"]')) {
                e.preventDefault();
                const target = document.querySelector(e.target.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });

        // Form validation
        document.addEventListener('input', (e) => {
            if (e.target.matches('.form-input')) {
                this.validateField(e.target);
            }
        });

        // Search functionality
        document.addEventListener('input', (e) => {
            if (e.target.matches('.search-input')) {
                this.handleSearch(e.target);
            }
        });

        // Copy to clipboard functionality
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-copy]')) {
                this.copyToClipboard(e.target.getAttribute('data-copy'));
            }
        });
    }

    initializeComponents() {
        // Initialize tooltips
        this.initializeTooltips();
        
        // Initialize progress bars
        this.initializeProgressBars();
        
        // Initialize charts (if on dashboard pages)
        if (this.isDashboardPage()) {
            this.initializeCharts();
        }

        // Initialize data tables
        this.initializeDataTables();

        // Set up infinite scroll if needed
        this.setupInfiniteScroll();
    }

    setupAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe all animatable elements
        document.querySelectorAll('[data-animate]').forEach(el => {
            observer.observe(el);
        });
    }

    // Mobile menu functionality
    toggleMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.mobile-overlay');
        
        if (sidebar) {
            sidebar.classList.toggle('open');
        }
        
        if (!overlay) {
            const mobileOverlay = document.createElement('div');
            mobileOverlay.className = 'mobile-overlay';
            mobileOverlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 999;
                display: none;
            `;
            mobileOverlay.addEventListener('click', () => this.toggleMobileMenu());
            document.body.appendChild(mobileOverlay);
        }
        
        const mobileOverlay = document.querySelector('.mobile-overlay');
        if (sidebar?.classList.contains('open')) {
            mobileOverlay.style.display = 'block';
        } else {
            mobileOverlay.style.display = 'none';
        }
    }

    // User dropdown functionality
    toggleUserDropdown() {
        const dropdown = document.querySelector('.dropdown-menu');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    }

    closeUserDropdown() {
        const dropdown = document.querySelector('.dropdown-menu');
        if (dropdown) {
            dropdown.classList.remove('show');
        }
    }

    // Modal functionality
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal() {
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            modal.classList.remove('show');
        });
        document.body.style.overflow = '';
    }

    // Form validation
    validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        const required = field.hasAttribute('required');
        
        // Remove existing error
        this.clearFieldError(field);

        if (required && !value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }

        switch (type) {
            case 'email':
                if (value && !this.isValidEmail(value)) {
                    this.showFieldError(field, 'Please enter a valid email address');
                    return false;
                }
                break;
            case 'password':
                if (value && value.length < 6) {
                    this.showFieldError(field, 'Password must be at least 6 characters');
                    return false;
                }
                break;
            case 'url':
                if (value && !this.isValidURL(value)) {
                    this.showFieldError(field, 'Please enter a valid URL');
                    return false;
                }
                break;
        }

        // Check confirm password
        if (field.name === 'confirmPassword') {
            const password = document.querySelector('input[name="password"]');
            if (password && value !== password.value) {
                this.showFieldError(field, 'Passwords do not match');
                return false;
            }
        }

        field.classList.add('valid');
        return true;
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentElement.querySelector('.form-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'form-error';
            field.parentElement.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }

    clearFieldError(field) {
        field.classList.remove('error', 'valid');
        const errorElement = field.parentElement.querySelector('.form-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // Search functionality
    handleSearch(searchInput) {
        const query = searchInput.value.toLowerCase().trim();
        const searchResults = searchInput.closest('.page-content')?.querySelector('[data-search-target]');
        
        if (searchResults) {
            const items = searchResults.querySelectorAll('[data-searchable]');
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(query) || query === '') {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        }
    }

    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
        } catch (err) {
            console.error('Failed to copy: ', err);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }

    // Toast notifications
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 12px 20px;
            background: var(--primary);
            color: var(--white);
            border: 1px solid var(--accent-alpha-20);
            border-radius: var(--radius-md);
            z-index: 2000;
            animation: slideInRight 0.3s ease-out;
        `;
        
        if (type === 'success') {
            toast.style.borderColor = 'var(--supporting-2)';
            toast.style.background = 'var(--supporting-1)';
        } else if (type === 'error') {
            toast.style.borderColor = '#dc3545';
            toast.style.background = 'rgba(220, 53, 69, 0.2)';
        }
        
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // Initialize tooltips
    initializeTooltips() {
        document.querySelectorAll('[data-tooltip]').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                const tooltip = this.createTooltip(e.target.getAttribute('data-tooltip'));
                document.body.appendChild(tooltip);
                this.positionTooltip(tooltip, e.target);
            });
            
            element.addEventListener('mouseleave', () => {
                const tooltip = document.querySelector('.tooltip-dynamic');
                if (tooltip) tooltip.remove();
            });
        });
    }

    createTooltip(text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip-dynamic';
        tooltip.style.cssText = `
            position: absolute;
            background: var(--primary);
            color: var(--white);
            padding: 8px 12px;
            border-radius: var(--radius-sm);
            font-size: 0.875rem;
            white-space: nowrap;
            border: 1px solid var(--accent-alpha-20);
            box-shadow: var(--shadow-lg);
            z-index: 2000;
            pointer-events: none;
        `;
        tooltip.textContent = text;
        return tooltip;
    }

    positionTooltip(tooltip, target) {
        const rect = target.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        let top = rect.top - tooltipRect.height - 8;
        let left = rect.left + (rect.width - tooltipRect.width) / 2;
        
        // Adjust if tooltip goes off screen
        if (left < 8) left = 8;
        if (left + tooltipRect.width > window.innerWidth - 8) {
            left = window.innerWidth - tooltipRect.width - 8;
        }
        if (top < 8) {
            top = rect.bottom + 8;
        }
        
        tooltip.style.top = top + window.scrollY + 'px';
        tooltip.style.left = left + 'px';
    }

    // Initialize progress bars
    initializeProgressBars() {
        const progressBars = document.querySelectorAll('.progress-bar');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bar = entry.target;
                    const progress = bar.getAttribute('data-progress') || '0';
                    setTimeout(() => {
                        bar.style.width = progress + '%';
                    }, 100);
                    observer.unobserve(bar);
                }
            });
        });

        progressBars.forEach(bar => observer.observe(bar));
    }

    // Initialize charts (mock implementation)
    initializeCharts() {
        const chartElements = document.querySelectorAll('[data-chart]');
        chartElements.forEach(element => {
            const chartType = element.getAttribute('data-chart');
            this.createMockChart(element, chartType);
        });
    }

    createMockChart(element, type) {
        // Mock chart implementation - replace with actual charting library
        const canvas = document.createElement('canvas');
        canvas.width = element.offsetWidth;
        canvas.height = element.offsetHeight;
        element.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        
        // Simple mock chart visualization
        switch (type) {
            case 'line':
                this.drawLineChart(ctx, canvas);
                break;
            case 'bar':
                this.drawBarChart(ctx, canvas);
                break;
            case 'doughnut':
                this.drawDoughnutChart(ctx, canvas);
                break;
        }
    }

    drawLineChart(ctx, canvas) {
        const data = [20, 35, 25, 45, 30, 55, 40];
        const max = Math.max(...data);
        const padding = 20;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;
        
        ctx.strokeStyle = '#67FFF2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        data.forEach((value, index) => {
            const x = padding + (width / (data.length - 1)) * index;
            const y = padding + height - (value / max) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
    }

    drawBarChart(ctx, canvas) {
        const data = [30, 45, 25, 60, 35];
        const max = Math.max(...data);
        const padding = 20;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;
        const barWidth = width / data.length * 0.8;
        const barSpacing = width / data.length * 0.2;
        
        ctx.fillStyle = '#43B0AF';
        
        data.forEach((value, index) => {
            const x = padding + (width / data.length) * index + barSpacing / 2;
            const barHeight = (value / max) * height;
            const y = padding + height - barHeight;
            
            ctx.fillRect(x, y, barWidth, barHeight);
        });
    }

    drawDoughnutChart(ctx, canvas) {
        const data = [40, 30, 20, 10];
        const colors = ['#67FFF2', '#43B0AF', '#81EC86', '#448B5C'];
        const total = data.reduce((sum, value) => sum + value, 0);
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        const innerRadius = radius * 0.6;
        
        let startAngle = 0;
        
        data.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
            ctx.closePath();
            
            ctx.fillStyle = colors[index];
            ctx.fill();
            
            startAngle += sliceAngle;
        });
    }

    // Initialize data tables
    initializeDataTables() {
        const tables = document.querySelectorAll('.data-table');
        tables.forEach(table => {
            this.makeTableSortable(table);
        });
    }

    makeTableSortable(table) {
        const headers = table.querySelectorAll('th[data-sort]');
        headers.forEach(header => {
            header.style.cursor = 'pointer';
            header.addEventListener('click', () => {
                const sortKey = header.getAttribute('data-sort');
                this.sortTable(table, sortKey);
            });
        });
    }

    sortTable(table, sortKey) {
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        
        rows.sort((a, b) => {
            const aValue = a.querySelector(`[data-value="${sortKey}"]`)?.textContent || '';
            const bValue = b.querySelector(`[data-value="${sortKey}"]`)?.textContent || '';
            
            return aValue.localeCompare(bValue, undefined, { numeric: true });
        });
        
        rows.forEach(row => tbody.appendChild(row));
    }

    // Setup infinite scroll
    setupInfiniteScroll() {
        const infiniteScrollElements = document.querySelectorAll('[data-infinite-scroll]');
        
        infiniteScrollElements.forEach(element => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const callback = element.getAttribute('data-infinite-scroll');
                        if (window[callback]) {
                            window[callback]();
                        }
                    }
                });
            });
            
            observer.observe(element);
        });
    }

    // Utility functions
    isDashboardPage() {
        return window.location.pathname.includes('/dashboard.html');
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    isValidURL(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    }

    formatNumber(number) {
        return new Intl.NumberFormat().format(number);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // API simulation helpers
    async mockApiCall(endpoint, data = null) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        
        // Mock responses based on endpoint
        switch (endpoint) {
            case '/api/challenges':
                return this.getMockChallenges();
            case '/api/students':
                return this.getMockStudents();
            case '/api/companies':
                return this.getMockCompanies();
            case '/api/analytics':
                return this.getMockAnalytics();
            default:
                return { success: true, data: {} };
        }
    }

    getMockChallenges() {
        return {
            success: true,
            data: [
                {
                    id: 1,
                    title: 'E-commerce Platform Development',
                    company: 'TechConnect Zamboanga',
                    difficulty: 'Intermediate',
                    duration: '2 weeks',
                    participants: 45,
                    skills: ['React', 'Node.js', 'MongoDB'],
                    description: 'Build a full-stack e-commerce solution with modern web technologies.',
                    status: 'active'
                },
                {
                    id: 2,
                    title: 'Mobile App UI/UX Design',
                    company: 'Design Studio Pro',
                    difficulty: 'Beginner',
                    duration: '1 week',
                    participants: 32,
                    skills: ['Figma', 'UI Design', 'Prototyping'],
                    description: 'Create an intuitive mobile app interface for a food delivery service.',
                    status: 'active'
                },
                {
                    id: 3,
                    title: 'Data Analytics Dashboard',
                    company: 'DataViz Solutions',
                    difficulty: 'Advanced',
                    duration: '3 weeks',
                    participants: 28,
                    skills: ['Python', 'D3.js', 'Machine Learning'],
                    description: 'Develop an interactive dashboard for business intelligence.',
                    status: 'active'
                }
            ]
        };
    }

    getMockStudents() {
        return {
            success: true,
            data: [
                {
                    id: 1,
                    name: 'James Rodriguez',
                    university: 'Western Mindanao State University',
                    course: 'Computer Science',
                    year: '4th Year',
                    skills: ['JavaScript', 'Python', 'React'],
                    completedChallenges: 12,
                    points: 2450,
                    rank: 'Advanced'
                },
                {
                    id: 2,
                    name: 'Maria Gonzalez',
                    university: 'Ateneo de Zamboanga',
                    course: 'Information Technology',
                    year: '3rd Year',
                    skills: ['Java', 'SQL', 'Web Development'],
                    completedChallenges: 8,
                    points: 1680,
                    rank: 'Intermediate'
                }
            ]
        };
    }

    getMockCompanies() {
        return {
            success: true,
            data: [
                {
                    id: 1,
                    name: 'TechConnect Zamboanga',
                    industry: 'Software Development',
                    employees: 85,
                    activeChallenges: 5,
                    candidatesHired: 18
                },
                {
                    id: 2,
                    name: 'Digital Solutions Inc.',
                    industry: 'IT Services',
                    employees: 42,
                    activeChallenges: 3,
                    candidatesHired: 12
                }
            ]
        };
    }

    getMockAnalytics() {
        return {
            success: true,
            data: {
                totalUsers: 2847,
                activeChallenges: 45,
                completedChallenges: 312,
                successfulHires: 156,
                monthlyGrowth: 12.5,
                topSkills: [
                    { skill: 'JavaScript', count: 1245 },
                    { skill: 'Python', count: 987 },
                    { skill: 'React', count: 756 },
                    { skill: 'Node.js', count: 654 }
                ]
            }
        };
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.zamhack = new ZamHackApp();
});

// CSS animations for toasts
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .animate-in {
        animation: slideUp 0.6s ease-out;
    }
`;
document.head.appendChild(toastStyles);