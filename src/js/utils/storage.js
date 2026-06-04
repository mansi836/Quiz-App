/**
 * QuizQuest Storage Utilities
 */

/**
 * Saves a custom quiz to the array of quizzes in localStorage.
 * @param {string} key - Storage key
 * @param {Object} quizConfig - Custom quiz configuration to save
 * @returns {boolean} Success status
 */
export function saveQuiz(key, quizConfig) {
  try {
    const existingQuizzes = loadQuizzes(key);
    
    // Add unique ID and timestamp
    const newQuiz = {
      ...quizConfig,
      id: 'quiz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };

    existingQuizzes.push(newQuiz);
    localStorage.setItem(key, JSON.stringify(existingQuizzes));
    return true;
  } catch (e) {
    console.error('Failed to save quiz to localStorage:', e);
    return false;
  }
}

/**
 * Loads all custom quizzes from localStorage.
 * @param {string} key - Storage key
 * @returns {Array} List of custom quizzes
 */
export function loadQuizzes(key) {
  try {
    const data = localStorage.getItem(key);
    if (!data) return [];
    
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load quizzes from localStorage:', e);
    return [];
  }
}

/**
 * Deletes a custom quiz by ID.
 * @param {string} key - Storage key
 * @param {string} quizId - ID of quiz to delete
 * @returns {boolean} Success status
 */
export function deleteQuiz(key, quizId) {
  try {
    const existingQuizzes = loadQuizzes(key);
    const filtered = existingQuizzes.filter(q => q.id !== quizId);
    localStorage.setItem(key, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error('Failed to delete quiz from localStorage:', e);
    return false;
  }
}
