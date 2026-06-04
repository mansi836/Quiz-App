import { gameState } from './state.js';
import { calculateScore, calculateRemainingProgress, evaluateAnswer } from './utils/scoring.js';
import { validateQuizConfig } from './utils/validator.js';
import confetti from 'canvas-confetti';

// ----------------------------------------------------
// DOM Elements Selection
// ----------------------------------------------------

// Screens
const screenSetup = document.getElementById('screen-setup');
const screenGame = document.getElementById('screen-game');
const screenCreator = document.getElementById('screen-creator');
const screenResults = document.getElementById('screen-results');

// Forms & Inputs
const setupApiForm = document.getElementById('setup-api-form');
const selectCategory = document.getElementById('setup-category');
const selectDifficulty = document.getElementById('setup-difficulty');
const customQuizzesList = document.getElementById('custom-quizzes-list');
const noCustomQuizzesEl = document.getElementById('no-custom-quizzes');

// Game Screen Widgets
const gameProgressText = document.getElementById('game-progress');
const gameScoreText = document.getElementById('game-current-score');
const timerBar = document.getElementById('timer-bar');
const questionCard = document.getElementById('question-card');
const questionText = document.getElementById('question-text');
const feedbackIcon = document.getElementById('feedback-icon');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackDesc = document.getElementById('feedback-desc');
const optionsGrid = document.getElementById('options-grid');
const nextQuestionBtn = document.getElementById('next-question-btn');

// Creator Screen Widgets
const creatorForm = document.getElementById('quiz-creator-form');
const creatorTitleInput = document.getElementById('creator-title');
const errCreatorTitle = document.getElementById('err-creator-title');
const questionsBuilderContainer = document.getElementById('questions-builder-container');
const creatorBackBtn = document.getElementById('creator-back-btn');
const gotoCreatorBtn = document.getElementById('goto-creator-btn');

// Results Screen Widgets
const resHeadline = document.getElementById('results-headline');
const resTotalScore = document.getElementById('results-total-score');
const resCorrectCount = document.getElementById('results-correct-count');
const resAccuracy = document.getElementById('results-accuracy');
const resSpeedBonus = document.getElementById('results-speed-bonus');
const resRetryBtn = document.getElementById('results-retry-btn');
const resHomeBtn = document.getElementById('results-home-btn');

// ----------------------------------------------------
// Global Interval Variables
// ----------------------------------------------------
let gameTimerInterval = null;
let currentQuestionTimeElapsed = 0; // ms
const TIMER_RESOLUTION_MS = 100; // tick every 100ms for smooth progress bar

// ----------------------------------------------------
// View Routing
// ----------------------------------------------------
function showScreen(screenName) {
  const screens = [screenSetup, screenGame, screenCreator, screenResults];
  screens.forEach(s => s.classList.add('hidden'));

  if (screenName === 'setup') screenSetup.classList.remove('hidden');
  else if (screenName === 'game') screenGame.classList.remove('hidden');
  else if (screenName === 'creator') screenCreator.classList.remove('hidden');
  else if (screenName === 'results') screenResults.classList.remove('hidden');
}

// ----------------------------------------------------
// Gameplay Mechanics
// ----------------------------------------------------

/**
 * Starts the countdown timer for the current question.
 */
function startQuestionTimer() {
  stopTimer();
  currentQuestionTimeElapsed = 0;
  timerBar.style.width = '100%';

  const limitSeconds = gameState.questionTimeLimit;
  const limitMs = limitSeconds * 1000;

  gameTimerInterval = setInterval(() => {
    currentQuestionTimeElapsed += TIMER_RESOLUTION_MS;
    
    // Calculate progress percentage
    const elapsedSeconds = currentQuestionTimeElapsed / 1000;
    const progress = calculateRemainingProgress(elapsedSeconds, limitSeconds);
    timerBar.style.width = `${progress}%`;

    if (currentQuestionTimeElapsed >= limitMs) {
      stopTimer();
      handleTimeOut();
    }
  }, TIMER_RESOLUTION_MS);
}

function stopTimer() {
  if (gameTimerInterval) {
    clearInterval(gameTimerInterval);
    gameTimerInterval = null;
  }
}

/**
 * Triggered when timer runs out before user makes a selection.
 */
