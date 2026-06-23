// --- CONFIGURAÇÕES GERAIS ---
let isLogged = false;
let currentUser = null;
let opValue = 100;
const MAX_HIST = 20;
const MAX_GRAPH = 10;

// Dados de Usuários (Simulação LocalStorage)
let users = JSON.parse(localStorage.getItem('bank_pro_users')) || [];

const SECURITY_QUESTIONS = {
    pet: "Qual o nome do seu primeiro pet?",
    city: "Em qual cidade você nasceu?",
    mother: "Qual o nome da sua mãe?",
    car: "Qual foi seu primeiro carro?"
};

function saveUsers() {
    localStorage.setItem('bank_pro_users', JSON.stringify(users));
}

// --- SISTEMA DE AUTENTICAÇÃO ---

window.toggleAuth = function(type) {
    document.getElementById('login-form-container').style.display = type === 'login' ? 'flex' : 'none';
    document.getElementById('register-form-container').style.display = type === 'register' ? 'flex' : 'none';
    document.getElementById('forgot-form-container').style.display = type === 'forgot' ? 'flex' : 'none';
    document.getElementById('login-msg').innerText = "";
}

window.handleRegister = function() {
    const userInp = document.getElementById('reg-username').value.trim();
    const passInp = document.getElementById('reg-password').value.trim();
    const quesInp = document.getElementById('reg-question').value;
    const ansInp = document.getElementById('reg-answer').value.trim().toLowerCase();

    if (!userInp || !passInp || !quesInp || !ansInp) {
        showMsg("PREENCHA TODOS OS CAMPOS!", "var(--accent-red)");
        return;
    }

    if (users.find(u => u.username.toLowerCase() === userInp.toLowerCase())) {
        showMsg("USUÁRIO JÁ EXISTE!", "var(--accent-red)");
        return;
    }

    const newUser = {
        username: userInp,
        password: passInp,
        question: quesInp,
        answer: ansInp,
        saldo: 1000,
        historico: ["Conta criada: +R$ 1000.00"],
        graphData: [1000]
    };

    users.push(newUser);
    saveUsers();
    showMsg("CONTA CRIADA COM SUCESSO!", "var(--accent-green)");
    setTimeout(() => toggleAuth('login'), 1500);
}

window.handleLogin = function() {
    const userInp = document.getElementById('login-username').value.trim();
    const passInp = document.getElementById('login-password').value.trim();

    const user = users.find(u => u.username.toLowerCase() === userInp.toLowerCase() && u.password === passInp);

    if (user) {
        currentUser = user;
        localStorage.setItem('bank_pro_current_session', user.username);
        login();
    } else {
        showMsg("USUÁRIO OU SENHA INCORRETOS!", "var(--accent-red)");
    }
}

window.loadSecurityQuestion = function() {
    const userInp = document.getElementById('forgot-username').value.trim();
    const display = document.getElementById('security-question-display');
    
    if (!userInp) return;

    const user = users.find(u => u.username.toLowerCase() === userInp.toLowerCase());
    if (user && user.question) {
        display.innerText = SECURITY_QUESTIONS[user.question];
        display.style.color = "var(--accent-blue)";
    } else {
        display.innerText = "Usuário não encontrado ou sem pergunta de segurança.";
        display.style.color = "var(--accent-red)";
    }
}

window.handleRecover = function() {
    const userInp = document.getElementById('forgot-username').value.trim();
    const ansInp = document.getElementById('forgot-answer').value.trim().toLowerCase();

    const user = users.find(u => u.username.toLowerCase() === userInp.toLowerCase());

    if (user && user.answer === ansInp) {
        showMsg(`SUA SENHA É: ${user.password}`, "var(--accent-green)");
        document.getElementById('forgot-answer').value = "";
    } else {
        showMsg("RESPOSTA INCORRETA!", "var(--accent-red)");
    }
}

function showMsg(text, color) {
    const msg = document.getElementById('login-msg');
    if (msg) {
        msg.innerText = text;
        msg.style.color = color;
    }
}

function login() {
    isLogged = true;
    document.getElementById('login-screen').style.display = "none";
    document.getElementById('dashboard').style.display = "grid";
    updateUI();
}

window.logout = function() {
    isLogged = false;
    currentUser = null;
    localStorage.removeItem('bank_pro_current_session');
    document.getElementById('login-screen').style.display = "flex";
    document.getElementById('dashboard').style.display = "none";
    document.getElementById('login-username').value = "";
    document.getElementById('login-password').value = "";
    showMsg("LOGOUT REALIZADO!", "var(--accent-green)");
}

