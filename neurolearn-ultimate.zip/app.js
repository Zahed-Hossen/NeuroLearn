// NeuroLearn Ultimate Learning Platform - Enhanced with Timer, F.A.S.T., and Todoist Integration
class NeuroLearnApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentTimer = null;
        this.timerInterval = null;
        this.activeTimerMode = null;
        this.studySession = null;
        this.currentCardIndex = 0;
        this.sessionCards = [];
        this.speechRecognition = null;
        this.speechSynthesis = window.speechSynthesis;
        this.isRecording = false;
        this.todoistToken = '068bafb7895e2381c885f9b86952b3a1cc922e1d';
        this.todoistTasks = [];
        
        // Initialize data and setup
        this.initializeData();
        this.setupEventListeners();
        this.loadPage('dashboard');
        this.syncTodoistTasks();
        this.updateDashboard();
    }

    initializeData() {
        // Focus modes with neuroscience-based timing
        const focusModes = [
            {
                id: 'pomodoro',
                name: 'Pomodoro',
                duration: 25,
                description: 'Traditional focused work session',
                color: '#4f46e5',
                icon: '🍅',
                fastTechniques: ['active', 'state']
            },
            {
                id: 'deep-work',
                name: 'Deep Work',
                duration: 45,
                description: 'Extended concentration period',
                color: '#06b6d4',
                icon: '🌊',
                fastTechniques: ['forget', 'state']
            },
            {
                id: 'memory-palace',
                name: 'Memory Palace',
                duration: 20,
                description: 'Spatial memory training',
                color: '#8b5cf6',
                icon: '🏰',
                fastTechniques: ['active', 'teach']
            },
            {
                id: 'ultralearning',
                name: 'Ultralearning',
                duration: 15,
                description: 'Intense skill acquisition',
                color: '#ef4444',
                icon: '⚡',
                fastTechniques: ['forget', 'active', 'teach']
            },
            {
                id: 'review-session',
                name: 'Review Session',
                duration: 10,
                description: 'Quick flashcard review',
                color: '#10b981',
                icon: '🔄',
                fastTechniques: ['active']
            },
            {
                id: 'speaking-practice',
                name: 'Speaking Practice',
                duration: 15,
                description: 'Pronunciation improvement',
                color: '#f59e0b',
                icon: '🎤',
                fastTechniques: ['active', 'state']
            }
        ];

        // F.A.S.T. Framework data
        const fastFramework = {
            forget: {
                title: 'Forget - Clear Your Mind',
                description: 'Set aside preconceptions and approach learning with a beginner\'s mind',
                techniques: ['Mental reset exercises', 'Assumption questioning', 'Fresh perspective practice']
            },
            active: {
                title: 'Active - Engage Fully',
                description: 'Participate actively through questions, notes, and application',
                techniques: ['Active recall', 'Note-taking strategies', 'Question formulation']
            },
            state: {
                title: 'State - Manage Your State',
                description: 'Optimize emotional and physical state for learning',
                techniques: ['Breathing exercises', 'Posture optimization', 'Energy management']
            },
            teach: {
                title: 'Teach - Learn to Teach',
                description: 'Learn with the intention of teaching others',
                techniques: ['Feynman technique', 'Explanation practice', 'Knowledge gaps identification']
            }
        };

        // Task categories
        const taskCategories = [
            { name: 'Study', color: '#4f46e5', icon: '📚' },
            { name: 'Exercise', color: '#10b981', icon: '🏃' },
            { name: 'Reading', color: '#8b5cf6', icon: '📖' },
            { name: 'Practice', color: '#ef4444', icon: '🎯' },
            { name: 'Research', color: '#06b6d4', icon: '🔬' },
            { name: 'Review', color: '#f59e0b', icon: '🔄' }
        ];

        // Learning insights
        const learningInsights = [
            'Regular spaced repetition improves retention by 40-60% vs cramming',
            'Memory palaces activate hippocampal regions for enhanced recall',
            'The F.A.S.T. framework optimizes information encoding and retrieval',
            '90-minute ultradian rhythms align with natural focus cycles',
            'Active recall outperforms passive review for long-term retention',
            'Interleaving different topics improves learning transfer',
            'Sleep consolidates memory formation and enhances creativity'
        ];

        // Initialize localStorage if not exists
        if (!localStorage.getItem('neurolearn_focus_modes')) {
            localStorage.setItem('neurolearn_focus_modes', JSON.stringify(focusModes));
        }
        if (!localStorage.getItem('neurolearn_fast_framework')) {
            localStorage.setItem('neurolearn_fast_framework', JSON.stringify(fastFramework));
        }
        if (!localStorage.getItem('neurolearn_task_categories')) {
            localStorage.setItem('neurolearn_task_categories', JSON.stringify(taskCategories));
        }
        if (!localStorage.getItem('neurolearn_insights')) {
            localStorage.setItem('neurolearn_insights', JSON.stringify(learningInsights));
        }

        // Initialize sample flashcards with enhanced SRS data
        if (!localStorage.getItem('neurolearn_flashcards')) {
            const now = new Date();
            const sampleCards = [
                {
                    id: 1,
                    front: 'F.A.S.T. Framework',
                    back: 'Forget, Active, State, Teach - Jim Kwik\'s learning methodology for optimal information processing',
                    category: 'meta-learning',
                    created: now.toISOString(),
                    nextReview: now.toISOString(),
                    interval: 1,
                    easeFactor: 2.5,
                    repetitions: 0
                },
                {
                    id: 2,
                    front: 'Spaced Repetition',
                    back: 'Learning technique with increasing intervals between reviews to optimize long-term retention',
                    category: 'concept',
                    created: now.toISOString(),
                    nextReview: now.toISOString(),
                    interval: 1,
                    easeFactor: 2.5,
                    repetitions: 0
                },
                {
                    id: 3,
                    front: 'Memory Palace (Method of Loci)',
                    back: 'Ancient technique using spatial memory to store information by associating it with familiar locations',
                    category: 'concept',
                    created: now.toISOString(),
                    nextReview: now.toISOString(),
                    interval: 1,
                    easeFactor: 2.5,
                    repetitions: 0
                },
                {
                    id: 4,
                    front: 'Ultralearning',
                    back: 'Aggressive, self-directed learning strategy focusing on rapid skill acquisition through intense practice',
                    category: 'meta-learning',
                    created: now.toISOString(),
                    nextReview: now.toISOString(),
                    interval: 1,
                    easeFactor: 2.5,
                    repetitions: 0
                }
            ];
            localStorage.setItem('neurolearn_flashcards', JSON.stringify(sampleCards));
        }

        // Initialize other data structures
        if (!localStorage.getItem('neurolearn_palaces')) {
            localStorage.setItem('neurolearn_palaces', JSON.stringify([]));
        }
        if (!localStorage.getItem('neurolearn_focus_sessions')) {
            localStorage.setItem('neurolearn_focus_sessions', JSON.stringify([]));
        }
        if (!localStorage.getItem('neurolearn_progress')) {
            const initialProgress = {
                studyStreak: 3,
                totalFocusTime: 240,
                todayFocusTime: 45,
                lastStudyDate: new Date().toDateString(),
                retentionRate: 85,
                masteredCards: 8,
                completedSessions: 12,
                fastScore: 8.4
            };
            localStorage.setItem('neurolearn_progress', JSON.stringify(initialProgress));
        }
        if (!localStorage.getItem('neurolearn_settings')) {
            const defaultSettings = {
                dailyGoal: 60,
                defaultSession: 'pomodoro',
                todoistToken: this.todoistToken,
                autoSyncTodoist: true,
                studyReminders: true,
                reviewNotifications: true,
                breakNotifications: true
            };
            localStorage.setItem('neurolearn_settings', JSON.stringify(defaultSettings));
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.target.dataset.page;
                this.loadPage(page);
            });
        });

        // Dashboard interactions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.focus-card')) {
                const modeId = e.target.closest('.focus-card').dataset.mode;
                this.startFocusSession(modeId);
            }
            if (e.target.closest('.fast-card')) {
                const fastType = e.target.closest('.fast-card').classList[1].replace('-card', '');
                this.showFastTechniques(fastType);
            }
        });

        // Timer controls
        document.getElementById('pause-timer')?.addEventListener('click', () => this.toggleTimer());
        document.getElementById('stop-timer')?.addEventListener('click', () => this.stopTimer());
        document.getElementById('finish-early')?.addEventListener('click', () => this.finishSessionEarly());

        // Task management
        document.getElementById('sync-todoist')?.addEventListener('click', () => this.syncTodoistTasks());
        document.getElementById('create-task-btn')?.addEventListener('click', () => this.createLocalTask());

        // Flashcards
        this.setupFlashcardListeners();

        // Memory Palace
        this.setupMemoryPalaceListeners();

        // Speaking Lab
        this.setupSpeakingLabListeners();

        // Settings
        this.setupSettingsListeners();

        // Initialize speech recognition
        this.initializeSpeechRecognition();
    }

    setupFlashcardListeners() {
        document.getElementById('create-flashcard-btn')?.addEventListener('click', () => {
            document.getElementById('create-card-modal').classList.remove('hidden');
        });

        document.getElementById('study-session-btn')?.addEventListener('click', () => {
            this.startStudySession();
        });

        document.getElementById('close-modal')?.addEventListener('click', () => {
            document.getElementById('create-card-modal').classList.add('hidden');
        });

        document.getElementById('cancel-create')?.addEventListener('click', () => {
            document.getElementById('create-card-modal').classList.add('hidden');
        });

        document.getElementById('create-card-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createFlashcard();
        });

        document.getElementById('show-answer-btn')?.addEventListener('click', () => {
            this.showAnswer();
        });

        document.querySelectorAll('.rating-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const rating = parseInt(e.target.dataset.rating);
                this.rateCard(rating);
            });
        });
    }

    setupMemoryPalaceListeners() {
        document.getElementById('create-palace-btn')?.addEventListener('click', () => {
            document.getElementById('create-palace-modal').classList.remove('hidden');
        });

        document.getElementById('close-palace-modal')?.addEventListener('click', () => {
            document.getElementById('create-palace-modal').classList.add('hidden');
        });

        document.getElementById('cancel-palace')?.addEventListener('click', () => {
            document.getElementById('create-palace-modal').classList.add('hidden');
        });

        document.getElementById('create-palace-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createMemoryPalace();
        });
    }

    setupSpeakingLabListeners() {
        document.getElementById('record-btn')?.addEventListener('click', () => {
            this.toggleRecording();
        });

        document.getElementById('stop-btn')?.addEventListener('click', () => {
            this.stopRecording();
        });

        document.getElementById('speak-normal')?.addEventListener('click', () => {
            this.speakText(false);
        });

        document.getElementById('speak-slow')?.addEventListener('click', () => {
            this.speakText(true);
        });
    }

    setupSettingsListeners() {
        document.getElementById('daily-goal')?.addEventListener('change', (e) => {
            this.updateSetting('dailyGoal', parseInt(e.target.value));
        });

        document.getElementById('default-session')?.addEventListener('change', (e) => {
            this.updateSetting('defaultSession', e.target.value);
        });

        document.getElementById('todoist-token')?.addEventListener('change', (e) => {
            this.updateSetting('todoistToken', e.target.value);
            this.todoistToken = e.target.value;
        });

        document.getElementById('auto-sync-todoist')?.addEventListener('change', (e) => {
            this.updateSetting('autoSyncTodoist', e.target.checked);
        });

        document.getElementById('test-todoist')?.addEventListener('click', () => {
            this.testTodoistConnection();
        });

        document.getElementById('export-data')?.addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('reset-data')?.addEventListener('click', () => {
            this.resetData();
        });
    }

    loadPage(pageName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.page === pageName);
        });

        // Update pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.toggle('active', page.id === `${pageName}-page`);
        });

        this.currentPage = pageName;

        // Load page-specific content
        switch (pageName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'focus-timer':
                this.loadFocusTimer();
                break;
            case 'tasks':
                this.loadTasks();
                break;
            case 'flashcards':
                this.loadFlashcards();
                break;
            case 'memory-palace':
                this.loadMemoryPalaces();
                break;
            case 'progress':
                this.updateProgress();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }

    updateDashboard() {
        // Update current date
        const now = new Date();
        document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Update stats
        const flashcards = this.getFlashcards();
        const progress = this.getProgress();
        
        const dueCards = flashcards.filter(card => this.isCardDue(card)).length;
        document.getElementById('due-cards-count').textContent = dueCards;
        document.getElementById('active-tasks-count').textContent = this.todoistTasks.filter(t => !t.is_completed).length;
        document.getElementById('study-streak').textContent = progress.studyStreak || 0;
        document.getElementById('study-time').textContent = Math.round(progress.todayFocusTime || 0);

        // Update focus suggestions
        this.updateFocusSuggestions();
        
        // Update tasks preview
        this.updateTasksPreview();
    }

    updateFocusSuggestions() {
        const focusModes = JSON.parse(localStorage.getItem('neurolearn_focus_modes') || '[]');
        const container = document.getElementById('focus-suggestions');
        
        container.innerHTML = focusModes.slice(0, 3).map(mode => `
            <div class="focus-card glass-card" data-mode="${mode.id}">
                <div class="focus-icon">${mode.icon}</div>
                <h4>${mode.name}</h4>
                <p>${mode.description}</p>
                <div class="focus-duration">${mode.duration} minutes</div>
            </div>
        `).join('');
    }

    updateTasksPreview() {
        const container = document.getElementById('tasks-preview');
        const todayTasks = this.todoistTasks.filter(task => 
            !task.is_completed && this.isTaskDueToday(task)
        ).slice(0, 3);

        if (todayTasks.length === 0) {
            container.innerHTML = '<div class="loading-state">No tasks due today. Great job staying on top of things! 🎉</div>';
            return;
        }

        container.innerHTML = todayTasks.map(task => `
            <div class="task-preview">
                <div class="task-title">${task.content}</div>
                <div class="task-project">${task.project_name || 'Inbox'}</div>
            </div>
        `).join('');
    }

    loadFocusTimer() {
        const focusModes = JSON.parse(localStorage.getItem('neurolearn_focus_modes') || '[]');
        const container = document.getElementById('timer-modes').querySelector('.modes-grid');
        
        container.innerHTML = focusModes.map(mode => `
            <div class="mode-card glass-card" data-mode="${mode.id}">
                <div class="mode-icon" style="color: ${mode.color}">${mode.icon}</div>
                <div class="mode-name">${mode.name}</div>
                <div class="mode-duration">${mode.duration} minutes</div>
                <div class="mode-description">${mode.description}</div>
            </div>
        `).join('');

        // Add click listeners for mode selection
        container.querySelectorAll('.mode-card').forEach(card => {
            card.addEventListener('click', () => {
                const modeId = card.dataset.mode;
                this.selectTimerMode(modeId);
            });
        });

        // Update F.A.S.T. techniques display
        this.updateFastTechniques();
    }

    selectTimerMode(modeId) {
        const modes = JSON.parse(localStorage.getItem('neurolearn_focus_modes') || '[]');
        const selectedMode = modes.find(m => m.id === modeId);
        
        if (!selectedMode) return;

        // Update UI
        document.querySelectorAll('.mode-card').forEach(card => {
            card.classList.toggle('selected', card.dataset.mode === modeId);
        });

        // Start timer
        this.startFocusTimer(selectedMode);
    }

    startFocusTimer(mode) {
        this.activeTimerMode = mode;
        this.currentTimer = {
            totalTime: mode.duration * 60, // Convert to seconds
            remainingTime: mode.duration * 60,
            isRunning: true,
            isPaused: false,
            startTime: Date.now()
        };

        // Hide mode selection, show active timer
        document.getElementById('timer-modes').classList.add('hidden');
        document.getElementById('active-timer').classList.remove('hidden');

        // Initialize timer display
        document.getElementById('active-mode-name').textContent = mode.name;
        document.getElementById('timer-phase').textContent = 'Focus Time';
        
        // Start timer interval
        this.timerInterval = setInterval(() => {
            this.updateTimerDisplay();
        }, 1000);

        // Show sound waves
        this.startSoundWaves();

        // Update F.A.S.T. techniques for this mode
        this.showFastTechniquesForMode(mode);

        // Record session start
        this.recordSessionStart(mode);
    }

    updateTimerDisplay() {
        if (!this.currentTimer || this.currentTimer.isPaused) return;

        this.currentTimer.remainingTime--;
        
        if (this.currentTimer.remainingTime <= 0) {
            this.completeTimer();
            return;
        }

        const minutes = Math.floor(this.currentTimer.remainingTime / 60);
        const seconds = this.currentTimer.remainingTime % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('timer-time').textContent = timeString;

        // Update progress circle
        const progress = (this.currentTimer.totalTime - this.currentTimer.remainingTime) / this.currentTimer.totalTime;
        const circumference = 2 * Math.PI * 140;
        const offset = circumference - (progress * circumference);
        document.getElementById('progress-circle').style.strokeDashoffset = offset;
    }

    toggleTimer() {
        if (!this.currentTimer) return;

        this.currentTimer.isPaused = !this.currentTimer.isPaused;
        const pauseBtn = document.getElementById('pause-timer');
        
        if (this.currentTimer.isPaused) {
            pauseBtn.textContent = '▶️ Resume';
            this.stopSoundWaves();
        } else {
            pauseBtn.textContent = '⏸️ Pause';
            this.startSoundWaves();
        }
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.currentTimer = null;
        this.activeTimerMode = null;
        
        this.stopSoundWaves();
        this.resetTimerUI();
    }

    completeTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }

        this.stopSoundWaves();
        
        // Record completed session
        this.recordSessionComplete();
        
        // Show completion notification
        this.showTimerComplete();
        
        // Auto-sync to Todoist if enabled
        const settings = this.getSettings();
        if (settings.autoSyncTodoist) {
            this.syncSessionToTodoist();
        }

        // Reset UI after delay
        setTimeout(() => {
            this.resetTimerUI();
        }, 3000);
    }

    finishSessionEarly() {
        if (!this.currentTimer) return;
        
        const completedTime = this.currentTimer.totalTime - this.currentTimer.remainingTime;
        if (completedTime < 300) { // Less than 5 minutes
            alert('Please focus for at least 5 minutes before finishing early.');
            return;
        }

        this.recordSessionComplete(true);
        this.stopTimer();
        alert(`Great job! You completed ${Math.round(completedTime / 60)} minutes of focused work.`);
    }

    resetTimerUI() {
        document.getElementById('timer-modes').classList.remove('hidden');
        document.getElementById('active-timer').classList.add('hidden');
        document.querySelectorAll('.mode-card').forEach(card => {
            card.classList.remove('selected');
        });
    }

    startSoundWaves() {
        document.querySelectorAll('.wave').forEach(wave => {
            wave.style.animationPlayState = 'running';
        });
    }

    stopSoundWaves() {
        document.querySelectorAll('.wave').forEach(wave => {
            wave.style.animationPlayState = 'paused';
        });
    }

    showTimerComplete() {
        document.getElementById('timer-phase').textContent = '🎉 Session Complete!';
        document.getElementById('timer-time').textContent = '00:00';
        
        // Flash completion effect
        const timerDisplay = document.querySelector('.timer-display');
        timerDisplay.style.animation = 'pulse 0.5s ease-in-out 3';
    }

    updateFastTechniques() {
        const fastFramework = JSON.parse(localStorage.getItem('neurolearn_fast_framework') || '{}');
        const container = document.getElementById('fast-techniques');
        
        container.innerHTML = Object.entries(fastFramework).map(([key, data]) => `
            <div class="fast-technique glass-card">
                <h4>${data.title}</h4>
                <p>${data.description}</p>
                <ul>
                    ${data.techniques.map(technique => `<li>${technique}</li>`).join('')}
                </ul>
            </div>
        `).join('');
    }

    showFastTechniquesForMode(mode) {
        const fastFramework = JSON.parse(localStorage.getItem('neurolearn_fast_framework') || '{}');
        const container = document.getElementById('fast-techniques');
        
        const relevantTechniques = mode.fastTechniques || [];
        
        container.innerHTML = relevantTechniques.map(key => {
            const data = fastFramework[key];
            if (!data) return '';
            
            return `
                <div class="fast-technique glass-card">
                    <h4>${data.title}</h4>
                    <p>${data.description}</p>
                    <ul>
                        ${data.techniques.map(technique => `<li>${technique}</li>`).join('')}
                    </ul>
                </div>
            `;
        }).join('');
    }

    // Todoist Integration
    async syncTodoistTasks() {
        try {
            const response = await fetch('https://api.todoist.com/rest/v2/tasks', {
                headers: {
                    'Authorization': `Bearer ${this.todoistToken}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to sync with Todoist');
            }

            const tasks = await response.json();
            this.todoistTasks = tasks;
            
            // Store tasks locally
            localStorage.setItem('neurolearn_todoist_tasks', JSON.stringify(tasks));
            
            // Update UI if on tasks page
            if (this.currentPage === 'tasks') {
                this.loadTasks();
            }
            
            this.updateTasksPreview();
            
        } catch (error) {
            console.error('Todoist sync error:', error);
            // Load cached tasks
            this.todoistTasks = JSON.parse(localStorage.getItem('neurolearn_todoist_tasks') || '[]');
        }
    }

    async syncSessionToTodoist() {
        if (!this.activeTimerMode || !this.todoistToken) return;

        try {
            const taskContent = `✅ Completed ${this.activeTimerMode.name} focus session (${this.activeTimerMode.duration} min)`;
            
            const response = await fetch('https://api.todoist.com/rest/v2/tasks', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.todoistToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    content: taskContent,
                    project_id: null, // Will go to Inbox
                    due_string: 'today'
                })
            });

            if (response.ok) {
                const newTask = await response.json();
                
                // Mark task as completed immediately
                await fetch(`https://api.todoist.com/rest/v2/tasks/${newTask.id}/close`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.todoistToken}`
                    }
                });
                
                console.log('Session synced to Todoist successfully');
            }
        } catch (error) {
            console.error('Failed to sync session to Todoist:', error);
        }
    }

    async testTodoistConnection() {
        const token = document.getElementById('todoist-token').value || this.todoistToken;
        
        try {
            const response = await fetch('https://api.todoist.com/rest/v2/projects', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                alert('✅ Todoist connection successful!');
                this.todoistToken = token;
                this.updateSetting('todoistToken', token);
            } else {
                alert('❌ Connection failed. Please check your API token.');
            }
        } catch (error) {
            alert('❌ Connection failed. Please check your internet connection and API token.');
        }
    }

    loadTasks() {
        const categories = JSON.parse(localStorage.getItem('neurolearn_task_categories') || '[]');
        
        // Update category filters
        const filtersContainer = document.getElementById('category-filters');
        filtersContainer.innerHTML = `
            <button class="filter-btn active" data-category="all">All</button>
            ${categories.map(cat => `
                <button class="filter-btn" data-category="${cat.name.toLowerCase()}" style="color: ${cat.color}">
                    ${cat.icon} ${cat.name}
                </button>
            `).join('')}
        `;

        // Add filter listeners
        filtersContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                this.filterTasks(category);
                
                // Update active filter
                filtersContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        // Load tasks
        this.displayTasks(this.todoistTasks);
        this.updateTaskStats();
    }

    filterTasks(category) {
        let filteredTasks = this.todoistTasks;
        
        if (category !== 'all') {
            filteredTasks = this.todoistTasks.filter(task => 
                task.content.toLowerCase().includes(category) ||
                (task.labels && task.labels.some(label => label.toLowerCase().includes(category)))
            );
        }
        
        this.displayTasks(filteredTasks);
    }

    displayTasks(tasks) {
        const container = document.getElementById('tasks-grid');
        const categories = JSON.parse(localStorage.getItem('neurolearn_task_categories') || '[]');
        
        if (tasks.length === 0) {
            container.innerHTML = '<div class="loading-state">No tasks found. Create some tasks in Todoist to see them here!</div>';
            return;
        }

        container.innerHTML = tasks.slice(0, 20).map(task => {
            const category = this.categorizeTask(task);
            const categoryData = categories.find(c => c.name.toLowerCase() === category) || categories[0];
            
            return `
                <div class="task-card glass-card" data-task-id="${task.id}">
                    <div class="task-header">
                        <div class="task-category-badge" style="background: ${categoryData.color}20; color: ${categoryData.color}">
                            ${categoryData.icon} ${categoryData.name}
                        </div>
                        <div class="task-priority priority-${task.priority}">
                            ${'●'.repeat(task.priority)}
                        </div>
                    </div>
                    <div class="task-title">${task.content}</div>
                    <div class="task-meta">
                        <span class="task-project">${task.project_name || 'Inbox'}</span>
                        <span class="task-due">${this.formatDueDate(task.due)}</span>
                    </div>
                    <div class="task-actions">
                        <button class="btn btn--sm btn--primary" onclick="neuroLearnApp.completeTask('${task.id}')">
                            Complete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    categorizeTask(task) {
        const content = task.content.toLowerCase();
        const categories = JSON.parse(localStorage.getItem('neurolearn_task_categories') || '[]');
        
        for (const category of categories) {
            const keywords = category.name.toLowerCase();
            if (content.includes(keywords) || content.includes(keywords.slice(0, -1))) {
                return category.name.toLowerCase();
            }
        }
        
        return 'study'; // default category
    }

    formatDueDate(due) {
        if (!due || !due.date) return '';
        
        const dueDate = new Date(due.date);
        const today = new Date();
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Tomorrow';
        if (diffDays === -1) return 'Yesterday';
        if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
        if (diffDays < 7) return `${diffDays} days`;
        
        return dueDate.toLocaleDateString();
    }

    isTaskDueToday(task) {
        if (!task.due || !task.due.date) return false;
        const dueDate = new Date(task.due.date);
        const today = new Date();
        return dueDate.toDateString() === today.toDateString();
    }

    updateTaskStats() {
        const today = new Date().toDateString();
        const completedToday = this.todoistTasks.filter(task => 
            task.is_completed && task.completed_at && 
            new Date(task.completed_at).toDateString() === today
        ).length;
        
        const pendingTasks = this.todoistTasks.filter(task => !task.is_completed).length;
        
        // Simple weekly progress calculation
        const weeklyProgress = Math.min(100, Math.round((completedToday / 5) * 100));
        
        document.getElementById('completed-today').textContent = completedToday;
        document.getElementById('pending-tasks').textContent = pendingTasks;
        document.getElementById('weekly-completion').textContent = weeklyProgress + '%';
    }

    // Session Recording
    recordSessionStart(mode) {
        const sessions = JSON.parse(localStorage.getItem('neurolearn_focus_sessions') || '[]');
        const newSession = {
            id: Date.now(),
            mode: mode.id,
            modeName: mode.name,
            startTime: new Date().toISOString(),
            targetDuration: mode.duration,
            completed: false
        };
        
        sessions.push(newSession);
        localStorage.setItem('neurolearn_focus_sessions', JSON.stringify(sessions));
    }

    recordSessionComplete(early = false) {
        const sessions = JSON.parse(localStorage.getItem('neurolearn_focus_sessions') || '[]');
        const currentSession = sessions[sessions.length - 1];
        
        if (currentSession && !currentSession.completed) {
            currentSession.completed = true;
            currentSession.endTime = new Date().toISOString();
            currentSession.actualDuration = early ? 
                Math.round((this.currentTimer.totalTime - this.currentTimer.remainingTime) / 60) :
                currentSession.targetDuration;
            
            localStorage.setItem('neurolearn_focus_sessions', JSON.stringify(sessions));
            
            // Update progress
            this.updateFocusProgress(currentSession.actualDuration);
        }
    }

    updateFocusProgress(minutes) {
        const progress = this.getProgress();
        const today = new Date().toDateString();
        
        if (progress.lastStudyDate !== today) {
            progress.todayFocusTime = 0;
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            progress.studyStreak = progress.lastStudyDate === yesterday ? 
                (progress.studyStreak || 0) + 1 : 1;
        }
        
        progress.todayFocusTime = (progress.todayFocusTime || 0) + minutes;
        progress.totalFocusTime = (progress.totalFocusTime || 0) + minutes;
        progress.lastStudyDate = today;
        progress.completedSessions = (progress.completedSessions || 0) + 1;
        
        localStorage.setItem('neurolearn_progress', JSON.stringify(progress));
        
        // Update dashboard if visible
        if (this.currentPage === 'dashboard') {
            this.updateDashboard();
        }
    }

    // Continue with existing flashcard, memory palace, speaking lab, and utility methods...
    
    // Flashcard Methods
    getFlashcards() {
        return JSON.parse(localStorage.getItem('neurolearn_flashcards') || '[]');
    }

    saveFlashcards(flashcards) {
        localStorage.setItem('neurolearn_flashcards', JSON.stringify(flashcards));
    }

    createFlashcard() {
        const front = document.getElementById('card-front-input').value.trim();
        const back = document.getElementById('card-back-input').value.trim();
        const category = document.getElementById('card-category').value;

        if (!front || !back) return;

        const flashcards = this.getFlashcards();
        const newCard = {
            id: Date.now(),
            front,
            back,
            category,
            created: new Date().toISOString(),
            nextReview: new Date().toISOString(),
            interval: 1,
            easeFactor: 2.5,
            repetitions: 0
        };

        flashcards.push(newCard);
        this.saveFlashcards(flashcards);
        
        document.getElementById('create-card-modal').classList.add('hidden');
        document.getElementById('create-card-form').reset();
        this.loadFlashcards();
    }

    loadFlashcards() {
        const flashcards = this.getFlashcards();
        const container = document.getElementById('flashcards-list');
        
        if (flashcards.length === 0) {
            container.innerHTML = '<p>No flashcards created yet. Create your first card to get started!</p>';
            return;
        }

        container.innerHTML = flashcards.map(card => {
            const nextReviewDate = new Date(card.nextReview);
            const isValidDate = !isNaN(nextReviewDate.getTime());
            
            return `
                <div class="card-item glass-card" data-id="${card.id}">
                    <div class="card-item-header">
                        <span class="card-category">${card.category || 'general'}</span>
                    </div>
                    <div class="card-item-content">
                        <div class="card-front-preview">${card.front}</div>
                        <div class="card-back-preview">${card.back}</div>
                    </div>
                    <div class="card-item-footer">
                        <span>Next review: ${isValidDate ? nextReviewDate.toLocaleDateString() : 'Today'}</span>
                        <span>Repetitions: ${card.repetitions || 0}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    startStudySession() {
        const flashcards = this.getFlashcards();
        this.sessionCards = flashcards.filter(card => this.isCardDue(card));
        
        if (this.sessionCards.length === 0) {
            alert('No cards are due for review right now! Try creating some new cards or wait for existing cards to become due.');
            return;
        }

        this.currentCardIndex = 0;
        document.getElementById('cards-list-view').classList.add('hidden');
        document.getElementById('study-view').classList.remove('hidden');
        this.showCurrentCard();
    }

    isCardDue(card) {
        if (!card.nextReview) return true;
        const reviewDate = new Date(card.nextReview);
        return isNaN(reviewDate.getTime()) || reviewDate <= new Date();
    }

    showCurrentCard() {
        if (this.currentCardIndex >= this.sessionCards.length) {
            this.finishStudySession();
            return;
        }

        const card = this.sessionCards[this.currentCardIndex];
        document.getElementById('card-front').textContent = card.front;
        document.getElementById('card-back').textContent = card.back;
        
        document.getElementById('card-front').classList.remove('hidden');
        document.getElementById('card-back').classList.add('hidden');
        document.getElementById('show-answer-btn').classList.remove('hidden');
        document.getElementById('rating-buttons').classList.add('hidden');

        // Update progress
        document.getElementById('current-card-num').textContent = this.currentCardIndex + 1;
        document.getElementById('total-cards').textContent = this.sessionCards.length;
        
        const progress = ((this.currentCardIndex) / this.sessionCards.length) * 100;
        document.getElementById('study-progress').style.width = progress + '%';
    }

    showAnswer() {
        document.getElementById('card-front').classList.add('hidden');
        document.getElementById('card-back').classList.remove('hidden');
        document.getElementById('show-answer-btn').classList.add('hidden');
        document.getElementById('rating-buttons').classList.remove('hidden');
    }

    rateCard(rating) {
        const card = this.sessionCards[this.currentCardIndex];
        this.updateCardSRS(card, rating);
        
        this.currentCardIndex++;
        this.showCurrentCard();
    }

    updateCardSRS(card, rating) {
        // Enhanced SRS algorithm
        if (rating < 3) {
            card.repetitions = 0;
            card.interval = 1;
        } else {
            if (card.repetitions === 0) {
                card.interval = 1;
            } else if (card.repetitions === 1) {
                card.interval = 6;
            } else {
                card.interval = Math.round(card.interval * card.easeFactor);
            }
            card.repetitions++;
        }

        // Update ease factor
        card.easeFactor = Math.max(1.3, card.easeFactor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02)));

        // Set next review date
        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + card.interval);
        card.nextReview = nextReview.toISOString();

        // Save updated cards
        const flashcards = this.getFlashcards();
        const cardIndex = flashcards.findIndex(c => c.id === card.id);
        if (cardIndex !== -1) {
            flashcards[cardIndex] = card;
            this.saveFlashcards(flashcards);
        }
    }

    finishStudySession() {
        document.getElementById('study-view').classList.add('hidden');
        document.getElementById('cards-list-view').classList.remove('hidden');
        
        // Update progress
        this.updateFocusProgress(this.sessionCards.length * 2); // 2 minutes per card average
        
        alert(`Great job! You reviewed ${this.sessionCards.length} cards. Keep up the great work!`);
        this.updateDashboard();
    }

    // Memory Palace, Speaking Lab, Progress, Settings methods...
    // (Including existing methods from previous implementation)

    loadMemoryPalaces() {
        const palaces = JSON.parse(localStorage.getItem('neurolearn_palaces') || '[]');
        const container = document.getElementById('palace-container');
        
        if (palaces.length === 0) {
            container.innerHTML = `
                <div class="palace-list">
                    <p>No memory palaces created yet. Create your first palace to get started with this powerful memorization technique!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="palace-list">
                ${palaces.map(palace => `
                    <div class="palace-card glass-card" data-id="${palace.id}">
                        <h3>🏰 ${palace.name}</h3>
                        <p>${palace.description || 'No description provided'}</p>
                        <div class="palace-meta">
                            <span>${palace.loci ? palace.loci.length : 0} locations</span>
                            <span>Created ${new Date(palace.created).toLocaleDateString()}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    createMemoryPalace() {
        const name = document.getElementById('palace-name').value.trim();
        const description = document.getElementById('palace-description').value.trim();

        if (!name) return;

        const palaces = JSON.parse(localStorage.getItem('neurolearn_palaces') || '[]');
        const newPalace = {
            id: Date.now(),
            name,
            description,
            created: new Date().toISOString(),
            loci: []
        };

        palaces.push(newPalace);
        localStorage.setItem('neurolearn_palaces', JSON.stringify(palaces));
        
        document.getElementById('create-palace-modal').classList.add('hidden');
        document.getElementById('create-palace-form').reset();
        this.loadMemoryPalaces();
    }

    // Speaking Lab Methods
    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.speechRecognition = new SpeechRecognition();
            this.speechRecognition.continuous = true;
            this.speechRecognition.interimResults = true;
            this.speechRecognition.lang = 'en-US';
            
            this.speechRecognition.onstart = () => {
                document.getElementById('recording-status').textContent = 'Recording... Speak now!';
            };
            
            this.speechRecognition.onresult = (event) => {
                let transcript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    transcript += event.results[i][0].transcript;
                }
                document.getElementById('transcript').textContent = transcript;
            };
            
            this.speechRecognition.onerror = (event) => {
                document.getElementById('recording-status').textContent = 'Error: ' + event.error;
                this.stopRecording();
            };
        }
    }

    toggleRecording() {
        if (!this.speechRecognition) {
            alert('Speech recognition is not supported in this browser. Please try Chrome or Edge.');
            return;
        }

        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }

    startRecording() {
        this.speechRecognition.start();
        this.isRecording = true;
        
        const recordBtn = document.getElementById('record-btn');
        recordBtn.textContent = '⏹️ Recording...';
        recordBtn.classList.add('recording');
    }

    stopRecording() {
        if (this.speechRecognition) {
            this.speechRecognition.stop();
        }
        
        this.isRecording = false;
        const recordBtn = document.getElementById('record-btn');
        recordBtn.textContent = '🎤 Start Recording';
        recordBtn.classList.remove('recording');
        document.getElementById('recording-status').textContent = '';
    }

    speakText(slow = false) {
        const text = document.getElementById('practice-text').value;
        if (!text) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = slow ? 0.5 : 1;
        this.speechSynthesis.speak(utterance);
    }

    // Progress and Settings
    updateProgress() {
        const progress = this.getProgress();
        const flashcards = this.getFlashcards();
        const insights = JSON.parse(localStorage.getItem('neurolearn_insights') || '[]');
        
        // Update progress cards
        const reviewedCards = flashcards.filter(card => card.repetitions > 0);
        const masteredCards = flashcards.filter(card => card.repetitions >= 3);
        const retentionRate = reviewedCards.length > 0 ? Math.round((masteredCards.length / reviewedCards.length) * 100) : 85;
        
        document.getElementById('retention-rate').textContent = retentionRate + '%';
        document.getElementById('mastered-cards').textContent = masteredCards.length;
        document.getElementById('weekly-progress').textContent = '78%'; // Placeholder
        document.getElementById('fast-score').textContent = progress.fastScore || '8.4';

        // Load insights
        const insightsContainer = document.getElementById('insights-list');
        insightsContainer.innerHTML = insights.slice(0, 5).map(insight => `
            <div class="insight-item">
                <div class="activity-icon">💡</div>
                <div class="activity-content">
                    <div class="activity-title">${insight}</div>
                </div>
            </div>
        `).join('');
    }

    loadSettings() {
        const settings = this.getSettings();
        document.getElementById('daily-goal').value = settings.dailyGoal || 60;
        document.getElementById('default-session').value = settings.defaultSession || 'pomodoro';
        document.getElementById('todoist-token').value = settings.todoistToken || '';
        document.getElementById('auto-sync-todoist').checked = settings.autoSyncTodoist !== false;
        document.getElementById('study-reminders').checked = settings.studyReminders !== false;
        document.getElementById('review-notifications').checked = settings.reviewNotifications !== false;
        document.getElementById('break-notifications').checked = settings.breakNotifications !== false;
    }

    // Utility Methods
    getProgress() {
        return JSON.parse(localStorage.getItem('neurolearn_progress') || '{}');
    }

    getSettings() {
        return JSON.parse(localStorage.getItem('neurolearn_settings') || '{}');
    }

    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        localStorage.setItem('neurolearn_settings', JSON.stringify(settings));
    }

    exportData() {
        const data = {
            flashcards: this.getFlashcards(),
            palaces: JSON.parse(localStorage.getItem('neurolearn_palaces') || '[]'),
            focusSessions: JSON.parse(localStorage.getItem('neurolearn_focus_sessions') || '[]'),
            progress: this.getProgress(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neurolearn_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    resetData() {
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            localStorage.clear();
            alert('All data has been reset. The page will now reload.');
            location.reload();
        }
    }

    startFocusSession(modeId) {
        this.loadPage('focus-timer');
        setTimeout(() => {
            this.selectTimerMode(modeId);
        }, 100);
    }

    showFastTechniques(fastType) {
        const fastFramework = JSON.parse(localStorage.getItem('neurolearn_fast_framework') || '{}');
        const data = fastFramework[fastType];
        
        if (data) {
            alert(`${data.title}\n\n${data.description}\n\nTechniques:\n• ${data.techniques.join('\n• ')}`);
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.neuroLearnApp = new NeuroLearnApp();
});