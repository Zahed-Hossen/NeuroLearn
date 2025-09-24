
// Simple SM2-based SRS Algorithm for NeuroLearn App
// Free implementation without external dependencies

class SRSCard {
  constructor(front, back, type = 'flashcard') {
    this.id = Date.now() + Math.random();
    this.front = front;
    this.back = back;
    this.type = type;
    this.easeFactor = 2.5;
    this.interval = 1;
    this.repetitions = 0;
    this.nextReview = new Date();
    this.created = new Date();
  }

  // Update card based on user response (1-5 scale)
  // 1 = blackout, 2 = incorrect, 3 = difficult, 4 = good, 5 = easy
  updateCard(quality) {
    if (quality < 3) {
      this.repetitions = 0;
      this.interval = 1;
    } else {
      if (this.repetitions === 0) {
        this.interval = 1;
      } else if (this.repetitions === 1) {
        this.interval = 6;
      } else {
        this.interval = Math.ceil(this.interval * this.easeFactor);
      }
      this.repetitions++;
    }

    // Update ease factor
    this.easeFactor = Math.max(1.3, this.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

    // Set next review date
    this.nextReview = new Date(Date.now() + this.interval * 24 * 60 * 60 * 1000);
  }

  isDue() {
    return new Date() >= this.nextReview;
  }
}

class SRSScheduler {
  constructor() {
    this.cards = [];
  }

  addCard(front, back, type = 'flashcard') {
    const card = new SRSCard(front, back, type);
    this.cards.push(card);
    return card;
  }

  getDueCards() {
    return this.cards.filter(card => card.isDue()).sort((a, b) => a.nextReview - b.nextReview);
  }

  getNewCards(limit = 10) {
    return this.cards.filter(card => card.repetitions === 0).slice(0, limit);
  }

  getSessionCards(maxCards = 20) {
    const dueCards = this.getDueCards();
    const newCards = this.getNewCards(Math.max(0, maxCards - dueCards.length));
    return [...dueCards, ...newCards].slice(0, maxCards);
  }

  getStats() {
    const total = this.cards.length;
    const due = this.getDueCards().length;
    const new_cards = this.cards.filter(card => card.repetitions === 0).length;
    const mature = this.cards.filter(card => card.repetitions >= 3).length;

    return {
      total,
      due,
      new: new_cards,
      mature,
      retention: total > 0 ? ((total - new_cards) / total * 100).toFixed(1) + '%' : '0%'
    };
  }
}

// Memory Palace Builder Class
class MemoryPalace {
  constructor(name, description) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.description = description;
    this.loci = [];
    this.created = new Date();
  }

  addLocus(order, location, cue, imageUrl = null, audioUrl = null) {
    const locus = {
      id: Date.now() + Math.random(),
      order,
      location,
      cue,
      imageUrl,
      audioUrl,
      associations: []
    };
    this.loci.push(locus);
    this.loci.sort((a, b) => a.order - b.order);
    return locus;
  }

  generateFlashcards() {
    return this.loci.map(locus => ({
      front: `${this.name} - Location ${locus.order}: ${locus.location}`,
      back: locus.cue,
      type: 'memory_palace',
      palaceId: this.id,
      locusId: locus.id
    }));
  }

  getWalkSequence() {
    return this.loci.map(locus => ({
      step: locus.order,
      location: locus.location,
      cue: locus.cue,
      image: locus.imageUrl
    }));
  }
}

// Daily Session Planner
class SessionPlanner {
  constructor() {
    this.sessions = [];
  }

  planDailySession(availableMinutes, srsScheduler, preferences = {}) {
    const session = {
      id: Date.now(),
      date: new Date(),
      totalMinutes: availableMinutes,
      modules: []
    };

    const stats = srsScheduler.getStats();

    // Allocate time based on priorities and available time
    if (availableMinutes >= 15 && stats.due > 0) {
      session.modules.push({
        type: 'flashcards',
        duration: Math.min(15, availableMinutes * 0.6),
        cards: srsScheduler.getDueCards().slice(0, 10),
        description: `Review ${Math.min(10, stats.due)} due cards`
      });
    }

    if (availableMinutes >= 30) {
      session.modules.push({
        type: 'memory_palace',
        duration: 10,
        description: 'Memory palace walk and practice'
      });
    }

    if (availableMinutes >= 45 && preferences.includeSpeaking) {
      session.modules.push({
        type: 'speaking_lab',
        duration: 15,
        description: 'Speaking practice with feedback'
      });
    }

    return session;
  }
}

// Habit Tracker
class HabitTracker {
  constructor() {
    this.habits = {
      studying: [],
      exercise: [],
      sleep: [],
      smoking: []
    };
  }

  logHabit(habitType, value, date = new Date()) {
    const entry = {
      date: date.toISOString().split('T')[0],
      value,
      timestamp: date
    };

    if (!this.habits[habitType]) {
      this.habits[habitType] = [];
    }

    this.habits[habitType].push(entry);
  }

  getStreak(habitType) {
    const entries = this.habits[habitType] || [];
    if (entries.length === 0) return 0;

    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let currentDate = new Date(today);

    for (const entry of entries) {
      const entryDate = entry.date;
      const expectedDate = currentDate.toISOString().split('T')[0];

      if (entryDate === expectedDate && entry.value > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  getWeeklyStats(habitType) {
    const entries = this.habits[habitType] || [];
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const recentEntries = entries.filter(entry => 
      new Date(entry.date) >= weekAgo
    );

    return {
      totalDays: recentEntries.length,
      averageValue: recentEntries.length > 0 ? 
        recentEntries.reduce((sum, entry) => sum + entry.value, 0) / recentEntries.length : 0,
      streak: this.getStreak(habitType)
    };
  }
}

// Export for use
window.NeuroLearnCore = {
  SRSCard,
  SRSScheduler,
  MemoryPalace,
  SessionPlanner,
  HabitTracker
};