// --- LÓGICA DO DASHBOARD ---
function updateUI() {
    if (!currentUser) return;
    
    document.getElementById('user-name').innerText = currentUser.username;
    document.getElementById('balance-amount').innerText = `R$ ${currentUser.saldo.toFixed(2)}`;
    document.getElementById('op-value').innerText = opValue.toFixed(2);
    document.getElementById('pix-val-display').innerText = opValue.toFixed(2);

   const histList = document.getElementById('history-modal-list');

if(histList){
    histList.innerHTML = "";

    currentUser.historico.slice().reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = "history-item";
        div.innerText = item;
        histList.appendChild(div);
    });
}
    drawGraph();
}

window.addEventListener('keydown', (e) => {
    if (!isLogged) {
        if (e.key === 'Enter') {
            const loginDisp = document.getElementById('login-form-container').style.display;
            const regDisp = document.getElementById('register-form-container').style.display;
            const forgotDisp = document.getElementById('forgot-form-container').style.display;

            if (loginDisp !== 'none') handleLogin();
            else if (regDisp !== 'none') handleRegister();
            else if (forgotDisp !== 'none') handleRecover();
        }
        return;
    }

    if (e.key === 'ArrowUp') {
        opValue += 50;
        updateUI();
    }
    if (e.key === 'ArrowDown' && opValue > 50) {
        opValue -= 50;
        updateUI();
    }
    if (e.key === 'Escape') {
        closeModal('pix-modal');
        closeModal('chat-modal');
        closeModal('history-modal');
        closeModal('qrcode-modal');
    }
});

function addHistory(text) {
    currentUser.historico.push(text);
    if (currentUser.historico.length > MAX_HIST) currentUser.historico.shift();
    
    currentUser.graphData.push(currentUser.saldo);
    if (currentUser.graphData.length > MAX_GRAPH) currentUser.graphData.shift();
    
    saveUsers();
    updateUI();
}

window.deposit = function() {
    currentUser.saldo += opValue;
    addHistory(`Depósito: +R$ ${opValue.toFixed(2)}`);
}

window.withdraw = function() {
    if (currentUser.saldo >= opValue) {
        currentUser.saldo -= opValue;
        addHistory(`Saque: -R$ ${opValue.toFixed(2)}`);
    } else {
        alert("Saldo insuficiente!");
    }
}

