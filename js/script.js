// script.js

// ВАШ URL ВЕБ-ПРИЛОЖЕНИЯ Google Apps Script
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwxp0Wi-ndHVPMGx0Sd6KKJcsOH5Wnx1g-jFFmIYGpi841RUHaoRn8YfUUO9KXWbHVylQ/exec';

// Вопросы для викторины (10 штук)
// Вы можете заменить их на свои
const questions = [
    {
        question: "Какая команда выиграла первый The International (TI1)?",
        options: ["Natus Vincere", "EHOME", "Invictus Gaming", "Team Liquid"],
        correctAnswer: 1 // EHOME (индекс 1)
    },
    {
        question: "Какой предмет дает невосприимчивость к магии?",
        options: ["Blade Mail", "Black King Bar", "Linken's Sphere", "Lotus Orb"],
        correctAnswer: 1 // Black King Bar
    },
    {
        question: "Кто является автором героя Invoker?",
        options: ["IceFrog", "Eul", "Guinsoo", "Pendragon"],
        correctAnswer: 1 // Eul
    },
    {
        question: "Сколько стоит Aghanim's Scepter в текущей версии Dota 2?",
        options: ["4200", "4000", "3800", "3500"],
        correctAnswer: 0 // 4200
    },
    {
        question: "Какой герой имеет способность 'Culling Blade'?",
        options: ["Axe", "Bloodseeker", "Legion Commander", "Wraith King"],
        correctAnswer: 0 // Axe
    },
    {
        question: "Какая руна дает золото всей команде?",
        options: ["Bounty Rune", "Power Rune", "Wisdom Rune", "Shield Rune"],
        correctAnswer: 0 // Bounty Rune
    },
    {
        question: "Какой герой может украсть способность врага?",
        options: ["Rubick", "Morphling", "Faceless Void", "Phantom Lancer"],
        correctAnswer: 0 // Rubick
    },
    {
        question: "Что делает предмет 'Sentry Ward'?",
        options: ["Дает обзор", "Видит невидимых врагов", "Блокирует магию", "Наносит урон"],
        correctAnswer: 1 // Видит невидимых врагов
    },
    {
        question: "Кто победил на The International 2021 (TI10)?",
        options: ["Team Spirit", "PSG.LGD", "OG", "Team Secret"],
        correctAnswer: 0 // Team Spirit
    },
    {
        question: "Какой атрибут дает силу (Strength) и увеличивает максимальное здоровье?",
        options: ["Agility", "Intelligence", "Strength", "Universal"],
        correctAnswer: 2 // Strength
    }
];

// --- Переменные состояния ---
let currentQuestionIndex = 0;
let score = 0;
let totalQuestions = questions.length;

// --- DOM Элементы ---
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionNumberSpan = document.getElementById('question-number');
const totalQuestionsSpan = document.getElementById('total-questions');
const scoreSpan = document.getElementById('score');
const maxScoreSpan = document.getElementById('max-score');
const playerNameInput = document.getElementById('player-name');
const saveScoreBtn = document.getElementById('save-score-btn');
const saveMessage = document.getElementById('save-message');
const leaderboardBody = document.getElementById('leaderboard-body');
const refreshLeaderboardBtn = document.getElementById('refresh-leaderboard-btn');
const restartBtn = document.getElementById('restart-btn');

// --- Инициализация ---
totalQuestionsSpan.textContent = totalQuestions;
maxScoreSpan.textContent = totalQuestions;
startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', loadNextQuestion);
saveScoreBtn.addEventListener('click', saveScore);
refreshLeaderboardBtn.addEventListener('click', loadLeaderboard);
restartBtn.addEventListener('click', () => location.reload());

// --- Логика викторины ---

function startQuiz() {
    startScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    currentQuestionIndex = 0;
    score = 0;
    loadQuestion();
}

