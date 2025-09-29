// Habit Tracker App - Main JavaScript File
class HabitTracker {
    constructor() {
        this.currentUser = null;
        this.habits = [];
        this.reminders = [];
        this.currentPage = 'dashboard-page';
        this.currentHabit = null;
        this.theme = localStorage.getItem('theme') || 'light';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserData();
        this.applyTheme();
        this.showPage('dashboard-page');
        
        // Simulate loading
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hidden');
        }, 1000);
    }

    setupEventListeners() {
        // Authentication forms
        document.getElementById('signup-form').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('forgot-password-form').addEventListener('submit', (e) => this.handleForgotPassword(e));
        
        // Habit form
        document.getElementById('add-habit-form').addEventListener('submit', (e) => this.handleAddHabit(e));
        
        // Theme toggle
        document.getElementById('dark-mode-toggle').addEventListener('change', (e) => this.toggleTheme());
        
        // Daily summary toggle
        document.getElementById('daily-summary-toggle').addEventListener('change', (e) => {
            localStorage.setItem('dailySummary', e.target.checked);
        });
        
        // Language select
        document.getElementById('language-select').addEventListener('change', (e) => {
            localStorage.setItem('language', e.target.value);
        });
        
        // AI chat
        document.getElementById('ai-chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendAIMessage();
            }
        });
    }

    loadUserData() {
        const userData = localStorage.getItem('currentUser');
        const habitsData = localStorage.getItem('habits');
        const remindersData = localStorage.getItem('reminders');
        getCurrentDate();
        
        if (userData) {
            this.currentUser = JSON.parse(userData);
            this.showPage('dashboard-page');
        }
        
        if (habitsData) {
            this.habits = JSON.parse(habitsData);
        }
        
        if (remindersData) {
            this.reminders = JSON.parse(remindersData);
        }
    }

    saveUserData() {
        if (this.currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        }
        localStorage.setItem('habits', JSON.stringify(this.habits));
        localStorage.setItem('reminders', JSON.stringify(this.reminders));
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        const darkModeToggle = document.getElementById('dark-mode-toggle');
        if (darkModeToggle) {
            darkModeToggle.checked = this.theme === 'dark';
        }
    }

    // Navigation
    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });
        
        // Show target page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.remove('hidden');
            this.currentPage = pageId;
            
            // Update navigation
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            
            const navItem = document.querySelector(`[data-page="${pageId.replace('-page', '')}"]`);
            if (navItem) {
                navItem.classList.add('active');
            }
            
            // Show/hide app container
            const appContainer = document.getElementById('app-container');
            if (pageId.includes('dashboard') || pageId.includes('habits') || pageId.includes('reminders') || 
                pageId.includes('stats') || pageId.includes('profile') || pageId.includes('add-habit') || 
                pageId.includes('habit-detail')) {
                appContainer.classList.remove('hidden');
            } else {
                appContainer.classList.add('hidden');
            }
            
            // Load page-specific content
            this.loadPageContent(pageId);
        }
    }

    loadPageContent(pageId) {
        switch (pageId) {
            case 'dashboard-page':
                this.loadDashboard();
                break;
            case 'habits-page':
                this.loadHabitsList();
                break;
            case 'habit-detail-page':
                this.loadHabitDetail();
                break;
            case 'reminders-page':
                this.loadReminders();
                break;
            case 'stats-page':
                this.loadStats();
                break;
            case 'profile-page':
                this.loadProfile();
                break;
        }
    }

    // Authentication
    handleSignup(e) {
        e.preventDefault();
        
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        
        // Simple validation
        if (!name || !email || !password) {
            alert('Please fill in all fields');
            return;
        }
        
        // Create user
        this.currentUser = {
            id: Date.now(),
            name: name,
            email: email,
            createdAt: new Date().toISOString()
        };
        
        this.saveUserData();
        this.showPage('dashboard-page');
        
        // Clear form
        document.getElementById('signup-form').reset();
    }

    handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        // Simple demo login (in real app, this would validate against backend)
        if (email && password) {
            this.currentUser = {
                id: 1,
                name: 'Emmanuel',
                email: email,
                createdAt: new Date().toISOString()
            };
            
            this.saveUserData();
            this.showPage('dashboard-page');
        } else {
            alert('Please enter email and password');
        }
        
        // Clear form
        document.getElementById('login-form').reset();
    }

    handleForgotPassword(e) {
        e.preventDefault();
        
        const email = document.getElementById('reset-email').value;
        
        if (email) {
            alert('Password reset instructions sent to ' + email);
            this.showPage('login-page');
        } else {
            alert('Please enter your email');
        }
        
        // Clear form
        document.getElementById('forgot-password-form').reset();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showPage('onboarding-page');
    }

    // Dashboard
    loadDashboard() {
        if (!this.currentUser) return;
        
        // Update greeting
        const greeting = document.getElementById('dashboard-greeting');
        const hour = new Date().getHours();
        let timeGreeting = 'Good ';
        
        if (hour < 12) timeGreeting += 'Morning';
        else if (hour < 18) timeGreeting += 'Afternoon';
        else timeGreeting += 'Evening';
        
        greeting.textContent = `${timeGreeting}, ${this.currentUser.name} 👋`;
        
        // Update stats
        this.updateDashboardStats();
        this.loadTodaysHabits();
    }

    updateDashboardStats() {
        const today = new Date().toDateString();
        const todaysCompletions = this.habits.filter(habit => 
            habit.completions && habit.completions.includes(today)
        ).length;
        
        const totalHabits = this.habits.length;
        const currentStreak = this.calculateCurrentStreak();
        
        document.getElementById('current-streak').textContent = currentStreak;
        document.getElementById('today-completed').textContent = `${todaysCompletions}/${totalHabits}`;
        document.getElementById('total-habits').textContent = totalHabits;
    }

    calculateCurrentStreak() {
        if (this.habits.length === 0) return 0;
        
        const today = new Date();
        let streak = 0;
        let checkDate = new Date(today);
        
        while (true) {
            const dateStr = checkDate.toDateString();
            const hasCompletion = this.habits.some(habit => 
                habit.completions && habit.completions.includes(dateStr)
            );
            
            if (hasCompletion) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }
        
        return streak;
    }

    loadTodaysHabits() {
        const container = document.getElementById('today-habits-list');
        const today = new Date().toDateString();
        
        if (this.habits.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-seedling"></i>
                    <p>No habits yet. Add your first habit to get started!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.habits.map(habit => {
            const isCompleted = habit.completions && habit.completions.includes(today);
            const streak = this.calculateHabitStreak(habit);
            
            return `
                <div class="habit-item">
                    <div class="habit-info">
                        <div class="habit-checkbox ${isCompleted ? 'checked' : ''}" 
                             onclick="toggleHabitCompletion('${habit.id}')">
                            ${isCompleted ? '<i class="fas fa-check"></i>' : ''}
                        </div>
                        <div class="habit-details">
                            <h4>${habit.name}</h4>
                            <p>${habit.category}</p>
                        </div>
                    </div>
                    <div class="habit-streak">
                        <i class="fas fa-fire"></i>
                        <span>${streak} days</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Habit Management
    handleAddHabit(e) {
        e.preventDefault();
        
        const habit = {
            id:  document.getElementById('habit-id').value ? document.getElementById('habit-id').value : Date.now().toString(),
            name: document.getElementById('habit-name').value,
            category: document.getElementById('habit-category').value,
            frequency: document.getElementById('habit-frequency').value,
            reminderTime: document.getElementById('habit-reminder').value,
            startDate: document.getElementById('habit-start-date').value,
            reason: document.getElementById('habit-reason').value,
            completions: [],
            createdAt: new Date().toISOString()
        };
        
        const existingIndex = this.habits.findIndex(h => h.id === habit.id);
        if (existingIndex !== -1) {
            this.habits[existingIndex] = habit;
        } else {
            this.habits.push(habit);
        }
        this.saveUserData();
        
        // Clear form & reset to add mode
        document.getElementById('habit-title').textContent = 'Add New Habit';
        document.getElementById('habit-button').textContent = 'Create Habit';
        document.getElementById('add-habit-form').reset();
        
        // Set default start date to today
        document.getElementById('habit-start-date').value = new Date().toISOString().split('T')[0];
        
        this.showPage('habits-page');
    }

    loadHabitsList() {
        const container = document.getElementById('habits-list');
        
        if (this.habits.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <p>No habits yet. Start building your routine!</p>
                    <button class="btn btn-primary" onclick="showPage('add-habit-page')">
                        Add Your First Habit
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.habits.map(habit => {
            const streak = this.calculateHabitStreak(habit);
            const completionRate = this.calculateCompletionRate(habit);
            
            return `
                <div class="habit-item" onclick="viewHabitDetail('${habit.id}')">
                    <div class="habit-info">
                        <div class="habit-details">
                            <h4>${habit.name}</h4>
                            <p>${habit.category} • ${habit.frequency}</p>
                        </div>
                    </div>
                    <div class="habit-stats">
                        <div class="stat">
                            <span class="stat-value">${streak}</span>
                            <span class="stat-label">Streak</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${completionRate}%</span>
                            <span class="stat-label">Rate</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    calculateHabitStreak(habit) {
        if (!habit.completions || habit.completions.length === 0) return 0;
        
        const today = new Date();
        let streak = 0;
        let checkDate = new Date(today);
        
        // Sort completions by date
        const sortedCompletions = habit.completions.sort((a, b) => new Date(b) - new Date(a));
        
        for (const completion of sortedCompletions) {
            const completionDate = new Date(completion);
            if (completionDate.toDateString() === checkDate.toDateString()) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }
        
        return streak;
    }

    calculateCompletionRate(habit) {
        if (!habit.completions || habit.completions.length === 0) return 0;
        
        const startDate = new Date(habit.startDate);
        const today = new Date();
        const daysSinceStart = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24));
        
        if (daysSinceStart <= 0) return 0;
        
        return Math.round((habit.completions.length / Math.min(daysSinceStart, 30)) * 100);
    }

    toggleHabitCompletion(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;
        
        const today = new Date().toDateString();
        
        if (!habit.completions) {
            habit.completions = [];
        }
        
        const completionIndex = habit.completions.indexOf(today);
        if (completionIndex > -1) {
            habit.completions.splice(completionIndex, 1);
        } else {
            habit.completions.push(today);
        }
        
        this.saveUserData();
        this.loadTodaysHabits();
        this.updateDashboardStats();
    }

    viewHabitDetail(habitId) {
        this.currentHabit = this.habits.find(h => h.id === habitId);
        if (this.currentHabit) {
            this.showPage('habit-detail-page');
        }
    }

    loadHabitDetail() {
        if (!this.currentHabit) return;
        
        document.getElementById('habit-detail-title').textContent = this.currentHabit.name;
        
        const currentStreak = this.calculateHabitStreak(this.currentHabit);
        const bestStreak = this.calculateBestStreak(this.currentHabit);
        const completionRate = this.calculateCompletionRate(this.currentHabit);
        
        document.getElementById('current-streak-detail').textContent = currentStreak;
        document.getElementById('best-streak-detail').textContent = bestStreak;
        document.getElementById('completion-rate').textContent = completionRate + '%';
        
        this.loadHabitCalendar();
        this.updateAIAssistant();
    }

    calculateBestStreak(habit) {
        if (!habit.completions || habit.completions.length === 0) return 0;
        
        let maxStreak = 0;
        let currentStreak = 0;
        const sortedCompletions = habit.completions.sort((a, b) => new Date(a) - new Date(b));
        
        for (let i = 0; i < sortedCompletions.length; i++) {
            if (i === 0) {
                currentStreak = 1;
            } else {
                const prevDate = new Date(sortedCompletions[i - 1]);
                const currDate = new Date(sortedCompletions[i]);
                const diffDays = Math.ceil((currDate - prevDate) / (1000 * 60 * 60 * 24));
                
                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    maxStreak = Math.max(maxStreak, currentStreak);
                    currentStreak = 1;
                }
            }
        }
        
        return Math.max(maxStreak, currentStreak);
    }

    loadHabitCalendar() {
        const container = document.getElementById('habit-calendar-view');
        const today = new Date();
        const startDate = new Date(this.currentHabit.startDate);
        
        // Generate calendar for last 30 days
        const calendarDays = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            calendarDays.push(date);
        }
        
        container.innerHTML = calendarDays.map(date => {
            const dateStr = date.toDateString();
            const isCompleted = this.currentHabit.completions && this.currentHabit.completions.includes(dateStr);
            const isFuture = date > today;
            const isBeforeStart = date < startDate;
            
            let className = 'calendar-day';
            if (isFuture || isBeforeStart) {
                className += ' empty';
            } else if (isCompleted) {
                className += ' completed';
            } else {
                className += ' missed';
            }
            
            return `<div class="${className}" title="${date.toLocaleDateString()}"></div>`;
        }).join('');
    }

    // AI Assistant
    updateAIAssistant() {
        if (!this.currentHabit) return;
        
        const streak = this.calculateHabitStreak(this.currentHabit);
        const completionRate = this.calculateCompletionRate(this.currentHabit);
        
        // Update motivational message
        let message = '';
        if (streak >= 7) {
            message = `🔥 Amazing! You've maintained your streak for ${streak} days! Keep up the excellent work!`;
        } else if (streak >= 3) {
            message = `💪 Great job! You're on a ${streak}-day streak. You're building momentum!`;
        } else if (streak > 0) {
            message = `🌟 Good start! You've completed your habit ${streak} day${streak > 1 ? 's' : ''} in a row.`;
        } else {
            message = `🚀 Ready to start your journey? Every expert was once a beginner!`;
        }
        
        document.getElementById('ai-motivational-message').querySelector('p').textContent = message;
        
        // Update insights
        this.generateInsights(streak, completionRate);
    }

    generateInsights(streak, completionRate) {
        const insights = [];
        
        if (completionRate > 80) {
            insights.push({
                icon: 'fas fa-chart-line',
                text: `Your completion rate is ${completionRate}% - that's excellent!`
            });
        } else if (completionRate > 60) {
            insights.push({
                icon: 'fas fa-chart-line',
                text: `Your completion rate is ${completionRate}%. You're doing well, keep it up!`
            });
        } else {
            insights.push({
                icon: 'fas fa-lightbulb',
                text: 'Consider setting a reminder to help maintain consistency.'
            });
        }
        
        if (this.currentHabit.reminderTime) {
            insights.push({
                icon: 'fas fa-clock',
                text: `Your reminder is set for ${this.currentHabit.reminderTime}.`
            });
        }
        
        // Add insights to DOM
        const insightsContainer = document.querySelector('.ai-insights');
        if (insightsContainer) {
            const insightsHTML = insights.map(insight => `
                <div class="insight-item">
                    <i class="${insight.icon}"></i>
                    <p>${insight.text}</p>
                </div>
            `).join('');
            
            insightsContainer.querySelector('.ai-insights').innerHTML = `
                <h4>Smart Insights</h4>
                ${insightsHTML}
            `;
        }
    }

    sendAIMessage() {
        const input = document.getElementById('ai-chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message to chat
        this.addChatMessage(message, 'user');
        input.value = '';
        
        // Generate AI response
        setTimeout(() => {
            const aiResponse = this.generateAIResponse(message);
            this.addChatMessage(aiResponse, 'ai');
        }, 1000);
    }

    addChatMessage(message, sender) {
        const container = document.getElementById('ai-chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        
        const icon = sender === 'user' ? 'fas fa-user' : 'fas fa-robot';
        const alignment = sender === 'user' ? 'right' : 'left';
        
        messageDiv.innerHTML = `
            <div class="message-content ${alignment}">
                <i class="${icon}"></i>
                <p>${message}</p>
            </div>
        `;
        
        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    generateAIResponse(userMessage) {
        const responses = [
            "That's a great question! Remember, consistency is key to building habits. Start small and gradually increase.",
            "You're doing amazing! Every day you complete your habit, you're strengthening your neural pathways.",
            "If you're struggling, try the 'two-minute rule' - just commit to 2 minutes of your habit each day.",
            "Progress, not perfection! Missing one day doesn't mean you've failed. Get back on track tomorrow.",
            "Consider tracking your mood or energy levels when you complete your habit. This can help identify patterns.",
            "Building habits takes time - research shows it can take 66 days on average. Be patient with yourself!",
            "Try linking your new habit to an existing one. For example, 'After I brush my teeth, I will...'",
            "Celebrate small wins! Each completion is a step toward your goal. You've got this! 🎉"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Reminders
    loadReminders() {
        const container = document.getElementById('reminders-list');
        this.reminders = this.habits.filter(habit => habit.reminderTime).map(habit => ({
            id: habit.id,
            habitName: habit.name,
            time: habit.reminderTime,
            frequency: habit.frequency,
            enabled: true,
            createdAt: habit.createdAt
        }));
        
        if (this.reminders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell"></i>
                    <p>No reminders set yet. Add a reminder to stay on track!</p>
                    <button class="btn btn-primary" onclick="addReminder()">
                        Add Reminder
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.reminders.map(reminder => `
            <div class="reminder-item">
                <div class="reminder-info">
                    <div class="reminder-icon">
                        <i class="fas fa-bell"></i>
                    </div>
                    <div class="reminder-details">
                        <h4>${reminder.habitName}</h4>
                        <p>${reminder.time} • ${reminder.frequency}</p>
                    </div>
                </div>
                <div class="reminder-actions">
                    <button class="btn btn-secondary btn-sm" onclick="setCurrentHabitById('${reminder.id}'); showPage('add-habit-page'); editHabit();">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="setCurrentHabitById('${reminder.id}'); deleteHabit();">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    addReminder() {
        const habitName = prompt('Enter habit name:');
        const time = prompt('Enter reminder time (HH:MM):');
        
        if (habitName && time) {
            const reminder = {
                id: Date.now().toString(),
                habitName: habitName,
                time: time,
                frequency: 'Daily',
                enabled: true,
                createdAt: new Date().toISOString()
            };
            
            this.reminders.push(reminder);
            this.saveUserData();
            this.loadReminders();
        }
    }

    deleteReminder(reminderId) {
        if (confirm('Are you sure you want to delete this reminder?')) {
            this.reminders = this.reminders.filter(r => r.id !== reminderId);
            this.saveUserData();
            this.loadReminders();
        }
    }

    // Stats
    loadStats() {
        this.generateWeeklyChart();
        this.generateMonthlyChart();
        this.generateHeatmap();
    }

    generateWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const today = new Date();
        const weekData = [];
        
        // Generate last 7 days data
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toDateString();
            
            const completions = this.habits.filter(habit => 
                habit.completions && habit.completions.includes(dateStr)
            ).length;
            
            weekData.push({
                day: date.toLocaleDateString('en', { weekday: 'short' }),
                completions: completions,
                total: this.habits.length
            });
        }
        
        // Simple chart drawing (in a real app, you'd use Chart.js or similar)
        this.drawSimpleChart(ctx, weekData, 'Weekly Progress');
    }

    generateMonthlyChart() {
        const canvas = document.getElementById('monthly-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        // Similar to weekly chart but for monthly data
        this.drawSimpleChart(ctx, [], 'Monthly Overview');
    }

    drawSimpleChart(ctx, data, title) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        if (data.length === 0) {
            ctx.fillStyle = 'var(--text-secondary)';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('No data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
            return;
        }
        
        const padding = 40;
        const chartWidth = ctx.canvas.width - 2 * padding;
        const chartHeight = ctx.canvas.height - 2 * padding;
        
        // Draw bars
        const barWidth = chartWidth / data.length * 0.8;
        const barSpacing = chartWidth / data.length * 0.2;
        
        data.forEach((item, index) => {
            const x = padding + index * (barWidth + barSpacing);
            const barHeight = (item.completions / Math.max(item.total, 1)) * chartHeight;
            const y = padding + chartHeight - barHeight;
            
            ctx.fillStyle = 'var(--primary-color)';
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Draw labels
            ctx.fillStyle = 'var(--text-secondary)';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.day, x + barWidth / 2, padding + chartHeight + 20);
        });
    }

    generateHeatmap() {
        const container = document.getElementById('activity-heatmap');
        if (!container) return;
        
        // Generate 365 days of activity data
        const today = new Date();
        const heatmapData = [];
        
        for (let i = 364; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toDateString();
            
            const completions = this.habits.filter(habit => 
                habit.completions && habit.completions.includes(dateStr)
            ).length;
            
            heatmapData.push({
                date: date,
                level: Math.min(completions, 5) // Max level 5
            });
        }
        
        container.innerHTML = heatmapData.map(item => 
            `<div class="heatmap-day level-${item.level}" title="${item.date.toLocaleDateString()}"></div>`
        ).join('');
    }

    // Profile
    loadProfile() {
        if (!this.currentUser) return;
        
        document.getElementById('profile-name').textContent = this.currentUser.name;
        document.getElementById('profile-email').textContent = this.currentUser.email;
        
        // Load settings
        const dailySummary = localStorage.getItem('dailySummary') === 'true';
        const language = localStorage.getItem('language') || 'en';
        
        document.getElementById('daily-summary-toggle').checked = dailySummary;
        document.getElementById('language-select').value = language;
    }

    // Theme
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.applyTheme();
    }

    // Habit Actions
    editHabit() {
        if (this.currentHabit) {
            document.getElementById('habit-id').value = this.currentHabit.id;
            document.getElementById('habit-name').value = this.currentHabit.name;
            document.getElementById('habit-category').value = this.currentHabit.category;
            document.getElementById('habit-frequency').value = this.currentHabit.frequency;
            document.getElementById('habit-reminder').value = this.currentHabit.reminderTime;
            document.getElementById('habit-start-date').value = this.currentHabit.startDate;
            document.getElementById('habit-reason').value = this.currentHabit.reason;

            document.getElementById('habit-title').textContent = 'Edit Habit';
            document.getElementById('habit-button').textContent = 'Edit Habit';
            

            app.showPage('add-habit-page');
            console.log(this.currentHabit);
        }
    }

    deleteHabit() {
        if (this.currentHabit && confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== this.currentHabit.id);
            this.saveUserData();
            this.showPage('habits-page');
        }
    }

    // Utility functions
    exportData() {
        const data = {
            user: this.currentUser,
            habits: this.habits,
            reminders: this.reminders,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `habit-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    deleteAccount() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            localStorage.clear();
            this.currentUser = null;
            this.habits = [];
            this.reminders = [];
            this.showPage('onboarding-page');
        }   
    }
}

// Global functions for HTML onclick handlers
function showPage(pageId) {
    app.showPage(pageId);
}

function getCurrentDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  document.getElementById('habit-start-date').value = `${year}-${month}-${day}`;
  document.getElementById('habit-start-date').min = `${year}-${month}-${day}`;
}

function toggleHabitCompletion(habitId) {
    app.toggleHabitCompletion(habitId);
}

function viewHabitDetail(habitId) {
    app.viewHabitDetail(habitId);
}

function editHabit() {
    app.editHabit();
}

function deleteHabit() {
    app.deleteHabit();
}

function addReminder() {
    app.addReminder();
}

function deleteReminder(reminderId) {
    app.deleteReminder(reminderId);
}

function sendAIMessage() {
    app.sendAIMessage();
}

function toggleTheme() {
    app.toggleTheme();
}

function logout() {
    app.logout();
}

function exportData() {
    app.exportData();
}

function deleteAccount() {
    app.deleteAccount();
}

function setCurrentHabit(habit) {
    console.log(habit);
    app.currentHabit = habit;
}

function setCurrentHabitById(habitId) {
    const habit = app.habits.find(h => h.id === habitId);
    if (habit) {
        app.currentHabit = habit;
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new HabitTracker();
});
