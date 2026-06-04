import { loadQuizzes, saveQuiz, deleteQuiz } from './utils/storage.js';

const STORAGE_KEY = 'quiz_quest_custom_decks';

// Initial preloaded custom quiz so the creator tab shows an example immediately!
const DEMO_QUIZ = {
  title: '👾 Web Dev Trivia',
  id: 'demo_quiz_1',
  questions: [
    {
      questionText: 'Which HTML5 element is used to display interactive drawing vectors or graphics?',
      correctAnswer: '<canvas>',
      incorrectAnswers: ['<svg>', '<paint>', '<draw>']
    },
    {
      questionText: 'What is the default layout direction of items inside a CSS Flexbox container?',
      correctAnswer: 'row',
      incorrectAnswers: ['column', 'grid', 'horizontal']
    },
    {
      questionText: 'Which JS function schedules a callback to run right before the next browser repaint?',
      correctAnswer: 'requestAnimationFrame',
      incorrectAnswers: ['setTimeout', 'setInterval', 'requestIdleCallback']
    }
  ]
};

// Simple HTML entity decoder since OpenTrivia DB encodes text
function decodeHtml(html) {
  if (typeof document === 'undefined') return html; // fallback for tests
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

class QuizState {
  constructor() {
    this.currentScreen = 'setup'; // 'setup', 'game', 'creator', 'results'
    this.customQuizzes = loadQuizzes(STORAGE_KEY);
    
    // Add demo quiz if list is empty
    if (this.customQuizzes.length === 0) {
      this.customQuizzes = [DEMO_QUIZ];
      saveQuiz(STORAGE_KEY, DEMO_QUIZ);
    }

    // Active Game Stats
    this.activeQuizTitle = '';
    this.questions = [];
    this.currentQuestionIdx = 0;
    
    // Scorekeeping
    this.correctCount = 0;
    this.score = 0;
    
    // Timing
    this.questionTimeLimit = 15; // seconds per question
    this.elapsedSeconds = 0; // total elapsed time for correct answers
    this.listeners = [];
  }

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIdx] || null;
  }

  /**
   * Fetches questions from OpenTrivia DB.
   */
  async loadApiQuiz(category, difficulty) {
    let url = 'https://opentdb.com/api.php?amount=10&type=multiple';
    
    if (category && category !== 'any') {
      url += `&category=${category}`;
    }
    if (difficulty && difficulty !== 'any') {
      url += `&difficulty=${difficulty}`;
    }

    try {
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.response_code !== 0) {
        throw new Error('Failed to load questions from database');
      }

      this.activeQuizTitle = category === 'any' ? '🌐 Random Trivia' : '🌐 ' + data.results[0].category;
      this.questions = data.results.map(item => ({
        questionText: decodeHtml(item.question),
        correctAnswer: decodeHtml(item.correct_answer),
        incorrectAnswers: item.incorrect_answers.map(ans => decodeHtml(ans))
      }));

      this.startQuiz();
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  /**
   * Loads a custom saved quiz.
   */
  loadCustomQuiz(quizId) {
    const quiz = this.customQuizzes.find(q => q.id === quizId);
    if (!quiz) throw new Error('Quiz not found');

    this.activeQuizTitle = quiz.title;
    this.questions = quiz.questions;
    
    this.startQuiz();
  }

  startQuiz() {
    this.currentQuestionIdx = 0;
    this.correctCount = 0;
    this.score = 0;
    this.elapsedSeconds = 0;
    this.currentScreen = 'game';
    this._notify();
  }

  nextQuestion() {
    if (this.currentQuestionIdx < this.questions.length - 1) {
      this.currentQuestionIdx++;
      this._notify();
      return true;
    } else {
      this.currentScreen = 'results';
      this._notify();
      return false;
    }
  }

  submitCustomQuiz(title, questions) {
    const success = saveQuiz(STORAGE_KEY, { title, questions });
    if (success) {
      this.customQuizzes = loadQuizzes(STORAGE_KEY);
      this.currentScreen = 'setup';
      this._notify();
    }
    return success;
  }

  deleteCustomQuiz(id) {
    const success = deleteQuiz(STORAGE_KEY, id);
    if (success) {
      this.customQuizzes = loadQuizzes(STORAGE_KEY);
      this._notify();
    }
    return success;
  }

  setScreen(screen) {
    this.currentScreen = screen;
    this._notify();
  }

  subscribe(callback) {
    this.listeners.push(callback);
    callback(this);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  _notify() {
    this.listeners.forEach(cb => cb(this));
  }
}

export const gameState = new QuizState();