function handleTimeOut() {
  const currentQ = gameState.getCurrentQuestion();
  
  // Disable all option buttons
  const buttons = optionsGrid.querySelectorAll('.option-btn');
  buttons.forEach(btn => btn.disabled = true);

  // Mark card as wrong
  questionCard.className = 'question-card flipped wrong';
  feedbackIcon.textContent = '⏰';
  feedbackTitle.textContent = 'Time Out!';
  feedbackDesc.textContent = `Correct answer: ${currentQ.correctAnswer}`;

  nextQuestionBtn.classList.remove('hidden');
}

/**
 * Normalizes options by shuffling the incorrect and correct answers.
 */
function shuffleAnswers(correct, incorrectList) {
  const all = [correct, ...incorrectList];
  // Fisher-Yates Shuffle algorithm
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

/**
 * Generates options and renders the current question card.
 */
function renderQuestion() {
  const currentQ = gameState.getCurrentQuestion();
  if (!currentQ) return;

  // Reset card state (unflipped)
  questionCard.className = 'question-card';
  questionText.textContent = currentQ.questionText;
  nextQuestionBtn.classList.add('hidden');

  // Shuffle options
  const shuffledOptions = shuffleAnswers(currentQ.correctAnswer, currentQ.incorrectAnswers);
  optionsGrid.innerHTML = '';

  shuffledOptions.forEach((option, idx) => {
    const letter = String.fromCharCode(65 + idx); // A, B, C, D
    const button = document.createElement('button');
    button.className = 'option-btn';
    button.innerHTML = `
      <span class="option-letter">${letter}</span>
      <span class="option-text">${option}</span>
    `;

    button.addEventListener('click', () => handleOptionClick(button, option, currentQ));
    optionsGrid.appendChild(button);
  });

  startQuestionTimer();
}

/**
 * Handles clicks on multiple choice option buttons.
 */
function handleOptionClick(clickedBtn, selectedOption, question) {
  stopTimer();

  // Disable all options
  const buttons = optionsGrid.querySelectorAll('.option-btn');
  buttons.forEach(btn => btn.disabled = true);

  const isCorrect = evaluateAnswer(selectedOption, question.correctAnswer);
  
  // Update state values
  if (isCorrect) {
    gameState.correctCount++;
    
    // Add score and speed bonus
    const elapsedSeconds = currentQuestionTimeElapsed / 1000;
    const { totalScore, timeBonus } = calculateScore(
      1, 
      1, 
      elapsedSeconds, 
      gameState.questionTimeLimit
    );
    
    gameState.score += totalScore;
    gameState.elapsedSeconds += elapsedSeconds;

    clickedBtn.classList.add('selected-correct');
    questionCard.className = 'question-card flipped correct';
    feedbackIcon.textContent = '🎉';
    feedbackTitle.textContent = 'Correct!';
    feedbackDesc.textContent = timeBonus > 0 ? `Speed bonus: +${timeBonus} points` : 'Nice job!';
  } else {
    clickedBtn.classList.add('selected-wrong');
    questionCard.className = 'question-card flipped wrong';
    feedbackIcon.textContent = '💥';
    feedbackTitle.textContent = 'Incorrect!';
    feedbackDesc.textContent = `Correct answer: ${question.correctAnswer}`;
  }

  // Update real-time score display
  gameScoreText.textContent = gameState.score;
  nextQuestionBtn.classList.remove('hidden');
}

// ----------------------------------------------------
// Custom Quiz Creator Builder
// ----------------------------------------------------

/**
 * Injects 3 question builder card structures into the Creator screen.
 */
function initializeCreatorBlocks() {
  questionsBuilderContainer.innerHTML = '';
  
  // Custom quizzes require exactly 3 questions
  for (let idx = 0; idx < 3; idx++) {
    const questionBlock = document.createElement('div');
    questionBlock.className = 'question-block';
    questionBlock.innerHTML = `
      <div class="question-block-header">Question ${idx + 1}</div>
      <div class="form-group" style="margin-bottom: 10px;">
        <label for="q-${idx}-text">Question Prompt</label>
        <input type="text" id="q-${idx}-text" placeholder="e.g. What is the value of '2' + 2 in JS?" required max="150">
        <span class="error-text" id="err-q-${idx}-text"></span>
      </div>

      <div class="form-row" style="display: flex; gap: 12px; margin-bottom: 10px;">
        <div class="form-group" style="flex: 1;">
          <label for="q-${idx}-correct">Correct Answer</label>
          <input type="text" id="q-${idx}-correct" placeholder="e.g. '22'" required max="80">
          <span class="error-text" id="err-q-${idx}-correct"></span>
        </div>
        <div class="form-group" style="flex: 1;">
          <label for="q-${idx}-wrong-1">Wrong Option 1</label>
          <input type="text" id="q-${idx}-wrong-1" placeholder="e.g. 4" required max="80">
          <span class="error-text" id="err-q-${idx}-wrong-1"></span>
        </div>
      </div>

      <div class="form-row" style="display: flex; gap: 12px;">
        <div class="form-group" style="flex: 1;">
          <label for="q-${idx}-wrong-2">Wrong Option 2</label>
          <input type="text" id="q-${idx}-wrong-2" placeholder="e.g. NaN" required max="80">
          <span class="error-text" id="err-q-${idx}-wrong-2"></span>
        </div>
        <div class="form-group" style="flex: 1;">
          <label for="q-${idx}-wrong-3">Wrong Option 3</label>
          <input type="text" id="q-${idx}-wrong-3" placeholder="e.g. Error" required max="80">
          <span class="error-text" id="err-q-${idx}-wrong-3"></span>
        </div>
      </div>
    `;
    questionsBuilderContainer.appendChild(questionBlock);
  }
}

/**
 * Resets Creator input form error labels.
 */
function clearCreatorErrors() {
  errCreatorTitle.textContent = '';
  const errorElements = questionsBuilderContainer.querySelectorAll('.error-text');
  errorElements.forEach(el => el.textContent = '');

  const inputs = creatorForm.querySelectorAll('input');
  inputs.forEach(input => input.classList.remove('input-error'));
}

// ----------------------------------------------------
// Results Scoreboard
// ----------------------------------------------------

function renderResults() {
  const totalQuestions = gameState.questions.length;
  const correctCount = gameState.correctCount;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  
  // Calculate total speed bonus points
  const { timeBonus } = calculateScore(correctCount, totalQuestions, gameState.elapsedSeconds, gameState.questionTimeLimit * totalQuestions);

  // Score display
  resTotalScore.textContent = gameState.score;
  resCorrectCount.textContent = `${correctCount} / ${totalQuestions}`;
  resAccuracy.textContent = `${accuracy}%`;
  resSpeedBonus.textContent = `+${timeBonus}`;

  // Adaptive Headlines
  if (accuracy === 100) {
    resHeadline.textContent = '🏆 PERFECT score!';
    triggerSuccessCelebration();
  } else if (accuracy >= 70) {
    resHeadline.textContent = '😎 ELITE RANK!';
    triggerSuccessCelebration();
  } else if (accuracy >= 40) {
    resHeadline.textContent = '👾 SOLID EFFORT';
  } else {
    resHeadline.textContent = '💔 REBOOT SYSTEM';
  }
}

function triggerSuccessCelebration() {
  confetti({
    particleCount: 80,
    spread: 60,
    origin: { y: 0.6 },
    colors: ['#00f0ff', '#ff007f', '#39ff14']
  });
}

// ----------------------------------------------------
// Event Listeners
// ----------------------------------------------------

// API Quiz Setup Form Submit
setupApiForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const category = selectCategory.value;
  const difficulty = selectDifficulty.value;
  
  const originalBtnText = setupApiForm.querySelector('button span').textContent;
  setupApiForm.querySelector('button').disabled = true;
  setupApiForm.querySelector('button span').textContent = 'CONTACTING ARCADE CORE...';

  try {
    await gameState.loadApiQuiz(category, difficulty);
  } catch (err) {
    alert('Could not fetch questions. Please check your network or try again.');
  } finally {
    setupApiForm.querySelector('button').disabled = false;
    setupApiForm.querySelector('button span').textContent = originalBtnText;
  }
});

