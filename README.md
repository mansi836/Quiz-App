# 🧠 QuizQuest: Neon Trivia Arcade & Creator Studio

QuizQuest is an immersive, cyberpunk-themed trivia cabinet game and custom quiz builder. This application highlights asynchronous API integrations, finite state machine controls, responsive multiple-choice layouts, and robust unit test coverage using **Vitest**.

---

## 🕹️ Key Features

* **OpenTrivia API Live Integration**: Dynamically query and fetch 10-question multiple-choice sets filtering by category (General Knowledge, Science, Cinema, Tech, History, etc.) and difficulty (Easy, Medium, Hard).
* **Local Custom Quiz Builder**: Create, validate, compile, and save custom trivia decks directly in the browser.
* **Game Engine State Machine**: Coordinates transitions across four active views:
  1. `Setup Dashboard`: Choose categories, parameters, or launch custom decks.
  2. `Gameplay Screen`: Timed multiple-choice board.
  3. `Creator Screen`: Dynamic visual form validation studio.
  4. `Scoreboard`: Review metrics, accuracy, speed bonus totals, and rank.
* **Interactive 3D Card Flips**: Front/back rotation card visuals to display questions and reveal instant answers.
* **Countdown Question Timer**: A shrinking gradient bar providing 15 seconds per question. Triggers timeout events to lock selections and reveal correct options if time expires.
* **Animated Scorekeeping**: Evaluates choices, awards speed bonus points for fast responses, and triggers canvas-confetti on high-ranking settlements.
* **Persisted Decks**: Saves and loads user decks from `localStorage` with safe default configurations.

---

## 🎨 Cyberpunk Styling & UI Details

* **Arcade Cabinet UI**: Immersive border panels, illuminated scanner grids, and flashing neon indicator lights.
* **Vibrant Accent Glows**: Glowing text and borders using Neon Cyan (`#00f0ff`) and Neon Magenta (`#ff007f`).
* **Scanline Overlay**: Subtle CRT scanlines generated using a repeating CSS linear gradient overlay to make the screen feel like a retro physical console.
* **Interactive Transforms**: 3D rotation transformations (`perspective: 1000px`, `transform-style: preserve-3d`) for card flips.
* **Neon Selection Buttons**: Hover slide transitions and glowing shadows.

---

## 🧪 Testing Suite (Vitest)

QuizQuest comes with **18 unit tests** that cover 100% of the game logic, custom quiz validators, and data serializers.

### Tested Areas:
1. **Scoring Logic (`src/js/utils/scoring.js`)**:
   * Computing percentage scores.
   * Speed bonus logic and boundary clipping.
   * Evaluating correct/incorrect string options (case-insensitive, trimmed).
   * Progress bar remaining time calculator.
2. **Custom Creator Validator (`src/js/utils/validator.js`)**:
   * Requiring title constraints.
   * Mandating minimum question counts (minimum 3 questions).
   * Validating that each question includes a prompt, correct answer, and exactly 3 wrong options.
3. **Storage Helpers (`src/js/utils/storage.js`)**:
   * Appending new configurations and creating random IDs.
   * Deleting custom quizzes.
   * Mocking `localStorage` inside Node environment.

---

## 🛠️ Run & Test Locally

1. **Install dependencies**:
   ```bash
   cd projects/quiz-quest
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Run Unit Tests**:
   ```bash
   npm run test
   ```
