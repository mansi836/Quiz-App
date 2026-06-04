import { describe, test, expect, beforeEach } from 'vitest';
import { saveQuiz, loadQuizzes, deleteQuiz } from '../src/js/utils/storage.js';

// Mock LocalStorage
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  clear() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
}

global.localStorage = new LocalStorageMock();

describe('Storage Utilities Tests', () => {
  const STORAGE_KEY = 'test_quizzes';

  beforeEach(() => {
    localStorage.clear();
  });

  test('loadQuizzes returns empty array if nothing is stored', () => {
    expect(loadQuizzes(STORAGE_KEY)).toEqual([]);
  });

  test('saveQuiz appends a quiz to localStorage', () => {
    const quiz = { title: 'JS Basics', questions: [] };
    const success = saveQuiz(STORAGE_KEY, quiz);
    
    expect(success).toBe(true);
    
    const loaded = loadQuizzes(STORAGE_KEY);
    expect(loaded.length).toBe(1);
    expect(loaded[0].title).toBe('JS Basics');
    expect(loaded[0].id).toBeDefined();
    expect(loaded[0].createdAt).toBeDefined();
  });

  test('deleteQuiz removes the quiz by id', () => {
    // Add two items
    saveQuiz(STORAGE_KEY, { title: 'Quiz A' });
    saveQuiz(STORAGE_KEY, { title: 'Quiz B' });

    const initial = loadQuizzes(STORAGE_KEY);
    expect(initial.length).toBe(2);

    const deleteId = initial[0].id;
    const success = deleteQuiz(STORAGE_KEY, deleteId);
    expect(success).toBe(true);

    const remaining = loadQuizzes(STORAGE_KEY);
    expect(remaining.length).toBe(1);
    expect(remaining[0].id).not.toBe(deleteId);
  });
});