// Setup links & creator triggers
gotoCreatorBtn.addEventListener('click', () => {
  gameState.setScreen('creator');
});

creatorBackBtn.addEventListener('click', () => {
  gameState.setScreen('setup');
});

// Next question button in gameplay
nextQuestionBtn.addEventListener('click', () => {
  gameState.nextQuestion();
});

// Results buttons
resRetryBtn.addEventListener('click', () => {
  gameState.startQuiz();
});

resHomeBtn.addEventListener('click', () => {
  gameState.setScreen('setup');
});

// Custom Quiz Creator Submit Form
creatorForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearCreatorErrors();

  const title = creatorTitleInput.value;
  const questions = [];

  // Parse 3 question blocks
  for (let idx = 0; idx < 3; idx++) {
    const qTextVal = document.getElementById(`q-${idx}-text`).value;
    const qCorrectVal = document.getElementById(`q-${idx}-correct`).value;
    const qWrong1Val = document.getElementById(`q-${idx}-wrong-1`).value;
    const qWrong2Val = document.getElementById(`q-${idx}-wrong-2`).value;
    const qWrong3Val = document.getElementById(`q-${idx}-wrong-3`).value;

    questions.push({
      questionText: qTextVal,
      correctAnswer: qCorrectVal,
      incorrectAnswers: [qWrong1Val, qWrong2Val, qWrong3Val]
    });
  }

  // Run validators
  const { isValid, errors } = validateQuizConfig(title, questions);

  if (!isValid) {
    if (errors.title) {
      errCreatorTitle.textContent = errors.title;
      creatorTitleInput.classList.add('input-error');
    }
    
    if (errors.questionList) {
      errors.questionList.forEach(qErr => {
        const qIdx = qErr.index;
        const errs = qErr.errors;

        if (errs.questionText) {
          document.getElementById(`err-q-${qIdx}-text`).textContent = errs.questionText;
          document.getElementById(`q-${qIdx}-text`).classList.add('input-error');
        }
        if (errs.correctAnswer) {
          document.getElementById(`err-q-${qIdx}-correct`).textContent = errs.correctAnswer;
          document.getElementById(`q-${qIdx}-correct`).classList.add('input-error');
        }
        if (errs.incorrectAnswers) {
          document.getElementById(`err-q-${qIdx}-correct`).textContent = errs.incorrectAnswers;
        }
      });
    }
    return;
  }

  // Save quiz, clear inputs
  const saved = gameState.submitCustomQuiz(title, questions);
  if (saved) {
    creatorForm.reset();
  }
});

