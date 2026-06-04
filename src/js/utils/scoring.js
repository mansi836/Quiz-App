/**
 * QuizQuest Scoring & Progress Utilities
 */

/**
 * Calculates the score including speed bonuses.
 * @param {number} correctAnswers - Count of correct answers
 * @param {number} totalQuestions - Total questions in the quiz
 * @param {number} elapsedSeconds - Total seconds spent on correct answers
 * @param {number} maxSeconds - Allowed seconds per question multiplied by total questions
 * @returns {Object} { baseScore, timeBonus, totalScore }
 */
export function calculateScore(correctAnswers, totalQuestions, elapsedSeconds, maxSeconds) {
  if (totalQuestions <= 0) {
    return { baseScore: 0, timeBonus: 0, totalScore: 0 };
  }

  const correctCount = Math.max(0, Math.min(correctAnswers, totalQuestions));
  const baseScore = Math.round((correctCount / totalQuestions) * 100);
  
  let timeBonus = 0;
  if (correctCount > 0 && elapsedSeconds < maxSeconds && maxSeconds > 0) {
    const rawBonus = ((maxSeconds - elapsedSeconds) / maxSeconds) * 15; // Max 15 points speed bonus
    timeBonus = Math.max(0, Math.round(rawBonus));
  }

  return {
    baseScore,
    timeBonus,
    totalScore: baseScore + timeBonus
  };
}

/**
 * Calculates remaining progress percentage for the progress timer bar.
 * @param {number} elapsed - Seconds elapsed
 * @param {number} totalLimit - Time limit in seconds
 * @returns {number} Percentage remaining (0 to 100)
 */
export function calculateRemainingProgress(elapsed, totalLimit) {
  if (totalLimit <= 0) return 0;
  const remaining = Math.max(0, totalLimit - elapsed);
  return parseFloat(((remaining / totalLimit) * 100).toFixed(1));
}

/**
 * Performs a sanitized check comparing the user's choice to the answer.
 * @param {string} selected - Selected answer option
 * @param {string} correct - Correct answer option
 * @returns {boolean} True if matching
 */
export function evaluateAnswer(selected, correct) {
  const cleanSelected = (selected || '').trim().toLowerCase();
  const cleanCorrect = (correct || '').trim().toLowerCase();
  
  if (!cleanSelected || !cleanCorrect) return false;
  return cleanSelected === cleanCorrect;
}