// --- GRÁFICO ---
function drawGraph() {
    const gCanvas = document.getElementById('finance-graph');
    if (!gCanvas) return;
    const gCtx = gCanvas.getContext('2d');
    
    gCanvas.width = gCanvas.offsetWidth;
    gCanvas.height = gCanvas.offsetHeight;

    const data = currentUser.graphData;
    const maxValInHistory = Math.max(...data, 1000);
    const maxVal = maxValInHistory * 1.2;
    const minVal = 0;
    const padding = 40;
    const chartWidth = gCanvas.width - padding * 2;
    const chartHeight = gCanvas.height - padding * 2;
    
    gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);

    gCtx.strokeStyle = "rgba(0, 220, 255, 0.05)";
    gCtx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        gCtx.beginPath();
        gCtx.moveTo(padding, y);
        gCtx.lineTo(gCanvas.width - padding, y);
        gCtx.stroke();
        
        gCtx.fillStyle = "rgba(156, 163, 175, 0.5)";
        gCtx.font = "12px Segoe UI";
        const labelVal = maxVal - (maxVal / 4) * i;
        gCtx.fillText(`R$ ${labelVal.toFixed(0)}`, 5, y + 4);
    }

    if (data.length < 2) {
        gCtx.fillStyle = "var(--accent-blue)";
        gCtx.font = "18px Segoe UI";
        gCtx.textAlign = "center";
        gCtx.fillText("Realize operações para gerar o gráfico", gCanvas.width / 2, gCanvas.height / 2);
        return;
    }

    const stepX = chartWidth / (Math.max(data.length, MAX_GRAPH) - 1);
    
    const gradient = gCtx.createLinearGradient(0, padding, 0, gCanvas.height - padding);
    gradient.addColorStop(0, "rgba(0, 220, 255, 0.2)");
    gradient.addColorStop(1, "rgba(0, 220, 255, 0)");
    
    gCtx.beginPath();
    gCtx.moveTo(padding, gCanvas.height - padding);
    data.forEach((val, i) => {
        const x = padding + i * stepX;
        const y = padding + chartHeight - ((val - minVal) / (maxVal - minVal) * chartHeight);
        gCtx.lineTo(x, y);
    });
    gCtx.lineTo(padding + (data.length - 1) * stepX, gCanvas.height - padding);
    gCtx.fillStyle = gradient;
    gCtx.fill();

    gCtx.beginPath();
    gCtx.strokeStyle = "#3b82f6";
    gCtx.lineWidth = 4;
    gCtx.lineCap = "round";
    gCtx.lineJoin = "round";
    gCtx.shadowBlur = 20;
    gCtx.shadowColor = "rgba(59, 130, 246, 0.5)";
    
    if (data.length > 2) {
        gCtx.moveTo(padding, padding + chartHeight - ((data[0] - minVal) / (maxVal - minVal) * chartHeight));
        for (let i = 0; i < data.length - 1; i++) {
            const x1 = padding + i * stepX;
            const y1 = padding + chartHeight - ((data[i] - minVal) / (maxVal - minVal) * chartHeight);
            const x2 = padding + (i + 1) * stepX;
            const y2 = padding + chartHeight - ((data[i+1] - minVal) / (maxVal - minVal) * chartHeight);
            const xc = (x1 + x2) / 2;
            const yc = (y1 + y2) / 2;
            gCtx.quadraticCurveTo(x1, y1, xc, yc);
        }
    } else {
        data.forEach((val, i) => {
            const x = padding + i * stepX;
            const y = padding + chartHeight - ((val - minVal) / (maxVal - minVal) * chartHeight);
            if (i === 0) gCtx.moveTo(x, y);
            else gCtx.lineTo(x, y);
        });
    }
    gCtx.stroke();
    
    gCtx.shadowBlur = 0;

    const lastIdx = data.length - 1;
    const lastX = padding + lastIdx * stepX;
    const lastY = padding + chartHeight - ((data[lastIdx] - minVal) / (maxVal - minVal) * chartHeight);
    
    gCtx.fillStyle = "#00ffaa"; 
    gCtx.beginPath();
    gCtx.arc(lastX, lastY, 6, 0, Math.PI * 2);
    gCtx.fill();
    
    gCtx.strokeStyle = "rgba(0, 255, 170, 0.5)";
    gCtx.lineWidth = 10;
    gCtx.beginPath();
    gCtx.arc(lastX, lastY, 10, 0, Math.PI * 2);
    gCtx.stroke();
}

// --- MODALS ---
window.openModal = function(id) {
    document.getElementById(id).style.display = "flex";
    if (id === 'pix-modal') {
        document.getElementById('pix-key').focus();
        document.getElementById('pix-msg').innerText = "";
    }
    if (id === 'chat-modal') {
        document.getElementById('chat-input').focus();
    }
}

window.closeModal = function(id) {
    document.getElementById(id).style.display = "none";
}

window.sendPix = function() {
    const key = document.getElementById('pix-key').value;
    const msg = document.getElementById('pix-msg');

    if (!key) {
        msg.innerText = "DIGITE UMA CHAVE PIX!";
        return;
    }

    if (currentUser.saldo >= opValue) {
        currentUser.saldo -= opValue;
        addHistory(`PIX enviado para ${key}: -R$ ${opValue.toFixed(2)}`);
        msg.innerText = "PIX ENVIADO COM SUCESSO!";
        msg.style.color = "var(--accent-green)";
        document.getElementById('pix-key').value = "";
        setTimeout(() => {
            closeModal('pix-modal');
        }, 1500);
    } else {
        msg.innerText = "SALDO INSUFICIENTE!";
        msg.style.color = "var(--accent-red)";
    }
}

// --- CHATBOT GROQ AI ---
const AI_IMAGES = {
    normal: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663710572811/KkdoLUAZfrOYJxHu.png",
    thinking: "https://files.manuscdn.com/user_upload_by_module/session_file/310519663710572811/MYxMjiEfJANrYwGV.png"
};

const GROQ_API_KEY = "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";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