// ----------------------------------------------------
// State Updates Listener
// ----------------------------------------------------

gameState.subscribe((state) => {
  showScreen(state.currentScreen);

  if (state.currentScreen === 'setup') {
    stopTimer();
    renderCustomQuizzesList(state);
  } 
  
  else if (state.currentScreen === 'game') {
    // Update gameplay UI
    gameProgressText.textContent = `${state.currentQuestionIdx + 1} / ${state.questions.length}`;
    gameScoreText.textContent = state.score;
    renderQuestion();
  } 
  
  else if (state.currentScreen === 'creator') {
    stopTimer();
    initializeCreatorBlocks();
  } 
  
  else if (state.currentScreen === 'results') {
    stopTimer();
    renderResults();
  }
});

/**
 * Dynamic listing of custom user quizzes.
 */
function renderCustomQuizzesList(state) {
  customQuizzesList.innerHTML = '';
  
  if (state.customQuizzes.length === 0) {
    noCustomQuizzesEl.classList.remove('hidden');
    return;
  }
  noCustomQuizzesEl.classList.add('hidden');

  state.customQuizzes.forEach(quiz => {
    const li = document.createElement('li');
    li.className = 'custom-quiz-item';
    li.innerHTML = `
      <span class="quiz-item-title">${escapeHTML(quiz.title)} (${quiz.questions.length} Qs)</span>
      <button class="delete-quiz-btn" aria-label="Delete quiz">
        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    `;

    // Click on title -> load quiz
    li.querySelector('.quiz-item-title').addEventListener('click', () => {
      gameState.loadCustomQuiz(quiz.id);
    });

    // Click delete -> remove quiz (except the demo quiz)
    const delBtn = li.querySelector('.delete-quiz-btn');
    if (quiz.id === 'demo_quiz_1') {
      delBtn.style.display = 'none'; // Lock the demo quiz so list is never fully blank by default
    } else {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        gameState.deleteCustomQuiz(quiz.id);
      });
    }

    customQuizzesList.appendChild(li);
  });
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
