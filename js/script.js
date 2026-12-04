// URL веб-приложения Google Apps Script (Deploy → Web app → Anyone).
// Сейчас эта ссылка отвечает 404 — опубликуй скрипт заново и вставь новый /exec.
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwxp0Wi-ndHVPMGx0Sd6KKJcsOH5Wnx1g-jFFmIYGpi841RUHaoRn8YfUUO9KXWbHVylQ/exec";

const questions = [
    {
        question: "Какая команда выиграла первый The International (TI1)?",
        options: ["Natus Vincere", "EHOME", "Invictus Gaming", "Team Liquid"],
        correctAnswer: 0
    },
    {
        question: "Какой предмет даёт невосприимчивость к большинству эффектов?",
        options: ["Blade Mail", "Black King Bar", "Linken's Sphere", "Lotus Orb"],
        correctAnswer: 1
    },
    {
        question: "Кто создал героя Invoker?",
        options: ["IceFrog", "Eul", "Guinsoo", "Pendragon"],
        correctAnswer: 1
    },
    {
        question: "Сколько золота стоит Aghanim's Scepter?",
        options: ["4200", "4000", "3800", "3500"],
        correctAnswer: 0
    },
    {
        question: "У какого героя есть способность Culling Blade?",
        options: ["Axe", "Bloodseeker", "Legion Commander", "Wraith King"],
        correctAnswer: 0
    },
    {
        question: "Какая руна даёт золото всей команде?",
        options: ["Bounty", "Power", "Wisdom", "Water"],
        correctAnswer: 0
    },
    {
        question: "Кто может украсть способность врага?",
        options: ["Rubick", "Morphling", "Faceless Void", "Phantom Lancer"],
        correctAnswer: 0
    },
    {
        question: "Что делает Sentry Ward?",
        options: ["Даёт обзор команде", "Показывает невидимых врагов", "Блокирует магию", "Наносит урон по области"],
        correctAnswer: 1
    },
    {
        question: "Кто победил на The International 2021 (TI10)?",
        options: ["Team Spirit", "PSG.LGD", "OG", "Team Secret"],
        correctAnswer: 0
    },
    {
        question: "Какой атрибут увеличивает максимальное здоровье?",
        options: ["Agility", "Intelligence", "Strength", "Universal"],
        correctAnswer: 2
    }
];

let currentQuestionIndex = 0;
let score = 0;
const totalQuestions = questions.length;

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const questionNumberSpan = document.getElementById("question-number");
const totalQuestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");
const maxScoreSpan = document.getElementById("max-score");
const playerNameInput = document.getElementById("player-name");
const saveScoreBtn = document.getElementById("save-score-btn");
const saveMessage = document.getElementById("save-message");
const leaderboardBody = document.getElementById("leaderboard-body");
const refreshLeaderboardBtn = document.getElementById("refresh-leaderboard-btn");
const restartBtn = document.getElementById("restart-btn");

totalQuestionsSpan.textContent = totalQuestions;
maxScoreSpan.textContent = totalQuestions;
startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", loadNextQuestion);
saveScoreBtn.addEventListener("click", saveScore);
refreshLeaderboardBtn.addEventListener("click", loadLeaderboard);
restartBtn.addEventListener("click", () => location.reload());

function startQuiz() {
    startScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");
    currentQuestionIndex = 0;
    score = 0;
    loadQuestion();
}

function loadQuestion() {
    const currentQuestion = questions[currentQuestionIndex];
    questionNumberSpan.textContent = currentQuestionIndex + 1;
    questionText.textContent = currentQuestion.question;
    optionsContainer.replaceChildren();

    currentQuestion.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.textContent = option;
        button.classList.add("option-btn");
        button.addEventListener("click", () => selectAnswer(index, button));
        optionsContainer.appendChild(button);
    });

    nextBtn.classList.add("hidden");
    nextBtn.textContent = currentQuestionIndex + 1 === totalQuestions ? "К результату" : "Далее";
}

function selectAnswer(selectedIndex, selectedButton) {
    const currentQuestion = questions[currentQuestionIndex];
    const allButtons = optionsContainer.querySelectorAll(".option-btn");
    allButtons.forEach((btn) => {
        btn.disabled = true;
    });

    if (selectedIndex === currentQuestion.correctAnswer) {
        selectedButton.classList.add("correct");
        score++;
    } else {
        selectedButton.classList.add("incorrect");
        allButtons[currentQuestion.correctAnswer].classList.add("correct");
    }

    nextBtn.classList.remove("hidden");
}

function loadNextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < totalQuestions) {
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");
    scoreSpan.textContent = score;
    loadLeaderboard();
}

async function saveScore() {
    const playerName = playerNameInput.value.trim();
    if (!playerName) {
        showMessage("Пожалуйста, введите имя.", "error");
        return;
    }

    saveScoreBtn.disabled = true;
    showMessage("Отправляю в таблицу…", "info");

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
                name: playerName,
                score: score,
                total: totalQuestions
            })
        });
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await loadLeaderboard();
        const found = [...leaderboardBody.querySelectorAll("td")].some((cell) => cell.textContent === playerName);
        if (found) {
            showMessage("Результат записан.", "success");
            playerNameInput.value = "";
        } else {
            showMessage("Имя не появилось в таблице. Опубликуй Apps Script заново и обнови ссылку в js/script.js.", "error");
            saveScoreBtn.disabled = false;
        }
    } catch (error) {
        console.error(error);
        showMessage("Не удалось отправить результат.", "error");
        saveScoreBtn.disabled = false;
    }
}

function loadLeaderboard() {
    leaderboardBody.innerHTML = '<tr><td colspan="3">Загрузка...</td></tr>';
    return new Promise((resolve) => {
        const callback = "lb_" + Date.now();
        const script = document.createElement("script");
        const timer = setTimeout(() => {
            finish("Не удалось загрузить результаты. Проверь ссылку Apps Script.");
        }, 8000);

        function finish(errorText) {
            clearTimeout(timer);
            delete window[callback];
            script.remove();
            if (errorText) {
                leaderboardBody.innerHTML = "";
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 3;
                cell.textContent = errorText;
                row.appendChild(cell);
                leaderboardBody.appendChild(row);
            }
            resolve();
        }

        window[callback] = (data) => {
            clearTimeout(timer);
            delete window[callback];
            script.remove();
            renderBoard(data);
            resolve();
        };
        script.onerror = () => finish("Не удалось загрузить результаты.");
        const join = GOOGLE_SCRIPT_URL.includes("?") ? "&" : "?";
        script.src = GOOGLE_SCRIPT_URL + join + "callback=" + callback;
        document.body.appendChild(script);
    });
}

function renderBoard(data) {
    leaderboardBody.replaceChildren();
    if (!Array.isArray(data) || data.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 3;
        cell.textContent = "Пока нет результатов.";
        row.appendChild(cell);
        leaderboardBody.appendChild(row);
        return;
    }

    data.sort((a, b) => (b.score || 0) - (a.score || 0));
    data.forEach((entry, index) => {
        const row = document.createElement("tr");
        [index + 1, entry.name || "Аноним", (entry.score || 0) + " / " + (entry.total || totalQuestions)].forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = String(value);
            row.appendChild(cell);
        });
        leaderboardBody.appendChild(row);
    });
}

function showMessage(msg, type) {
    saveMessage.textContent = msg;
    saveMessage.className = type;
    saveMessage.classList.remove("hidden");
}
