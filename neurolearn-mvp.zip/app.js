// NeuroLearn App - Main Application Logic
class NeuroLearnApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.studySession = null;
        this.currentCardIndex = 0;
        this.sessionCards = [];
        this.speechRecognition = null;
        this.speechSynthesis = window.speechSynthesis;
        this.isRecording = false;
        
        // Initialize data structures
        this.initializeData();
        this.setupEventListeners();
        this.loadPage('dashboard');
        this.updateDashboard();
    }

    initializeData() {
        // Initialize default data if not exists
        if (!localStorage.getItem('neurolearn_flashcards')) {
            const now = new Date();
            const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            
            const sampleData = {
                "sampleFlashcards": [
                    {
                        "id": 1,
                        "front": "Spaced Repetition", 
                        "back": "A learning technique that incorporates increasing intervals of time between subsequent review of previously learned material", 
                        "category": "vocabulary",
                        "created": now.toISOString(),
                        "nextReview": tomorrow.toISOString(),
                        "interval": 1,
                        "easeFactor": 2.5,
                        "repetitions": 0
                    },
                    {
                        "id": 2,
                        "front": "Memory Palace", 
                        "back": "A mnemonic device that relies on spatial memory to recall information by associating it with specific locations", 
                        "category": "concept",
                        "created": now.toISOString(),
                        "nextReview": now.toISOString(),
                        "interval": 1,
                        "easeFactor": 2.5,
                        "repetitions": 0
                    },
                    {
                        "id": 3,
                        "front": "Hippocampus", 
                        "back": "Brain region crucial for memory formation and spatial navigation, shows increased activity during memory palace use", 
                        "category": "anatomy",
                        "created": now.toISOString(),
                        "nextReview": now.toISOString(),
                        "interval": 1,
                        "easeFactor": 2.5,
                        "repetitions": 0
                    }
                ],
                "habitCategories": [
                    {"name": "Study Minutes", "type": "number", "goal": 30, "unit": "minutes"},
                    {"name": "Exercise", "type": "boolean", "goal": 1, "unit": "session"},
                    {"name": "Sleep Hours", "type": "number", "goal": 8, "unit": "hours"},
                    {"name": "Smoke Free", "type": "boolean", "goal": 1, "unit": "day"}
                ],
                "sessionTypes": [
                    {"type": "flashcards", "name": "SRS Review", "description": "Review due flashcards using spaced repetition", "minTime": 10, "icon": "🃏"},
                    {"type": "memory_palace", "name": "Palace Walk", "description": "Create or practice memory palaces", "minTime": 15, "icon": "🏰"},
                    {"type": "speaking_lab", "name": "Speaking Practice", "description": "Record and improve pronunciation", "minTime": 10, "icon": "🎤"},
                    {"type": "micro_lesson", "name": "Quick Drill", "description": "Short learning exercises", "minTime": 5, "icon": "⚡"}
                ]
            };
            
            localStorage.setItem('neurolearn_flashcards', JSON.stringify(sampleData.sampleFlashcards));
            localStorage.setItem('neurolearn_habits', JSON.stringify(sampleData.habitCategories));
            localStorage.setItem('neurolearn_sessions', JSON.stringify(sampleData.sessionTypes));
            localStorage.setItem('neurolearn_palaces', JSON.stringify([]));
            localStorage.setItem('neurolearn_settings', JSON.stringify({
                dailyGoal: 30,
                sessionLength: 30,
                studyReminders: true,
                reviewNotifications: true
            }));
            localStorage.setItem('neurolearn_progress', JSON.stringify({
                studyStreak: 3,
                totalStudyTime: 180,
                todayStudyTime: 25,
                lastStudyDate: new Date().toDateString(),
                retentionRate: 85,
                masteredCards: 5
            }));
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

        // Dashboard session cards
        document.addEventListener('click', (e) => {
            if (e.target.closest('.session-card')) {
                const sessionType = e.target.closest('.session-card').dataset.type;
                this.startSession(sessionType);
            }
        });

        // Flashcards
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

        // Memory Palace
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

        // Speaking Lab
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

        // Settings
        document.getElementById('daily-goal')?.addEventListener('change', (e) => {
            this.updateSetting('dailyGoal', parseInt(e.target.value));
        });

        document.getElementById('session-length')?.addEventListener('change', (e) => {
            this.updateSetting('sessionLength', parseInt(e.target.value));
        });

        document.getElementById('study-reminders')?.addEventListener('change', (e) => {
            this.updateSetting('studyReminders', e.target.checked);
        });

        document.getElementById('review-notifications')?.addEventListener('change', (e) => {
            this.updateSetting('reviewNotifications', e.target.checked);
        });

        document.getElementById('export-data')?.addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('reset-data')?.addEventListener('click', () => {
            this.resetData();
        });

        // Initialize speech recognition
        this.initializeSpeechRecognition();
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
        document.getElementById('study-streak').textContent = progress.studyStreak || 0;
        document.getElementById('study-time').textContent = Math.round(progress.todayStudyTime || 0);
        
        const settings = this.getSettings();
        const goalProgress = Math.min(100, Math.round(((progress.todayStudyTime || 0) / (settings.dailyGoal || 30)) * 100));
        document.getElementById('daily-goal-progress').textContent = goalProgress + '%';

        // Update session suggestions
        this.updateSessionSuggestions();
        
        // Update habits tracker
        this.updateHabitsTracker();
    }

    updateSessionSuggestions() {
        const sessions = JSON.parse(localStorage.getItem('neurolearn_sessions') || '[]');
        const container = document.getElementById('session-suggestions');
        
        container.innerHTML = sessions.map(session => `
            <div class="session-card" data-type="${session.type}">
                <div class="session-icon">${session.icon}</div>
                <h4>${session.name}</h4>
                <p>${session.description}</p>
                <div class="session-time">${session.minTime}+ minutes</div>
            </div>
        `).join('');
    }

    updateHabitsTracker() {
        const habits = JSON.parse(localStorage.getItem('neurolearn_habits') || '[]');
        const container = document.getElementById('habits-tracker');
        const todayHabits = this.getTodayHabits();
        
        container.innerHTML = habits.map(habit => {
            const currentValue = todayHabits[habit.name] || (habit.type === 'number' ? 0 : false);
            return `
                <div class="habit-card">
                    <div class="habit-info">
                        <h4>${habit.name}</h4>
                        <p>Goal: ${habit.goal} ${habit.unit}</p>
                    </div>
                    <div class="habit-input">
                        ${habit.type === 'boolean' ? 
                            `<input type="checkbox" class="habit-checkbox" data-habit="${habit.name}" ${currentValue ? 'checked' : ''}>` :
                            `<input type="number" min="0" max="24" value="${currentValue}" data-habit="${habit.name}"> ${habit.unit}`
                        }
                    </div>
                </div>
            `;
        }).join('');

        // Add event listeners for habit inputs
        container.querySelectorAll('input').forEach(input => {
            input.addEventListener('change', (e) => {
                this.updateHabit(e.target.dataset.habit, e.target.type === 'checkbox' ? e.target.checked : parseFloat(e.target.value));
            });
        });
    }

    startSession(sessionType) {
        switch (sessionType) {
            case 'flashcards':
                this.loadPage('flashcards');
                setTimeout(() => this.startStudySession(), 100);
                break;
            case 'memory_palace':
                this.loadPage('memory-palace');
                break;
            case 'speaking_lab':
                this.loadPage('speaking-lab');
                break;
            case 'micro_lesson':
                this.loadPage('flashcards');
                break;
        }
    }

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
                <div class="card-item" data-id="${card.id}">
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
        // Simple SRS algorithm implementation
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
        this.updateStudyProgress(this.sessionCards.length * 2); // 2 minutes per card average
        
        alert(`Great job! You reviewed ${this.sessionCards.length} cards. Keep up the great work!`);
        this.updateDashboard();
    }

    // Memory Palace Methods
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
                ${palaces.map(palace => {
                    const createdDate = new Date(palace.created);
                    const isValidDate = !isNaN(createdDate.getTime());
                    
                    return `
                        <div class="palace-card" data-id="${palace.id}">
                            <h3>🏰 ${palace.name}</h3>
                            <p>${palace.description || 'No description provided'}</p>
                            <div class="palace-meta">
                                <span>${palace.loci ? palace.loci.length : 0} locations</span>
                                <span>Created ${isValidDate ? createdDate.toLocaleDateString() : 'recently'}</span>
                            </div>
                        </div>
                    `;
                }).join('')}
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
        alert(`Memory palace "${name}" created successfully!`);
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
                if (transcript.trim()) {
                    this.analyzeSpeech(transcript);
                }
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
        document.getElementById('stop-btn').disabled = false;
    }

    stopRecording() {
        if (this.speechRecognition) {
            this.speechRecognition.stop();
        }
        
        this.isRecording = false;
        const recordBtn = document.getElementById('record-btn');
        recordBtn.textContent = '🎤 Start Recording';
        recordBtn.classList.remove('recording');
        document.getElementById('stop-btn').disabled = true;
        document.getElementById('recording-status').textContent = '';
    }

    speakText(slow = false) {
        const text = document.getElementById('practice-text').value;
        if (!text) {
            alert('Please enter some text to practice pronunciation.');
            return;
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = slow ? 0.5 : 1;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        this.speechSynthesis.speak(utterance);
    }

    analyzeSpeech(transcript) {
        const feedback = document.getElementById('speaking-feedback');
        const words = transcript.toLowerCase().split(' ').filter(word => word.length > 0);
        const wordCount = words.length;
        const avgWordsPerMinute = wordCount > 0 ? Math.round(wordCount * 6) : 0; // Rough estimate based on 10-second samples

        feedback.innerHTML = `
            <h4>Speech Analysis:</h4>
            <p><strong>Word Count:</strong> ${wordCount}</p>
            <p><strong>Estimated WPM:</strong> ${avgWordsPerMinute}</p>
            <p><strong>Clarity:</strong> ${wordCount > 0 ? 'Good (successfully transcribed)' : 'Unclear'}</p>
            <p><strong>Suggestion:</strong> ${wordCount < 5 ? 'Try speaking more words to get better analysis.' : 'Great job! Keep practicing to improve fluency.'}</p>
        `;
    }

    // Progress Methods
    updateProgress() {
        const progress = this.getProgress();
        const flashcards = this.getFlashcards();
        
        // Calculate retention rate
        const reviewedCards = flashcards.filter(card => card.repetitions > 0);
        const masteredCards = flashcards.filter(card => card.repetitions >= 3 && card.easeFactor > 2.5);
        const retentionRate = reviewedCards.length > 0 ? Math.round((masteredCards.length / reviewedCards.length) * 100) : 85;
        
        document.getElementById('retention-rate').textContent = retentionRate + '%';
        document.getElementById('mastered-cards').textContent = masteredCards.length;
        
        // Calculate weekly progress (placeholder)
        const weeklyProgress = Math.min(100, Math.round(((progress.todayStudyTime || 0) * 7) / ((this.getSettings().dailyGoal || 30) * 7) * 100));
        document.getElementById('weekly-progress').textContent = weeklyProgress + '%';

        // Load recent activity
        this.loadRecentActivity();
    }

    loadRecentActivity() {
        const activities = [
            { icon: '🃏', title: 'Completed flashcard session', time: '2 hours ago' },
            { icon: '🏰', title: 'Created new memory palace', time: '1 day ago' },
            { icon: '🎤', title: 'Speaking practice session', time: '2 days ago' },
            { icon: '📚', title: 'Added 5 new flashcards', time: '3 days ago' },
            { icon: '🎯', title: 'Reached daily study goal', time: '4 days ago' }
        ];

        const container = document.getElementById('activity-log');
        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }

    // Settings Methods
    loadSettings() {
        const settings = this.getSettings();
        document.getElementById('daily-goal').value = settings.dailyGoal || 30;
        document.getElementById('session-length').value = settings.sessionLength || 30;
        document.getElementById('study-reminders').checked = settings.studyReminders !== false;
        document.getElementById('review-notifications').checked = settings.reviewNotifications !== false;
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

    // Utility Methods
    getProgress() {
        return JSON.parse(localStorage.getItem('neurolearn_progress') || '{}');
    }

    updateStudyProgress(minutes) {
        const progress = this.getProgress();
        const today = new Date().toDateString();
        
        if (progress.lastStudyDate !== today) {
            progress.todayStudyTime = 0;
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            progress.studyStreak = progress.lastStudyDate === yesterday ? 
                (progress.studyStreak || 0) + 1 : 1;
        }
        
        progress.todayStudyTime = (progress.todayStudyTime || 0) + minutes;
        progress.totalStudyTime = (progress.totalStudyTime || 0) + minutes;
        progress.lastStudyDate = today;
        
        localStorage.setItem('neurolearn_progress', JSON.stringify(progress));
    }

    getTodayHabits() {
        const today = new Date().toDateString();
        return JSON.parse(localStorage.getItem('neurolearn_habits_' + today) || '{}');
    }

    updateHabit(habitName, value) {
        const today = new Date().toDateString();
        const habits = this.getTodayHabits();
        habits[habitName] = value;
        localStorage.setItem('neurolearn_habits_' + today, JSON.stringify(habits));
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.neuroLearnApp = new NeuroLearnApp();
});