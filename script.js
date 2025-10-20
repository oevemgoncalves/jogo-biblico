// Dados do jogo
const questions = [
    {
        id: 1,
        question: "Dias da criação + pedras de Davi - pares impuros na arca = ?",
        options: ["10", "12", "8", "6"],
        correct: 2,
        biblicalText: "Gênesis 1:31, 1 Samuel 17:40, Gênesis 7:2",
        explanation: "7 dias da criação + 5 pedras de Davi - 4 pares impuros = 8",
        difficulty: 1,
        category: "Antigo Testamento"
    },
    {
        id: 2,
        question: "Apóstolos de Jesus × Tribos de Israel ÷ Anos no deserto = ?",
        options: ["3.6", "3", "4", "2.4"],
        correct: 0,
        biblicalText: "Mateus 10:2-4, Gênesis 49, Números 14:33",
        explanation: "12 apóstolos × 12 tribos ÷ 40 anos no deserto = 3.6",
        difficulty: 2,
        category: "Novo Testamento"
    },
    {
        id: 3,
        question: "Mandamentos + Frutos do Espírito - Dons espirituais = ?",
        options: ["10", "8", "12", "6"],
        correct: 0,
        biblicalText: "Êxodo 20, Gálatas 5:22-23, 1 Coríntios 12:8-10",
        explanation: "10 mandamentos + 9 frutos do Espírito - 9 dons espirituais = 10",
        difficulty: 3,
        category: "Doutrina"
    }
];

const powerUps = [
    {
        id: 'hint',
        name: 'Carta de Dica',
        description: 'Mostra uma pista sobre a questão',
        cost: 50,
        icon: '💡',
        type: 'hint'
    },
    {
        id: 'eliminate',
        name: 'Eliminação 50%',
        description: 'Remove duas opções incorretas',
        cost: 100,
        icon: '🚫',
        type: 'eliminate'
    },
    {
        id: 'skip',
        name: 'Pular Questão',
        description: 'Pula a questão sem perder pontos',
        cost: 150,
        icon: '⏩',
        type: 'skip'
    }
];

// Estado do jogo
let currentScreen = 'splash';
let gameState = 'playing';
let currentQuestion = 0;
let score = 0;
let timeLeft = 120;
let lives = 3;
let streak = 0;
let gameMode = 'free';
let usedPowerUps = [];
let eliminatedOptions = [];
let timerInterval;

// Usuário
let user = {
    name: 'Jogador',
    coins: 1250,
    level: 15,
    rank: 'Discípulo',
    totalScore: 8500,
    gamesPlayed: 42,
    correctAnswers: 156
};

// Inicialização
document.addEventListener('DOMContentLoaded', function () {
    initializeTabs();
    startSplashScreen();
});