function loadQuestion() {
    const currentQuestion = questions[currentQuestionIndex];
    questionNumberSpan.textContent = currentQuestionIndex + 1;
    questionText.textContent = currentQuestion.question;
    optionsContainer.innerHTML = '';

    currentQuestion.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.textContent = option;
        button.classList.add('option-btn');
        button.addEventListener('click', () => selectAnswer(index, button));
        optionsContainer.appendChild(button);
    });

    nextBtn.classList.add('hidden');
}

function selectAnswer(selectedIndex, selectedButton) {
    const currentQuestion = questions[currentQuestionIndex];
    const allButtons = optionsContainer.querySelectorAll('.option-btn');

    // Отключаем все кнопки после выбора
    allButtons.forEach(btn => btn.disabled = true);

    // Подсветка правильного и неправильного ответов
    if (selectedIndex === currentQuestion.correctAnswer) {
        selectedButton.classList.add('correct');
        score++;
    } else {
        selectedButton.classList.add('incorrect');
        // Подсветить правильный ответ
        allButtons[currentQuestion.correctAnswer].classList.add('correct');
    }

    nextBtn.classList.remove('hidden');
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
    quizScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');
    scoreSpan.textContent = score;
    loadLeaderboard(); // Загружаем таблицу при показе результатов
}

// --- Отправка и загрузка результатов ---

async function saveScore() {
    const playerName = playerNameInput.value.trim();
    if (!playerName) {
        showMessage('Пожалуйста, введите имя.', 'error');
        return;
    }

    saveScoreBtn.disabled = true;
    showMessage('Сохранение...', 'info');

    const data = {
        name: playerName,
        score: score,
        total: totalQuestions
    };

    try {
        // Отправляем POST-запрос
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            // mode: 'cors', // Это не обязательно, но можно указать явно
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const result = await response.json();

        if (result.status === 'success') {
            showMessage('Результат успешно сохранен!', 'success');
            playerNameInput.value = ''; // Очищаем поле
            saveScoreBtn.disabled = true; // Блокируем кнопку, чтобы не сохранили дважды
            await loadLeaderboard(); // Обновляем таблицу
        } else {
            throw new Error(result.message || 'Неизвестная ошибка');
        }

    } catch (error) {
        console.error('Ошибка сохранения:', error);
        showMessage('Не удалось сохранить результат. Попробуйте еще раз.', 'error');
        saveScoreBtn.disabled = false;
    }
}

async function loadLeaderboard() {
    // Показываем индикатор загрузки в таблице
    leaderboardBody.innerHTML = '<tr><td colspan="3">Загрузка...</td></tr>';
    
    try {
        // Используем GET-запрос для получения данных
        const response = await fetch(GOOGLE_SCRIPT_URL);
        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Проверяем, что пришел массив
        if (!Array.isArray(data)) {
            // Если пришел объект (например, сообщение об ошибке), не отображаем его как таблицу
            console.warn('Полученные данные не являются массивом:', data);
            leaderboardBody.innerHTML = '<tr><td colspan="3">Нет данных для отображения.</td></tr>';
            return;
        }

        // Сортируем по убыванию счета
        data.sort((a, b) => b.score - a.score);

        // Очищаем таблицу и заполняем данными
        leaderboardBody.innerHTML = '';
        if (data.length === 0) {
            leaderboardBody.innerHTML = '<tr><td colspan="3">Пока нет результатов.</td></tr>';
            return;
        }

        data.forEach((entry, index) => {
            const row = document.createElement('tr');
            // Ожидаем, что бэкенд возвращает объекты с полями name, score, total
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.name || 'Аноним'}</td>
                <td>${entry.score || 0} / ${entry.total || totalQuestions}</td>
            `;
            leaderboardBody.appendChild(row);
        });

    } catch (error) {
        console.error('Ошибка загрузки таблицы лидеров:', error);
        leaderboardBody.innerHTML = '<tr><td colspan="3">Не удалось загрузить результаты.</td></tr>';
    }
}

function showMessage(msg, type) {
    saveMessage.textContent = msg;
    saveMessage.className = type; // 'success', 'error', или 'info'
    saveMessage.classList.remove('hidden');
}
