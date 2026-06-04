import { describe, test, expect } from 'vitest';
import { calculateScore, calculateRemainingProgress, evaluateAnswer } from '../src/js/utils/scoring.js';

describe('Scoring Utilities Tests', () => {

  describe('calculateScore', () => {
    test('returns zero if totalQuestions is zero or negative', () => {
      expect(calculateScore(3, 0, 10, 30)).toEqual({ baseScore: 0, timeBonus: 0, totalScore: 0 });
      expect(calculateScore(3, -1, 10, 30)).toEqual({ baseScore: 0, timeBonus: 0, totalScore: 0 });
    });

    test('calculates correct base score with no time bonus', () => {
      // 5 correct out of 10, took 50s out of 30s max (elapsed >= max) -> no bonus
      expect(calculateScore(5, 10, 50, 30)).toEqual({
        baseScore: 50,
        timeBonus: 0,
        totalScore: 50
      });
    });

    test('applies speed bonus when completed quickly', () => {
      // 10 correct out of 10, took 10s out of 40s max.
      // rawBonus = ((40 - 10)/40) * 15 = 0.75 * 15 = 11.25 -> rounded to 11.
      expect(calculateScore(10, 10, 10, 40)).toEqual({
        baseScore: 100,
        timeBonus: 11,
        totalScore: 111
      });
    });

    test('clips correctAnswers boundaries correctly', () => {
      expect(calculateScore(12, 10, 5, 20).baseScore).toBe(100);
      expect(calculateScore(-2, 10, 5, 20).baseScore).toBe(0);
    });
  });

  describe('calculateRemainingProgress', () => {
    test('returns 0 if totalLimit is zero or negative', () => {
      expect(calculateRemainingProgress(5, 0)).toBe(0);
      expect(calculateRemainingProgress(5, -10)).toBe(0);
    });

    test('calculates correct remaining percentage', () => {
      expect(calculateRemainingProgress(3, 10)).toBe(70);  // 7s left of 10s = 70%
      expect(calculateRemainingProgress(7.5, 10)).toBe(25); // 2.5s left of 10s = 25%
    });

    test('returns 0 if elapsed time exceeds limit', () => {
      expect(calculateRemainingProgress(12, 10)).toBe(0);
    });
  });

  describe('evaluateAnswer', () => {
    test('returns true for case-insensitive matching answers', () => {
      expect(evaluateAnswer('  Paris ', 'paris')).toBe(true);
      expect(evaluateAnswer('JavaScript', 'JAVASCRIPT  ')).toBe(true);
    });

    test('returns false for mismatched answers', () => {
      expect(evaluateAnswer('Rome', 'Paris')).toBe(false);
    });

    test('returns false if inputs are missing or empty', () => {
      expect(evaluateAnswer('', 'correct')).toBe(false);
      expect(evaluateAnswer('answer', null)).toBe(false);
    });
  });
});
