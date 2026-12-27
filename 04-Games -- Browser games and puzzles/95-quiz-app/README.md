# Knowledge Quiz App

A timed multiple-choice quiz web app to learn by playing. Pick a topic, answer 30 shuffled questions across easy, medium, and hard difficulty, use hints when you're stuck, and review your mistakes at the end.

HTML5
CSS3
JavaScript

Screenshots

Features
6 Topics — HTML, CSS, JavaScript, Python, Java, and PHP
30 Questions per Quiz — Randomly selected and shuffled from the topic question bank
Shuffled Options — Answer choices are shuffled every game, so replays feel different
Timed Questions — Time limit depends on difficulty:
Easy: 20 seconds · 2 points
Medium: 40 seconds · 3 points
Hard: 60 seconds · 5 points
Hint System — 5 hints per quiz, one per question
Instant Feedback — Correct answers turn green, wrong answers turn red
Progress Bar — Track how far you are through the quiz
Low-Time Warning — Timer turns red in the last 5 seconds
Score & Review — Final score, correct count, and a review list of every missed/skipped question with the correct answer
Best Score Saving — Best score per topic is saved in localStorage
Dark / Light Theme — Toggle theme, respects your system preference on first visit, and remembers your choice
Question Caching — Topic JSON is cached after first load, so replays don't refetch
Responsive Design — Works on mobile and desktop
Accessible — Keyboard focus styles, aria-pressed topic buttons, live hint announcements, and reduced-motion support
How to Play
Choose a topic: HTML, CSS, JavaScript, Python, Java, or PHP.
Click Start quiz.
Answer each question before the timer runs out.
Use Use hint if you're stuck (5 hints total).
Click Next to continue. Unanswered questions count as skipped/timed out.
At the end, check your score and review the questions you missed.
Click Choose another topic to play again and beat your best score.

Project Structure
53-quiz-app/
├── index.html          # Main page structure
├── styles.css          # Styling, dark theme, responsive layout
├── script.js           # Quiz logic, timer, scoring, hints
├── json/
│   ├── html.json       # HTML questions
│   ├── css.json        # CSS questions
│   ├── javascript.json # JavaScript questions
│   ├── python.json     # Python questions
│   ├── java.json       # Java questions
│   └── php.json        # PHP questions
├── output-images/
│   ├── image-1.png
│   └── image-2.png
└── README.md
This project also uses ../nav.css and ../nav.js from the parent folder for previous/next project navigation.

Question Format
Each file in the json/ folder contains an array of questions in this format:

[
  {
    "id": 1,
    "question": "What does HTML stand for?",
    "options": [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Hyperlink Text Mode Language",
      "Home Tool Markup Language"
    ],
    "answer": "HyperText Markup Language",
    "difficulty": "easy",
    "hint": "It's the standard markup language for web pages."
  }
]
Field Type Description
id number Unique ID for the question within the topic
question string The question text
options string[] Answer choices
answer string Correct answer — must exactly match one of the options
difficulty string easy, medium, or hard
hint string Hint shown when the player uses a hint
Getting Started
Note: Questions are loaded with fetch(), so opening index.html directly as a file:// page will not work. Run a local server instead.

Option 1: VS Code Live Server
Open the project folder in VS Code.
Install the Live Server extension.
Right-click index.html and select Open with Live Server.
Option 2: Python
cd 53-quiz-app
python -m http.server 8000
Then open http://localhost:8000 in your browser.

Option 3: Node.js
npx serve .
Technologies Used
HTML5
CSS3 (Grid, Flexbox, custom dark theme, media queries)
Vanilla JavaScript (Fetch API, localStorage, Map cache, Fisher-Yates shuffle)
JSON question banks
What I Learned
Loading and caching JSON data with fetch() and async/await
Shuffling arrays with the Fisher-Yates algorithm
Building a per-question timer with setInterval
Saving best scores and theme preference with localStorage
Handling loading and error states in the UI
Making interactive UI accessible with ARIA attributes and focus styles
Future Improvements
 Live score display during the quiz
 Keyboard shortcuts (1-4 / A-D) for answering
 Skip button label when a question is unanswered
 Difficulty filter before starting
 More topics and questions
 Sound effects for correct/wrong answers
 Leaderboard
Author
Made as part of my 100 Days, 100 Websites challenge.

License
This project is open source and available under the MIT License.
