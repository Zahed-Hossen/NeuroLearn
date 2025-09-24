
# NeuroLearn - Quick Setup Instructions

## 🚀 Immediate Setup (5 minutes)

### Method 1: Direct Browser Use
1. **Download the web app** from the generated files
2. **Extract all files** to a folder on your computer  
3. **Open `index.html`** in Chrome, Firefox, or Safari
4. **Start learning immediately!** All features work offline

### Method 2: GitHub Pages Deployment
```bash
# 1. Create new repository on GitHub
# 2. Upload all app files
# 3. Go to Settings > Pages > Deploy from main branch
# 4. Access at: https://yourusername.github.io/neurolearn
```

### Method 3: Local Development Server
```bash
# If you want to make modifications:
# 1. Install a simple HTTP server
python -m http.server 8000
# or
npx http-server
# 2. Open http://localhost:8000
```

## 🔧 Customization Guide

### Adding Your Own Flashcards
```javascript
// Edit app.js or use the built-in card creator
const myCards = [
    {
        front: "Your Question",
        back: "Your Answer", 
        category: "your-subject"
    }
];
```

### Modifying SRS Parameters
```javascript
// In neurolearn_core.js, adjust these values:
class SRSCard {
    constructor(front, back, type = 'flashcard') {
        this.easeFactor = 2.5;  // Difficulty multiplier
        this.interval = 1;      // Initial interval in days
    }

    updateCard(quality) {
        // Customize scheduling logic here
    }
}
```

### Styling Changes
```css
/* Edit style.css for custom colors/fonts */
:root {
    --color-primary: #your-color;
    --font-family: 'Your Font', sans-serif;
}
```

## 📱 Mobile App Setup (PWA)

Add these files to make it installable on phones:

### manifest.json
```json
{
    "name": "NeuroLearn",
    "short_name": "NeuroLearn",
    "display": "standalone",
    "start_url": "/",
    "theme_color": "#2563eb",
    "background_color": "#ffffff",
    "icons": [
        {
            "src": "icon-192.png",
            "sizes": "192x192",
            "type": "image/png"
        }
    ]
}
```

### Service Worker (sw.js)
```javascript
// Cache app files for offline use
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open('neurolearn-v1').then((cache) => {
            return cache.addAll([
                '/',
                '/style.css',
                '/app.js',
                '/neurolearn_core.js'
            ]);
        })
    );
});
```

## 🔊 Speech Recognition Setup

### Browser Compatibility
- ✅ Chrome: Full support
- ✅ Edge: Full support  
- ⚠️ Firefox: Limited (requires flag)
- ✅ Safari: iOS 14.3+ only

### Enabling Speech in Firefox
1. Go to `about:config`
2. Set `media.webspeech.recognition.enable` to `true`
3. Set `media.webspeech.recognition.force_enable` to `true`

### Alternative Speech Solutions
```javascript
// For better cross-browser support, you can integrate:
// 1. Web Speech API Polyfill
// 2. MediaRecorder + Whisper API
// 3. Google Speech-to-Text API

// Example Whisper integration (paid but better)
async function transcribeWithWhisper(audioBlob) {
    const formData = new FormData();
    formData.append('file', audioBlob);
    formData.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer YOUR_API_KEY'
        },
        body: formData
    });

    return await response.json();
}
```

## ☁️ Cloud Sync Setup (Optional)

### Supabase Integration (Free Tier)
```javascript
// 1. Create account at supabase.com
// 2. Create new project
// 3. Add this to your app:

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://your-project.supabase.co'
const supabaseKey = 'your-anon-key'
const supabase = createClient(supabaseUrl, supabaseKey)

// Sync flashcards
async function syncFlashcards() {
    const { data, error } = await supabase
        .from('flashcards')
        .select('*')

    if (data) {
        localStorage.setItem('neurolearn_flashcards', JSON.stringify(data))
    }
}
```

### Database Schema (Supabase)
```sql
-- Create tables for cloud sync
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    front TEXT NOT NULL,
    back TEXT NOT NULL,
    category TEXT,
    ease_factor DECIMAL DEFAULT 2.5,
    interval INTEGER DEFAULT 1,
    repetitions INTEGER DEFAULT 0,
    next_review TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE memory_palaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name TEXT NOT NULL,
    description TEXT,
    loci JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 🎯 Study Schedule Integration

### Notion Integration
```javascript
// Connect with Notion API to sync study sessions
const NOTION_TOKEN = 'your_integration_token';
const DATABASE_ID = 'your_database_id';

