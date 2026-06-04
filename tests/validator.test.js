import { describe, test, expect } from 'vitest';
import { validateQuizConfig } from '../src/js/utils/validator.js';

describe('Validation Utilities Tests', () => {

  const createValidQuestions = () => [
    { questionText: 'Q1', correctAnswer: 'A1', incorrectAnswers: ['W1', 'W2', 'W3'] },
    { questionText: 'Q2', correctAnswer: 'A2', incorrectAnswers: ['W1', 'W2', 'W3'] },
    { questionText: 'Q3', correctAnswer: 'A3', incorrectAnswers: ['W1', 'W2', 'W3'] }
  ];

  test('passes for fully valid configuration', () => {
    const result = validateQuizConfig('Science Quiz', createValidQuestions());
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test('fails if title is missing or empty', () => {
    const result = validateQuizConfig('', createValidQuestions());
    expect(result.isValid).toBe(false);
    expect(result.errors.title).toBe('Quiz title is required');
  });

  test('fails if title is too long', () => {
    const result = validateQuizConfig('a'.repeat(61), createValidQuestions());
    expect(result.isValid).toBe(false);
    expect(result.errors.title).toBe('Quiz title must be 60 characters or less');
  });

  test('fails if there are fewer than 3 questions', () => {
    const questions = [
      { questionText: 'Q1', correctAnswer: 'A1', incorrectAnswers: ['W1', 'W2', 'W3'] },
      { questionText: 'Q2', correctAnswer: 'A2', incorrectAnswers: ['W1', 'W2', 'W3'] }
    ];
    const result = validateQuizConfig('Short Quiz', questions);
    expect(result.isValid).toBe(false);
    expect(result.errors.questions).toBe('A quiz must contain at least 3 questions');
  });

  test('identifies problems in individual questions', () => {
    const questions = [
      { questionText: '', correctAnswer: 'A1', incorrectAnswers: ['W1', 'W2', 'W3'] }, // Missing prompt
      { questionText: 'Q2', correctAnswer: '', incorrectAnswers: ['W1', 'W2', 'W3'] }, // Missing answer
      { questionText: 'Q3', correctAnswer: 'A3', incorrectAnswers: ['W1', 'W2'] } // Wrong count
    ];
    
    const result = validateQuizConfig('Invalid Questions Quiz', questions);
    expect(result.isValid).toBe(false);
    expect(result.errors.questionList).toBeDefined();
    expect(result.errors.questionList.length).toBe(3);
    
    expect(result.errors.questionList[0].errors.questionText).toBe('Question prompt is required');
    expect(result.errors.questionList[1].errors.correctAnswer).toBe('Correct answer is required');
    expect(result.errors.questionList[2].errors.incorrectAnswers).toBe('You must provide exactly 3 incorrect answers');
  });
});