// Sistema de abas
function initializeTabs() {
    const tabTriggers = document.querySelectorAll('.tab-trigger');
    const tabContents = document.querySelectorAll('.tab-content');

    tabTriggers.forEach(trigger => {
        trigger.addEventListener('click', function () {
            const tabId = this.getAttribute('data-tab');

            // Remove active class de todas as abas
            tabTriggers.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Adiciona active class na aba clicada
            this.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// Splash Screen
function startSplashScreen() {
    let progress = 0;
    const progressBar = document.getElementById('splashProgress');
    const interval = setInterval(() => {
        progress += 2;
        progressBar.style.width = `${progress}%`;

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => showScreen('auth'), 500);
        }
    }, 60);
}

// Navegação entre telas
function showScreen(screenName) {
    // Esconde todas as telas
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Mostra a tela solicitada
    document.getElementById(`${screenName}Screen`).classList.add('active');
    currentScreen = screenName;

    // Ações específicas por tela
    if (screenName === 'menu') {
        updateUserInfo();
    } else if (screenName === 'game') {
        startGame();
    }
}

// Autenticação
function handleAuth(mode) {
    if (mode === 'guest') {
        user.name = 'Convidado';
        showScreen('menu');
    } else if (mode === 'login') {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (email && password) {
            showScreen('menu');
        } else {
            alert('Por favor, preencha todos os campos.');
        }
    } else if (mode === 'register') {
        const name = document.getElementById('name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;

        if (name && email && password) {
            user.name = name;
            showScreen('menu');
        } else {
            alert('Por favor, preencha todos os campos.');
        }
    }
}

// Atualizar informações do usuário
function updateUserInfo() {
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userCoins').textContent = user.coins;
    document.getElementById('totalScore').textContent = user.totalScore;
    document.getElementById('gamesPlayed').textContent = user.gamesPlayed;
    document.getElementById('correctAnswers').textContent = user.correctAnswers;
    document.getElementById('accuracyRate').textContent =
        Math.round((user.correctAnswers / (user.gamesPlayed * 5)) * 100) + '%';
}

// Sidebar
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

// Iniciar jogo
function startGame(mode = 'free') {
    gameMode = mode;
    currentQuestion = 0;
    score = 0;
    timeLeft = 120;
    lives = 3;
    streak = 0;
    usedPowerUps = [];
    eliminatedOptions = [];
    gameState = 'playing';

    showScreen('game');
    loadQuestion();
    startTimer();

    // Mostrar vidas apenas no modo maratona
    const livesContainer = document.getElementById('livesContainer');
    livesContainer.style.display = mode === 'marathon' ? 'flex' : 'none';
}

// Carregar questão
function loadQuestion() {
    const question = questions[currentQuestion];

    document.getElementById('questionCounter').textContent =
        `Questão ${currentQuestion + 1}/${questions.length}`;
    document.getElementById('difficultyBadge').textContent = `Nível ${question.difficulty}`;
    document.getElementById('categoryBadge').textContent = question.category;
    document.getElementById('questionText').textContent = question.question;
    document.getElementById('gameScore').textContent = `${score} pontos`;
    document.getElementById('gameCoins').textContent = user.coins;

    // Atualizar streak
    const streakCounter = document.getElementById('streakCounter');
    if (streak > 0) {
        streakCounter.textContent = `Sequência: ${streak}`;
        streakCounter.style.display = 'block';
    } else {
        streakCounter.style.display = 'none';
    }

    // Carregar opções
    const optionsContainer = document.querySelector('.options-grid');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        if (eliminatedOptions.includes(index)) {
            button.classList.add('disabled');
        }
        button.innerHTML = `
            <span class="option-letter">${String.fromCharCode(65 + index)})</span>
            <span class="option-text">${option}</span>
        `;
        button.onclick = () => handleAnswer(index);
        optionsContainer.appendChild(button);
    });

    // Resetar feedback
    hideFeedback();
    document.getElementById('hintBox').style.display = 'none';
}

// Timer do jogo
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timeLeft').textContent = formatTime(timeLeft);

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            if (gameMode === 'free') {
                endGame();
            }
        }
    }, 1000);
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Resposta do jogador
function handleAnswer(selectedIndex) {
    if (gameState !== 'playing') return;

    const question = questions[currentQuestion];
    const isCorrect = selectedIndex === question.correct;

    // Mostrar feedback
    showFeedback(isCorrect, question);

    if (isCorrect) {
        // Resposta correta
        const points = 100 + (streak * 10);
        score += points;
        user.coins += 10;
        streak++;

        // Atualizar opção correta
        const optionButtons = document.querySelectorAll('.option-btn');
        optionButtons[selectedIndex].classList.add('correct');
    } else {
        // Resposta incorreta
        streak = 0;

        // Atualizar opções
        const optionButtons = document.querySelectorAll('.option-btn');
        optionButtons[selectedIndex].classList.add('incorrect');
        optionButtons[question.correct].classList.add('correct');

        if (gameMode === 'free') {
            setTimeout(endGame, 3000);
            return;
        } else if (gameMode === 'marathon') {
            lives--;
            updateLives();
            if (lives <= 0) {
                setTimeout(endGame, 3000);
                return;
            }
        }
    }

    // Próxima questão ou fim do jogo
    setTimeout(() => {
        if (currentQuestion < questions.length - 1) {
            currentQuestion++;
            eliminatedOptions = [];
            loadQuestion();
            timeLeft = 120;
            document.getElementById('timeLeft').textContent = formatTime(timeLeft);
        } else {
            endGame();
        }
    }, 3000);
}