async function logStudySession(session) {
    await fetch(`https://api.notion.com/v1/pages`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${NOTION_TOKEN}`,
            'Content-Type': 'application/json',
            'Notion-Version': '2022-06-28'
        },
        body: JSON.stringify({
            parent: { database_id: DATABASE_ID },
            properties: {
                "Session": { title: [{ text: { content: session.type } }] },
                "Duration": { number: session.duration },
                "Cards Reviewed": { number: session.cardsReviewed },
                "Date": { date: { start: session.date } }
            }
        })
    });
}
```

### Todoist Integration  
```javascript
// Add study tasks to Todoist
const TODOIST_TOKEN = 'your_api_token';

async function createStudyTask(task) {
    await fetch('https://api.todoist.com/rest/v2/tasks', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${TODOIST_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            content: `Study: ${task.description}`,
            due_string: 'today',
            labels: ['learning', 'neurolearn']
        })
    });
}
```

## 📊 Analytics & Insights

### Simple Analytics (Privacy-friendly)
```javascript
// Track learning patterns without external services
class LearningAnalytics {
    constructor() {
        this.sessions = JSON.parse(localStorage.getItem('learning_sessions') || '[]');
    }

    logSession(type, duration, cardsReviewed) {
        this.sessions.push({
            type,
            duration,
            cardsReviewed,
            date: new Date().toISOString(),
            accuracy: this.calculateAccuracy()
        });

        localStorage.setItem('learning_sessions', JSON.stringify(this.sessions));
    }

    getWeeklyReport() {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentSessions = this.sessions.filter(s => new Date(s.date) > weekAgo);

        return {
            totalSessions: recentSessions.length,
            totalMinutes: recentSessions.reduce((sum, s) => sum + s.duration, 0),
            averageAccuracy: recentSessions.reduce((sum, s) => sum + s.accuracy, 0) / recentSessions.length,
            mostActiveDay: this.getMostActiveDay(recentSessions)
        };
    }
}
```

## 🎨 Theme Customization

### Dark Mode
```css
/* Add to style.css */
@media (prefers-color-scheme: dark) {
    :root {
        --color-background: #1a1a1a;
        --color-surface: #2d2d2d;
        --color-text: #ffffff;
        --color-text-secondary: #b0b0b0;
    }
}

/* Manual dark mode toggle */
[data-theme="dark"] {
    --color-background: #1a1a1a;
    --color-surface: #2d2d2d;
    --color-text: #ffffff;
}
```

### Custom Fonts
```css
/* Import Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

:root {
    --font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

## 🔒 Security & Privacy

### Data Export/Import
```javascript
// Export all user data
function exportUserData() {
    const data = {
        flashcards: JSON.parse(localStorage.getItem('neurolearn_flashcards') || '[]'),
        palaces: JSON.parse(localStorage.getItem('memory_palaces') || '[]'),
        habits: JSON.parse(localStorage.getItem('habit_tracker') || '{}'),
        settings: JSON.parse(localStorage.getItem('user_settings') || '{}')
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurolearn-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
}

// Import user data
function importUserData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            localStorage.setItem('neurolearn_flashcards', JSON.stringify(data.flashcards || []));
            localStorage.setItem('memory_palaces', JSON.stringify(data.palaces || []));
            localStorage.setItem('habit_tracker', JSON.stringify(data.habits || {}));
            localStorage.setItem('user_settings', JSON.stringify(data.settings || {}));
            alert('Data imported successfully! Please refresh the page.');
        } catch (error) {
            alert('Invalid backup file format.');
        }
    };
    reader.readAsText(file);
}
```

## 🚀 Performance Optimization

### Lazy Loading
```javascript
// Only load modules when needed
class ModuleLoader {
    static async loadSpeechRecognition() {
        if (!this.speechModule) {
            const { SpeechRecognitionModule } = await import('./modules/speech.js');
            this.speechModule = new SpeechRecognitionModule();
        }
        return this.speechModule;
    }
}
```

### Memory Management
```javascript
// Clean up old sessions and optimize storage
function optimizeStorage() {
    // Keep only last 1000 sessions
    let sessions = JSON.parse(localStorage.getItem('learning_sessions') || '[]');
    if (sessions.length > 1000) {
        sessions = sessions.slice(-1000);
        localStorage.setItem('learning_sessions', JSON.stringify(sessions));
    }

    // Compress old flashcard data
    const cards = JSON.parse(localStorage.getItem('neurolearn_flashcards') || '[]');
    const compressed = cards.map(card => ({
        ...card,
        // Remove large properties from old cards
        audio: card.created < oneMonthAgo ? undefined : card.audio
    }));
    localStorage.setItem('neurolearn_flashcards', JSON.stringify(compressed));
}
```

## 🎯 Success Tips

### Effective Usage Patterns:
1. **Morning Review**: 15-20 minutes of due cards
2. **Lunch Break**: 10 minutes memory palace practice  
3. **Evening**: 15 minutes speaking + new card creation
4. **Weekly**: Review progress and adjust goals

### Habit Formation:
1. **Start Small**: 10 minutes daily for first week
2. **Consistency**: Same time each day
3. **Progress Tracking**: Visual streaks motivate
4. **Reward System**: Celebrate milestones

### Study Techniques:
1. **Active Recall**: Don't peek at answers
2. **Honest Rating**: Use full 1-5 difficulty scale  
3. **Vivid Imagery**: Make memory palaces memorable
4. **Spaced Practice**: Trust the algorithm timing

Your NeuroLearn app is now ready for production use! 🎉
