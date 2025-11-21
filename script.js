// GSAP Registration
gsap.registerPlugin(ScrollTrigger, TextPlugin);

// Quiz Data - Foco em IA no Trabalho
const quizQuestions = [
    {
        question: "Qual é a melhor forma de usar IA no ambiente de trabalho?",
        options: [
            "Substituir completamente os trabalhadores humanos",
            "Usar IA como ferramenta complementar para aumentar produtividade e criatividade",
            "Ignorar a IA e manter processos tradicionais",
            "Usar IA apenas para tarefas simples"
        ],
        correct: 1,
        explanation: "A IA deve ser vista como uma parceira que amplifica as capacidades humanas, não como uma substituição. O uso consciente combina tecnologia com habilidades humanas únicas."
    },
    {
        question: "Qual habilidade humana é MAIS valorizada em um mundo com IA?",
        options: [
            "Velocidade de digitação",
            "Criatividade, pensamento crítico e empatia",
            "Memorização de informações",
            "Uso avançado de planilhas"
        ],
        correct: 1,
        explanation: "As habilidades humanas como criatividade, pensamento crítico e empatia são únicas e não podem ser replicadas pela IA. Elas são essenciais para o futuro do trabalho."
    },
    {
        question: "O que significa 'reskilling' no contexto do futuro do trabalho?",
        options: [
            "Aprender novas habilidades para se adaptar a novas funções",
            "Desistir da carreira atual",
            "Trabalhar mais horas",
            "Usar apenas ferramentas antigas"
        ],
        correct: 0,
        explanation: "Reskilling é o processo de aprender novas habilidades para se adaptar a mudanças no mercado de trabalho, essencial para a transição justa."
    },
    {
        question: "Como a automação pode ser uma oportunidade, não uma ameaça?",
        options: [
            "Eliminando todos os empregos",
            "Liberando tempo para tarefas mais estratégicas e criativas",
            "Aumentando apenas a carga de trabalho",
            "Substituindo todas as decisões humanas"
        ],
        correct: 1,
        explanation: "A automação libera profissionais de tarefas repetitivas, permitindo focar em trabalho estratégico, criativo e de alto valor agregado."
    },
    {
        question: "Qual é o papel da PathFindr na transição para o futuro do trabalho?",
        options: [
            "Acelerar a substituição de trabalhadores",
            "Garantir uma transição justa através de requalificação e apoio contínuo",
            "Focar apenas em tecnologia avançada",
            "Ignorar as mudanças do mercado"
        ],
        correct: 1,
        explanation: "A PathFindr existe para garantir que ninguém seja excluído na transição tecnológica, oferecendo caminhos personalizados de reskilling e apoio contínuo."
    }
];

// Quiz State
let currentQuestion = 0;
let score = 0;
let quizStarted = false;

// Initialize GSAP Animations
function initAnimations() {
    // Hero Title Animation
    const titleLines = document.querySelectorAll('.title-line');
    titleLines.forEach((line, index) => {
        gsap.from(line, {
            y: 100,
            opacity: 0,
            duration: 1,
            delay: index * 0.2,
            ease: 'power3.out'
        });
    });

    // Hero Subtitle Animation
    gsap.from('.hero-subtitle', {
        y: 50,
        opacity: 0,
        duration: 1,
        delay: 0.6,
        ease: 'power3.out'
    });

    // Hero Buttons Animation
    gsap.from('.hero-buttons', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.9,
        ease: 'power3.out'
    });

    // Floating Cards Animation
    gsap.from('.floating-card', {
        scale: 0,
        opacity: 0,
        duration: 0.8,
        delay: 1.2,
        stagger: 0.2,
        ease: 'back.out(1.7)'
    });

    // Scroll Animations for Sections
    gsap.utils.toArray('.stat-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            delay: index * 0.1,
            ease: 'power3.out'
        });
    });

    gsap.utils.toArray('.feature-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            x: index % 2 === 0 ? -50 : 50,
            opacity: 0,
            duration: 0.8,
            delay: index * 0.1,
            ease: 'power3.out'
        });
    });

    // Section Titles Animation
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out'
        });
    });

    // Animate Stats Numbers
    animateStats();
}