window.askIA = async function() {
    const input = document.getElementById('chat-input');
    const history = document.getElementById('chat-history');
    const question = input.value.trim();
    const aiContainer = document.querySelector('.ai-character-full');
    const aiImg = document.getElementById('ai-body-img');

    if (!question) return;

    if (aiContainer && aiImg) {
        aiImg.src = AI_IMAGES.thinking;
        aiContainer.classList.add('thinking');
    }

    history.innerHTML += `<div style="color: var(--accent-blue); margin-top: 15px; font-weight: bold;">VOCÊ: ${question}</div>`;
    input.value = "";
    
    const loadingId = "loading-" + Date.now();
    history.innerHTML += `<div style="color: var(--text-secondary); margin-top: 5px;" id="${loadingId}">IA está processando sua pergunta...</div>`;
    history.scrollTop = history.scrollHeight;

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                messages: [
                    {
                        role: "system",
                        content: "Você é a IA assistente do Bank Pro Cyber Premium. Responda de forma prestativa, mas mantenha um tom levemente tecnológico/cyberpunk quando apropriado. Você pode responder qualquer tipo de pergunta do usuário."
                    },
                    {
                        role: "user",
                        content: question
                    }
                ]
            })
        });

        const data = await response.json();

        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) loadingMsg.remove();

        if (data.choices && data.choices.length > 0) {
            const answer = data.choices[0].message.content;
            history.innerHTML += `<div style="color: #ffffff; margin-top: 5px; border-left: 2px solid var(--accent-blue); padding-left: 10px;">IA: ${answer}</div>`;
        } else {
            const errorMsg = data.error?.message || 'Erro desconhecido na API Groq';
            history.innerHTML += `<div style="color: var(--accent-red); margin-top: 5px;">Erro Groq: ${errorMsg}</div>`;
        }

        history.scrollTop = history.scrollHeight;

    } catch (error) {
        console.error(error);
        const loadingMsg = document.getElementById(loadingId);
        if (loadingMsg) loadingMsg.remove();
        history.innerHTML += `<div style="color: var(--accent-red); margin-top: 5px;">Erro na conexão com a API Groq.</div>`;
    } finally {
        if (aiContainer && aiImg) {
            aiImg.src = AI_IMAGES.normal;
            aiContainer.classList.remove('thinking');
        }
    }
}

document.getElementById('pix-key').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') window.sendPix();
});
document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') window.askIA();
});

// --- LÓGICA DE AVALIAÇÕES (FIREBASE) ---
let selectedRating = 0;

document.addEventListener('DOMContentLoaded', () => {
    const starsElements = document.querySelectorAll('#stars-input span');
    starsElements.forEach(star => {
        star.addEventListener('click', () => {
            selectedRating = parseInt(star.getAttribute('data-value'));
            starsElements.forEach(s => {
                s.style.color = parseInt(s.getAttribute('data-value')) <= selectedRating ? '#facc15' : 'var(--text-secondary)';
            });
        });
    });

    setTimeout(() => {
        if (window.db) {
            loadReviews();
        }
    }, 2000);
});

window.submitReview = async function() {
    if (!currentUser) return alert("Faça login para avaliar!");
    
    const text = document.getElementById('review-text').value.trim();
    if (selectedRating === 0) return alert("Selecione uma nota de 1 a 5 estrelas!");
    if (!text) return alert("Escreva um comentário!");

    try {
        await window.fbAddDoc(window.fbCollection(window.db, "reviews"), {
            username: currentUser.username,
            rating: selectedRating,
            comment: text,
            timestamp: window.fbTimestamp()
        });
        
        document.getElementById('review-text').value = "";
        selectedRating = 0;
        document.querySelectorAll('#stars-input span').forEach(s => s.style.color = 'var(--text-secondary)');
        alert("Avaliação enviada com sucesso!");
    } catch (e) {
        console.error("Erro ao enviar avaliação:", e);
        alert("Erro ao conectar com o Firebase. Verifique sua configuração!");
    }
}

window.editReview = async function(id, currentComment) {
    const newComment = prompt("Edite seu comentário:", currentComment);
    if (newComment !== null && newComment.trim() !== "" && newComment !== currentComment) {
        try {
            const docRef = window.fbDoc(window.db, "reviews", id);
            await window.fbUpdateDoc(docRef, { comment: newComment.trim() });
            alert("Comentário atualizado!");
        } catch (e) {
            console.error("Erro ao editar:", e);
            alert("Erro ao editar comentário.");
        }
    }
}

window.deleteReview = async function(id) {
    if (confirm("Tem certeza que deseja excluir esta avaliação?")) {
        try {
            const docRef = window.fbDoc(window.db, "reviews", id);
            await window.fbDeleteDoc(docRef);
            alert("Avaliação excluída!");
        } catch (e) {
            console.error("Erro ao excluir:", e);
            alert("Erro ao excluir avaliação.");
        }
    }
}

