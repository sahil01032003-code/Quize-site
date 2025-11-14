let questions = [];
let index = 0;
let score = 0;
let userAnswers = {};

const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const usernameInput = document.getElementById("usernameInput");
const startBtn = document.getElementById("startBtn");

const showName = document.getElementById("showName");
const scoreBox = document.getElementById("score");

const questionBox = document.getElementById("questionBox");
const optionsBox = document.getElementById("options");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const finalText = document.getElementById("finalText");
const restartBtn = document.getElementById("restartBtn");

// PAGE 1: START QUIZ
startBtn.onclick = () => {
  let username = usernameInput.value.trim();

  if (username === "") {
    alert("Please enter your name");
    return;
  }

  localStorage.setItem("username", username);

  showName.innerText = username;

  startScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  loadQuestions();
};

// FETCH QUESTIONS
async function loadQuestions() {
  const res = await fetch("https://opentdb.com/api.php?amount=30&type=multiple");
  const data = await res.json();

  const decoded = data.results.map(q => ({
    question: decodeHTML(q.question),
    correct: decodeHTML(q.correct_answer),
    options: shuffle([
      ...q.incorrect_answers.map(decodeHTML),
      decodeHTML(q.correct_answer)
    ])
  }));

  questions = shuffle(decoded).slice(0, 10);

  showQuestion();
}

// DECODE HTML
function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

// SHUFFLE
function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

// DISPLAY QUESTION
function showQuestion() {
  const q = questions[index];

  scoreBox.innerText = `Score: ${score}`;
  questionBox.innerText = (index + 1) + ". " + q.question;

  optionsBox.innerHTML = "";

  q.options.forEach(opt => {
    const btn = document.createElement("div");
    btn.className = "option";
    btn.innerText = opt;

    // If user already selected earlier
    if (userAnswers[index]) {
      if (opt === q.correct) btn.classList.add("correct");
      if (opt === userAnswers[index] && opt !== q.correct)
        btn.classList.add("wrong");
    }

    btn.onclick = () => selectAnswer(btn, opt);
    optionsBox.appendChild(btn);
  });
}

// ANSWER SELECTION
function selectAnswer(btn, selected) {
  if (userAnswers[index]) return; // Lock answer

  userAnswers[index] = selected;

  const correct = questions[index].correct;

  const allOptions = document.querySelectorAll(".option");
  allOptions.forEach(o => o.style.pointerEvents = "none");

  if (selected === correct) {
    btn.classList.add("correct");
    score++;
  } else {
    btn.classList.add("wrong");

    allOptions.forEach(o => {
      if (o.innerText === correct) o.classList.add("correct");
    });
  }

  scoreBox.innerText = `Score: ${score}`;
}

// BUTTONS
nextBtn.onclick = () => {
  if (index < 9) {
    index++;
    showQuestion();
  } else {
    showResult();
  }
};

prevBtn.onclick = () => {
  if (index > 0) {
    index--;
    showQuestion();
  }
};

// FINAL RESULT
function showResult() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  finalText.innerText = `You scored ${score} out of 10 🎉`;
}

// RESTART
restartBtn.onclick = () => {
  location.reload();
};