// Animate Statistics Numbers
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const duration = 2;
        
        ScrollTrigger.create({
            trigger: stat,
            start: 'top 80%',
            onEnter: () => {
                gsap.to(stat, {
                    textContent: target,
                    duration: duration,
                    ease: 'power2.out',
                    snap: { textContent: 1 },
                    stagger: 0.1
                });
            }
        });
    });
}

// Quiz Functions
function initQuiz() {
    if (quizStarted) return;
    
    // Ensure quiz container is visible
    const quizContainer = document.getElementById('quizContainer');
    const resultsScreen = document.getElementById('resultsScreen');
    
    if (quizContainer) {
        quizContainer.style.display = 'block';
    }
    if (resultsScreen) {
        resultsScreen.style.display = 'none';
    }
    
    quizStarted = true;
    currentQuestion = 0;
    score = 0;
    updateProgress();
    showQuestion();
}

function showQuestion() {
    const question = quizQuestions[currentQuestion];
    const questionText = document.getElementById('questionText');
    const quizOptions = document.getElementById('quizOptions');
    const quizFeedback = document.getElementById('quizFeedback');
    const nextButton = document.getElementById('nextButton');
    const resultsScreen = document.getElementById('resultsScreen');
    const quizContainer = document.getElementById('quizContainer');

    // Hide results if showing
    resultsScreen.style.display = 'none';
    quizContainer.style.display = 'block';

    questionText.textContent = question.question;
    
    // Ensure text is visible before animation
    questionText.style.opacity = '1';
    questionText.style.visibility = 'visible';
    questionText.style.color = 'var(--text-primary)';
    
    // Animate question text
    gsap.from(questionText, {
        opacity: 0,
        y: 20,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: () => {
            questionText.style.opacity = '1';
            questionText.style.visibility = 'visible';
        }
    });
    quizOptions.innerHTML = '';
    quizFeedback.classList.remove('show', 'correct', 'incorrect');
    nextButton.style.display = 'none';

    // Create options
    question.options.forEach((option, index) => {
        const optionButton = document.createElement('button');
        optionButton.className = 'quiz-option';
        optionButton.textContent = option;
        optionButton.onclick = () => selectOption(index);
        
        // Ensure button is visible
        optionButton.style.opacity = '1';
        optionButton.style.visibility = 'visible';
        optionButton.style.color = 'var(--text-primary)';
        
        // Animate option appearance
        gsap.from(optionButton, {
            opacity: 0,
            x: -30,
            duration: 0.4,
            delay: index * 0.1,
            ease: 'power2.out',
            onComplete: () => {
                optionButton.style.opacity = '1';
                optionButton.style.visibility = 'visible';
            }
        });

        quizOptions.appendChild(optionButton);
    });
}

function selectOption(selectedIndex) {
    const question = quizQuestions[currentQuestion];
    const options = document.querySelectorAll('.quiz-option');
    const quizFeedback = document.getElementById('quizFeedback');
    const nextButton = document.getElementById('nextButton');
    const isCorrect = selectedIndex === question.correct;

    // Disable all options
    options.forEach(option => {
        option.classList.add('disabled');
        option.onclick = null;
    });

    // Mark correct/incorrect
    options[question.correct].classList.add('correct');
    if (!isCorrect) {
        options[selectedIndex].classList.add('incorrect');
    }

    // Show feedback
    quizFeedback.textContent = question.explanation;
    quizFeedback.classList.add('show', isCorrect ? 'correct' : 'incorrect');
    
    // Animate feedback
    gsap.from(quizFeedback, {
        opacity: 0,
        y: 10,
        duration: 0.3,
        ease: 'power2.out'
    });

    // Update score
    if (isCorrect) {
        score++;
        updateProgress();
    }

    // Show next button
    nextButton.style.display = 'block';
    gsap.from(nextButton, {
        opacity: 0,
        y: 10,
        duration: 0.3,
        ease: 'power2.out'
    });
}