function loadReviews() {
    const container = document.getElementById('reviews-container');
    const q = window.fbQuery(window.fbCollection(window.db, "reviews"), window.fbOrderBy("timestamp", "desc"));

    window.fbOnSnapshot(q, (snapshot) => {
        container.innerHTML = "";
        if (snapshot.empty) {
            container.innerHTML = '<p style="color: var(--text-secondary);">Nenhuma avaliação ainda. Seja o primeiro!</p>';
            return;
        }

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const div = document.createElement('div');
            div.className = "review-card";
            
            let starsHtml = "";
            for(let i=1; i<=5; i++) {
                starsHtml += `<span style="color: ${i <= data.rating ? '#facc15' : '#444'};">★</span>`;
            }

            const isOwner = currentUser && data.username === currentUser.username;
            const actionButtons = isOwner ? `
                <div class="review-actions" style="margin-top: 10px; display: flex; gap: 10px;">
                    <button onclick="editReview('${docSnap.id}', '${data.comment.replace(/'/g, "\\'")}')" style="background: var(--accent-blue); color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer; font-size: 0.8rem;">Editar</button>
                    <button onclick="deleteReview('${docSnap.id}')" style="background: var(--accent-red); color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer; font-size: 0.8rem;">Excluir</button>
                </div>
            ` : "";

            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <strong style="color: var(--accent-blue);">${data.username}</strong>
                    <div class="review-stars">${starsHtml}</div>
                </div>
                <p style="color: #eee; line-height: 1.4;">${data.comment}</p>
                ${actionButtons}
            `;
            container.appendChild(div);
        });
    });
}

// --- CANVAS BACKGROUND ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let dots = [];
const DOT_COUNT = 80;

class Dot {
    constructor() {
        this.init();
    }
    init() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
        ctx.fill();
    }
}

function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    dots = [];
    for (let i = 0; i < DOT_COUNT; i++) dots.push(new Dot());
}

function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach(dot => {
        dot.update();
        dot.draw();
    });
    requestAnimationFrame(animateCanvas);
}

window.addEventListener('resize', initCanvas);
initCanvas();
animateCanvas();

// --- QR CODE GENERATION ---
// --- GERADOR DE QR CODE DE ACESSO ---
function generateAccessQRCode() {
    const qrImg = document.getElementById('access-qrcode-img');
    if (qrImg) {
        const vercelUrl = "https://sistema-bancario-groq.vercel.app";
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(vercelUrl)}`;
        qrImg.style.display = 'block';
    }
}


window.addEventListener('load', generateAccessQRCode);

window.zoomQRCode = function() {
    const originalImg = document.getElementById('access-qrcode-img');
    const zoomedImg = document.getElementById('zoomed-qrcode-img');
    const modal = document.getElementById('qrcode-modal');
    
    if (originalImg && zoomedImg && modal) {
        zoomedImg.src = originalImg.src;
        modal.style.display = 'flex';
    }
}

// --- ADS SYSTEM ---
let currentAd = 0;
let adTimer = null;
let adProgress = 0;
const AD_DURATION = 5000;

window.goToAd = function(index) {
    const slides = document.querySelectorAll('.ad-slide');
    const dots = document.querySelectorAll('.ads-dot');
    
    if (slides.length === 0) return;

    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));

    currentAd = index;
    if (currentAd >= slides.length) currentAd = 0;
    if (currentAd < 0) currentAd = slides.length - 1;

    slides[currentAd].classList.add('active');
    dots[currentAd].classList.add('active');
    
    resetAdTimer();
}

function resetAdTimer() {
    adProgress = 0;
    updateAdProgress();
}

function updateAdProgress() {
    const fill = document.getElementById('ads-progress-fill');
    if (fill) fill.style.width = `${adProgress}%`;
}

function startAdTimer() {
    if (adTimer) clearInterval(adTimer);
    adTimer = setInterval(() => {
        adProgress += (100 / (AD_DURATION / 100));
        if (adProgress >= 100) {
            window.goToAd(currentAd + 1);
        }
        updateAdProgress();
    }, 100);
}

// Iniciar timer apenas quando o dashboard estiver visível
const dashboardObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.attributeName === 'style') {
            const display = window.getComputedStyle(mutation.target).display;
            if (display === 'grid' || display === 'flex') {
                startAdTimer();
            }
        }
    });
});

const dashElem = document.getElementById('dashboard');
if (dashElem) {
    dashboardObserver.observe(dashElem, { attributes: true });
}