// Mostrar feedback
function showFeedback(isCorrect, question) {
    const feedbackCard = document.getElementById('feedbackCard');
    const feedbackIcon = document.getElementById('feedbackIcon');
    const feedbackTitle = document.getElementById('feedbackTitle');
    const feedbackPoints = document.getElementById('feedbackPoints');
    const feedbackExplanation = document.getElementById('feedbackExplanation');
    const biblicalText = document.getElementById('biblicalText');

    feedbackCard.className = isCorrect ? 'feedback-card correct' : 'feedback-card incorrect';
    feedbackIcon.textContent = isCorrect ? '✅' : '❌';
    feedbackTitle.textContent = isCorrect ? 'Correto!' : 'Incorreto!';
    feedbackExplanation.textContent = question.explanation;

    if (isCorrect) {
        const points = 100 + (streak * 10);
        feedbackPoints.textContent = `+${points} pontos`;
        feedbackPoints.style.display = 'block';
    } else {
        feedbackPoints.style.display = 'none';
    }

    biblicalText.style.display = 'block';

    feedbackCard.style.display = 'block';
}

function hideFeedback() {
    document.getElementById('feedbackCard').style.display = 'none';
}

// Atualizar vidas
function updateLives() {
    const livesContainer = document.getElementById('livesContainer');
    livesContainer.innerHTML = '';

    for (let i = 0; i < lives; i++) {
        const heart = document.createElement('span');
        heart.className = 'life';
        heart.textContent = '❤️';
        livesContainer.appendChild(heart);
    }
}

// Power-ups
function usePowerUp(powerUpId) {
    const powerUp = powerUps.find(p => p.id === powerUpId);
    if (!powerUp || user.coins < powerUp.cost || usedPowerUps.includes(powerUpId)) {
        return;
    }

    user.coins -= powerUp.cost;
    usedPowerUps.push(powerUpId);
    document.getElementById('gameCoins').textContent = user.coins;

    switch (powerUp.type) {
        case 'hint':
            document.getElementById('hintBox').style.display = 'block';
            break;
        case 'eliminate':
            eliminateOptions();
            break;
        case 'skip':
            skipQuestion();
            break;
    }
}

function eliminateOptions() {
    const question = questions[currentQuestion];
    const correctAnswer = question.correct;
    const incorrectOptions = [0, 1, 2, 3].filter(i => i !== correctAnswer);

    // Embaralha e pega 2 opções incorretas
    const shuffled = incorrectOptions.sort(() => 0.5 - Math.random());
    eliminatedOptions = shuffled.slice(0, 2);

    loadQuestion();
}

function skipQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        eliminatedOptions = [];
        loadQuestion();
        timeLeft = 120;
        document.getElementById('timeLeft').textContent = formatTime(timeLeft);
    }
}

// Fim do jogo
function endGame() {
    clearInterval(timerInterval);
    gameState = 'finished';

    const correctCount = questions.filter((q, index) => {
        if (index <= currentQuestion) {
            // Para a última questão, verifica se acertou
            if (index === currentQuestion) {
                const selected = document.querySelector('.option-btn.incorrect') ?
                    false : document.querySelector('.option-btn.correct') ? true : false;
                return selected;
            }
            return true; // Questões anteriores consideradas como corretas para simplificação
        }
        return false;
    }).length;

    document.getElementById('finalScore').textContent = score;
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('totalQuestions').textContent = questions.length;
    document.getElementById('gameOverTitle').textContent =
        gameMode === 'free' ? 'Fim de Jogo!' : 'Parabéns!';

    // Mostrar moedas ganhas e streak se aplicável
    const coinsEarned = document.getElementById('coinsEarned');
    const bestStreak = document.getElementById('bestStreak');

    if (score > 0) {
        const coins = Math.floor(score / 10);
        coinsEarned.textContent = `+${coins} moedas ganhas!`;
        coinsEarned.style.display = 'block';
        user.coins += coins;
    }

    if (streak > 0) {
        bestStreak.textContent = `Melhor sequência: ${streak}`;
        bestStreak.style.display = 'block';
    }

    // Atualizar estatísticas do usuário
    user.totalScore += score;
    user.gamesPlayed++;
    user.correctAnswers += correctCount;

    showScreen('gameOver');
}

function restartGame() {
    startGame(gameMode);
}

// Inicializar splash screen
startSplashScreen();