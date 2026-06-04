/**
 * QuizQuest Validation Utilities
 */

/**
 * Validates a custom quiz definition.
 * @param {string} title - Title of the quiz
 * @param {Array} questions - Questions list
 * @returns {Object} { isValid, errors }
 */
export function validateQuizConfig(title, questions = []) {
  const errors = {};

  const cleanTitle = (title || '').trim();
  if (!cleanTitle) {
    errors.title = 'Quiz title is required';
  } else if (cleanTitle.length > 60) {
    errors.title = 'Quiz title must be 60 characters or less';
  }

  if (!Array.isArray(questions) || questions.length < 3) {
    errors.questions = 'A quiz must contain at least 3 questions';
  } else {
    const questionErrors = [];

    questions.forEach((q, idx) => {
      const qErrors = {};

      const cleanQText = (q.questionText || '').trim();
      if (!cleanQText) {
        qErrors.questionText = 'Question prompt is required';
      } else if (cleanQText.length > 150) {
        qErrors.questionText = 'Question prompt must be 150 characters or less';
      }

      const cleanCorrect = (q.correctAnswer || '').trim();
      if (!cleanCorrect) {
        qErrors.correctAnswer = 'Correct answer is required';
      } else if (cleanCorrect.length > 80) {
        qErrors.correctAnswer = 'Correct answer must be 80 characters or less';
      }

      if (!Array.isArray(q.incorrectAnswers) || q.incorrectAnswers.length !== 3) {
        qErrors.incorrectAnswers = 'You must provide exactly 3 incorrect answers';
      } else {
        const badAnswers = q.incorrectAnswers.map((ans, aIdx) => {
          const cleanAns = (ans || '').trim();
          if (!cleanAns) {
            return `Option ${aIdx + 1} is empty`;
          } else if (cleanAns.length > 80) {
            return `Option ${aIdx + 1} must be 80 characters or less`;
          }
          return null;
        }).filter(Boolean);

        if (badAnswers.length > 0) {
          qErrors.incorrectAnswers = badAnswers.join(', ');
        }
      }

      if (Object.keys(qErrors).length > 0) {
        questionErrors.push({ index: idx, errors: qErrors });
      }
    });

    if (questionErrors.length > 0) {
      errors.questionList = questionErrors;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
