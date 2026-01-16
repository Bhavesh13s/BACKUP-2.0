// features.js - EXPERIMENTAL FEATURES
// Adds Timer, Fullscreen, Sounds, and Advanced AI.

var timerInterval = null; 

// --- 1. FULL SCREEN TOGGLE ---
window.toggleFullScreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => console.log(e));
    } else {
        if (document.exitFullscreen) document.exitFullscreen();
    }
};

// --- 2. ADVANCED QUIZ GENERATOR (Overrides ui.js) ---
window.generateQuiz = async () => {
    console.log("⚡ Using Advanced Generator (features.js)");
    
    const promptInput = document.getElementById('ai-prompt');
    const userText = promptInput ? promptInput.value : "";
    const finalText = (window.contextText || "") + "\n" + userText;

    if(finalText.length < 10) return alert("Please upload a PDF first!");

    // GET CUSTOM OPTIONS (Safely)
    const diffEl = document.getElementById('quiz-difficulty');
    const countEl = document.getElementById('quiz-count');
    const timerEl = document.getElementById('quiz-timer');

    const diff = diffEl ? diffEl.value : "Medium";
    const count = countEl ? countEl.value : 5;
    const timeLimit = timerEl ? parseInt(timerEl.value) : 0;

    // Show Loader
    if(window.showLivingLoader) await showLivingLoader(`Creating ${count} ${diff} Questions`);
    else alert("Generating...");

    try {
        // Call AI with extra params
        const quizData = await generateQuestionsFromAI(finalText, diff, count);
        
        // Save Timer Settings
        quizData.settings = { timeLimit: timeLimit };
        
        startQuiz(quizData); // Calls ui.js logic to set data
    } catch(err) {
        console.error(err);
        alert("AI Error. Check Console.");
    }
};

// --- 3. ADVANCED RENDERER (With Timer) ---
// Save the original function just in case
const basicRender = window.renderQuestion; 

window.renderQuestion = () => {
    clearInterval(timerInterval); // Stop old timer

    // 1. Draw the basic interface
    basicRender(); 

    // 2. Add Timer Logic
    const limit = currentQuiz.settings?.timeLimit || 0;
    const timerDisplay = document.getElementById('timer-display'); 

    if (limit > 0 && timerDisplay) {
        let timeLeft = limit;
        timerDisplay.innerText = `⏳ ${timeLeft}s`;
        timerDisplay.style.color = "white";

        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.innerText = `⏳ ${timeLeft}s`;

            if(timeLeft <= 5) timerDisplay.style.color = "#ff4d4d"; // Red warning

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                handleAnswer(null, "TIME_OUT", currentQuiz.questions[qIndex].answer);
            }
        }, 1000);
    } else if(timerDisplay) {
        timerDisplay.innerText = "";
    }
};

// --- 4. ADVANCED ANSWER HANDLER (With Sounds) ---
window.handleAnswer = (btn, selected, correct) => {
    clearInterval(timerInterval); // Stop timer

    const isCorrect = (selected === correct);
    
    // Play Sound
    if(isCorrect) playSound('sfx-correct');
    else playSound('sfx-wrong');

    // Update Score
    if(isCorrect) score++;

    // Visuals
    if(btn) {
        btn.classList.remove('hover:bg-white/5');
        btn.style.background = isCorrect ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)";
        btn.style.borderColor = isCorrect ? "#22c55e" : "#ef4444";
    }

    // Disable All Buttons
    const allBtns = document.querySelectorAll('#options-container button');
    allBtns.forEach(b => b.disabled = true);

    // Move Next
    setTimeout(() => {
        if(qIndex < currentQuiz.questions.length - 1) {
            qIndex++;
            window.renderQuestion(); // Calls the advanced render
        } else {
            window.router('leaderboard');
            const res = document.getElementById('result-correct');
            if(res) res.innerText = `${score} / ${currentQuiz.questions.length}`;
            playSound('sfx-complete');
        }
    }, 1500);
};

// Helper: Sound Player
function playSound(id) {
    const audio = document.getElementById(id);
    if(audio) {
        audio.currentTime = 0;
        audio.play().catch(e => console.log("Audio blocked"));
    }
}
// ... (Your existing features.js code) ...

// --- 5. DEMO & VIVA PLACEHOLDERS (Fixes "Not Defined" Errors) ---

window.startDemoQuiz = async (topic) => {
    // Show a fake loader
    if(window.showLivingLoader) await showLivingLoader(`Loading ${topic || "Demo"}`);
    
    // Generate a dummy quiz for testing without using AI credits
    const demoQuiz = {
        questions: [
            {
                question: "What is the capital of France?",
                options: ["London", "Berlin", "Paris", "Madrid"],
                answer: "Paris"
            },
            {
                question: "Which language runs in the browser?",
                options: ["Java", "Python", "JavaScript", "C++"],
                answer: "JavaScript"
            },
            {
                question: "What does HTML stand for?",
                options: ["Hyper Text Markup Language", "High Tools Made Low", "Hyperlinks and Text", "Home Tool Markup"],
                answer: "Hyper Text Markup Language"
            }
        ],
        settings: { timeLimit: 0 }
    };
    
    startQuiz(demoQuiz);
};

window.startVivaMode = () => {
    alert("🎤 Viva Mode is enabled! (Check console for voice logs)");
    // You can add the full voice logic here later if you want
};