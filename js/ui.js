// ui.js - STABLE CORE
// Handles Login, Navigation, and PDF Uploading.

// --- 1. SETUP ---
// Initialize PDF Worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

// Global Variables
var currentQuiz = {};
var qIndex = 0;
var score = 0;
var userAnswers = [];
var contextText = "";
var currentRole = 'student';

// --- 2. ROUTER (Navigation) ---
window.router = (viewName) => {
    // Hide all views
    document.querySelectorAll('section').forEach(el => el.classList.add('hidden'));
    
    // Show target view
    const target = document.getElementById(`view-${viewName}`);
    if (target) {
        target.classList.remove('hidden');
    } else {
        console.error(`View "view-${viewName}" not found!`);
        // Fallback to dashboard
        document.getElementById('view-dashboard').classList.remove('hidden');
    }
};

// --- 3. LOGIN LOGIC ---
window.login = () => {
    const loginView = document.getElementById('login-view');
    if(loginView) loginView.classList.add('hidden');
    router('dashboard');
};

window.setRole = (role) => {
    currentRole = role;
    const slider = document.getElementById('role-slider');
    if(slider) slider.style.transform = (role === 'student') ? 'translateX(0%)' : 'translateX(100%)';
};

// --- 4. PDF UPLOAD LOGIC ---
const fileInput = document.getElementById('pdf-upload');
if(fileInput) {
    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if(!file) return;

        const zone = document.getElementById('drop-zone');
        if(zone) zone.innerHTML = `<div class="animate-spin h-6 w-6 border-2 border-purple-500 rounded-full border-t-transparent mx-auto"></div>`;

        try {
            window.contextText = await extractTextFromPDF(file);
            console.log("PDF Read Success:", window.contextText.length);
            if(zone) zone.innerHTML = `✅ ${file.name} Ready`;
        } catch(err) {
            console.error(err);
            alert("Error reading PDF");
            if(zone) zone.innerHTML = "Upload PDF";
        }
    });
}

// --- 5. BASIC QUIZ (The Fallback) ---
// This runs only if features.js fails to load.
window.generateQuiz = async () => {
    const promptInput = document.getElementById('ai-prompt');
    const userText = promptInput ? promptInput.value : "";
    const finalText = (window.contextText || "") + "\n" + userText;
    
    if(finalText.length < 10) return alert("Please upload PDF first!");

    alert("Generating Simple Quiz...");
    try {
        const quiz = await generateQuestionsFromAI(finalText);
        startQuiz(quiz);
    } catch(e) { console.error(e); }
};

window.startQuiz = (quiz) => {
    // Handle both array and object formats
    if(Array.isArray(quiz)) currentQuiz = { questions: quiz };
    else currentQuiz = quiz;
    
    qIndex = 0; 
    score = 0; 
    router('quiz');
    renderQuestion();
};

window.renderQuestion = () => {
    const q = currentQuiz.questions[qIndex];
    const textEl = document.getElementById('question-text');
    const container = document.getElementById('options-container');
    
    if(textEl) textEl.innerText = q.question || q.q;
    
    if(container) {
        container.innerHTML = '';
        q.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = "w-full text-left p-4 rounded-xl border border-white/10 hover:bg-white/5 transition mb-2";
            btn.innerText = opt;
            btn.onclick = () => handleAnswer(btn, opt, q.answer);
            container.appendChild(btn);
        });
    }
};

window.handleAnswer = (btn, selected, correct) => {
    if(selected === correct) {
        score++;
        btn.style.background = "rgba(0, 255, 0, 0.2)";
    } else {
        btn.style.background = "rgba(255, 0, 0, 0.2)";
    }
    
    setTimeout(() => {
        if(qIndex < currentQuiz.questions.length - 1) {
            qIndex++;
            renderQuestion();
        } else {
            router('leaderboard');
            const res = document.getElementById('result-correct');
            if(res) res.innerText = `${score} / ${currentQuiz.questions.length}`;
        }
    }, 1000);
};

// --- HELPER: PDF READER ---
async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map(item => item.str).join(" ");
    }
    return fullText;
}