function nextQuestion() {
    currentQuestion++;
    
    if (currentQuestion < quizQuestions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    const quizContainer = document.getElementById('quizContainer');
    const resultsScreen = document.getElementById('resultsScreen');
    const resultTitle = document.getElementById('resultTitle');
    const resultMessage = document.getElementById('resultMessage');
    const resultIcon = document.getElementById('resultIcon');
    const resultBadge = document.getElementById('resultBadge');

    quizContainer.style.display = 'none';
    resultsScreen.style.display = 'block';

    // Calculate percentage
    const percentage = (score / quizQuestions.length) * 100;

    // Set results based on score
    if (percentage >= 80) {
        resultIcon.textContent = '🏆';
        resultTitle.textContent = 'Excelente!';
        resultMessage.textContent = `Você acertou ${score} de ${quizQuestions.length} questões! Você está preparado para usar IA de forma consciente no trabalho.`;
        resultBadge.querySelector('.badge-text').textContent = 'Mestre em IA';
    } else if (percentage >= 60) {
        resultIcon.textContent = '🎯';
        resultTitle.textContent = 'Muito Bom!';
        resultMessage.textContent = `Você acertou ${score} de ${quizQuestions.length} questões! Continue aprendendo sobre IA no trabalho.`;
        resultBadge.querySelector('.badge-text').textContent = 'Explorador de IA';
    } else {
        resultIcon.textContent = '📚';
        resultTitle.textContent = 'Continue Aprendendo!';
        resultMessage.textContent = `Você acertou ${score} de ${quizQuestions.length} questões. Explore mais sobre IA e o futuro do trabalho!`;
        resultBadge.querySelector('.badge-text').textContent = 'Iniciante em IA';
    }

    // Animate results
    gsap.from(resultsScreen, {
        opacity: 0,
        scale: 0.9,
        duration: 0.5,
        ease: 'power2.out'
    });

    gsap.from(resultIcon, {
        scale: 0,
        rotation: 360,
        duration: 0.8,
        delay: 0.2,
        ease: 'back.out(1.7)'
    });
}

function restartQuiz() {
    quizStarted = false;
    currentQuestion = 0;
    score = 0;
    updateProgress();
    initQuiz();
}

function updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const currentScore = document.getElementById('currentScore');
    const totalQuestions = document.getElementById('totalQuestions');
    
    const percentage = (currentQuestion / quizQuestions.length) * 100;
    
    gsap.to(progressFill, {
        width: `${percentage}%`,
        duration: 0.5,
        ease: 'power2.out'
    });

    currentScore.textContent = score;
    totalQuestions.textContent = quizQuestions.length;
}

// Utility Functions - Make it globally accessible
window.scrollToSection = function(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offset = 0; // No offset since navbar was removed
        const elementPosition = section.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
};

// Also keep the function for backward compatibility
function scrollToSection(sectionId) {
    window.scrollToSection(sectionId);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initAnimations();
    
    // Set up next button
    document.getElementById('nextButton').addEventListener('click', nextQuestion);
    
    // Initialize quiz - try multiple methods to ensure it works
    const gamificationSection = document.getElementById('gamificacao');
    
    // Method 1: Check if section is already visible on load
    const checkQuizVisibility = () => {
        if (!gamificationSection) return;
        
        const rect = gamificationSection.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (isVisible && !quizStarted) {
            setTimeout(() => initQuiz(), 500);
        }
    };
    
    // Check immediately after a short delay
    setTimeout(checkQuizVisibility, 1000);
    
    // Method 2: Also check on scroll
    window.addEventListener('scroll', () => {
        if (!quizStarted && gamificationSection) {
            const rect = gamificationSection.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            if (isVisible) {
                initQuiz();
            }
        }
    });
    
    // Method 3: Initialize Quiz when section is visible via ScrollTrigger (backup)
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.create({
            trigger: '#gamificacao',
            start: 'top 80%',
            onEnter: () => {
                if (!quizStarted) {
                    initQuiz();
                }
            }
        });
    }
    
    // Method 4: Fallback - initialize after 2 seconds if not started
    setTimeout(() => {
        if (!quizStarted) {
            initQuiz();
        }
    }, 2000);
});


