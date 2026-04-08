let appState = {
    questions: [],
    sessionStats: { total: 0, correct: 0 },
    challenge: {
        active: false,
        pool: [],
        currentIndex: 0,
        results: [],
        score: 0
    }
};

const CHALLENGE_SIZE = 5;

function init() {
    console.log("App initializing...");
    const saved = localStorage.getItem('grammarAppData');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            appState.questions = initialData.map(q => {
                const sq = parsed.questions.find(x => x.id === q.id);
                return {
                    ...q,
                    errorCount: sq ? (sq.errorCount || 0) : 0,
                    correctCount: sq ? (sq.correctCount || 0) : 0
                };
            });
        } catch(e) {
            console.error("Error parsing saved data", e);
            setupFreshData();
        }
    } else {
        setupFreshData();
    }
    renderEvaluation();
}

function setupFreshData() {
    appState.questions = initialData.map(q => ({...q, errorCount: 0, correctCount: 0}));
}

function saveData() {
    localStorage.setItem('grammarAppData', JSON.stringify({
        questions: appState.questions.map(q => ({id: q.id, errorCount: q.errorCount, correctCount: q.correctCount}))
    }));
}

function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`#tab-${tabId}`).classList.add('active');
    
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelector(`#${tabId}-view`).classList.add('active');
    
    if(tabId === 'evaluation') {
        renderEvaluation();
    }
}

function getChallengeQuestions() {
    let pool = [];
    appState.questions.forEach(q => {
        let weight = Math.max(1, 1 + (q.errorCount * 3) - (q.correctCount * 0.5));
        weight = Math.floor(weight);
        for(let i=0; i<weight; i++){
            pool.push(q);
        }
    });

    let selected = [];
    while(selected.length < CHALLENGE_SIZE && pool.length > 0) {
        let idx = Math.floor(Math.random() * pool.length);
        let checkQ = pool[idx];
        if(!selected.includes(checkQ)) {
            selected.push(checkQ);
        }
        pool = pool.filter(item => item.id !== checkQ.id); 
    }
    
    if (selected.length < CHALLENGE_SIZE) {
        let remaining = appState.questions.filter(q => !selected.includes(q));
        while(selected.length < CHALLENGE_SIZE && remaining.length > 0) {
            selected.push(remaining.pop());
        }
    }
    
    // Đảo ngẫu nhiên vị trí các câu hỏi trong vòng này
    return selected.sort(() => Math.random() - 0.5);
}

function startChallenge() {
    appState.sessionStats = { total: 0, correct: 0 };
    const selectedQs = getChallengeQuestions();
    appState.challenge = {
        active: true,
        pool: selectedQs,
        currentIndex: 0,
        results: [],
        score: 0
    };
    renderQuestion();
}

function renderQuestion() {
    const container = document.getElementById('challenge-container');
    const ch = appState.challenge;
    
    if(ch.currentIndex >= ch.pool.length) {
        endChallenge();
        return;
    }

    const q = ch.pool[ch.currentIndex];
    const progress = ((ch.currentIndex) / ch.pool.length) * 100;
    
    // Mảng các đáp án được hiển thị bằng các nút ngắn gọn A, B, C, D
    const optionKeys = ['A', 'B', 'C', 'D'];
    const optionsHtml = optionKeys.map(key => {
        return `<button class="option-btn center-text" id="btn-${key}" onclick="selectOption('${key}')">
                    <span class="letter">${key}</span>
                </button>`;
    }).join('');

    container.innerHTML = `
        <div class="question-card fade-in" style="animation: none; opacity: 1;">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:1rem; color:var(--text-muted); font-size:0.9rem;">
                <span>Câu ${ch.currentIndex + 1} / ${ch.pool.length}</span>
            </div>
            <div class="question-text">${q.sentence}</div>
            <div class="options-grid" style="grid-template-columns: repeat(4, 1fr);">
                ${optionsHtml}
            </div>
            <div id="feedback-container" style="display:none; text-align:left; margin-top:1.5rem;"></div>
            <button id="next-btn" class="btn-primary" style="display:none; width:100%; margin-top:1rem;" onclick="nextQuestion()">Câu tiếp theo</button>
        </div>
    `;
    
    const card = container.querySelector('.question-card');
    card.classList.remove('fade-in');
    void card.offsetWidth;
    card.classList.add('fade-in');
}

function selectOption(selectedKey) {
    const ch = appState.challenge;
    const q = ch.pool[ch.currentIndex];
    const isCorrect = selectedKey === q.answer;
    
    const globalQ = appState.questions.find(x => x.id === q.id);
    if(isCorrect) {
        globalQ.correctCount++;
        appState.sessionStats.correct++;
        ch.score++;
    } else {
        globalQ.errorCount++;
    }
    appState.sessionStats.total++;
    saveData();
    
    ch.results.push({
        question: q,
        selected: selectedKey,
        isCorrect: isCorrect
    });
    
    // Vô hiệu hoá tất cả các nút
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(btn => {
        btn.disabled = true;
        const letter = btn.querySelector('.letter').innerText;
        // Đổi màu nút chọn
        if(letter === selectedKey) {
            btn.classList.add('selected');
            btn.style.backgroundColor = isCorrect ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)";
            btn.style.borderColor = isCorrect ? "var(--correct)" : "var(--wrong)";
        }
        // Hiển thị nút đúng
        if(letter === q.answer && !isCorrect) {
            btn.style.borderColor = "var(--correct)";
            btn.style.boxShadow = "0 0 10px rgba(16, 185, 129, 0.4)";
        }
    });

    // Hiện giải thích chi tiết ngay lập tức
    const fbContainer = document.getElementById('feedback-container');
    fbContainer.style.display = 'block';
    fbContainer.innerHTML = `
        <div class="explanation">
            <div style="font-weight: bold; margin-bottom: 0.5rem; color: ${isCorrect ? 'var(--correct)' : 'var(--wrong)'};">
                ${isCorrect ? '✅ Chính xác!' : '❌ Rất tiếc, câu trả lời chưa đúng.'}
            </div>
            <strong>Đáp án đúng là: ${q.answer}</strong><br/>
            ${q.explanation}
        </div>
    `;

    document.getElementById('next-btn').style.display = 'block';
}

function nextQuestion() {
    appState.challenge.currentIndex++;
    renderQuestion();
}

function endChallenge() {
    appState.challenge.active = false;
    switchTab('evaluation');
    
    document.getElementById('recent-results').style.display = 'block';
    document.getElementById('round-score').innerText = `${appState.challenge.score} / ${CHALLENGE_SIZE}`;
    
    const list = document.getElementById('recent-results-list');
    list.innerHTML = '';
    
    appState.challenge.results.forEach((res, i) => {
        list.appendChild(createResultHTML(res.question, res.selected, res.isCorrect, i+1));
    });
    
    const cContainer = document.getElementById('challenge-container');
    cContainer.innerHTML = `
        <div class="welcome-screen fade-in">
            <div class="icon-pulse">🎮</div>
            <h2>Tiếp tục thử thách?</h2>
            <p>Tuyệt vời! Bạn có muốn làm tiếp để củng cố trình độ ngữ pháp không? Càng làm sai, hệ thống càng nhắc lại nhiều lần.</p>
            <button class="btn-primary start-btn" onclick="startChallenge()">Chơi lại từ đầu (Restart) 🔄</button>
        </div>
    `;
}

function createResultHTML(q, selected, isCorrect, indexStr = "") {
    const div = document.createElement('div');
    div.className = `result-item status-${isCorrect ? 'correct' : 'wrong'}`;
    
    const userAnswerText = q.options[selected] || "Chưa chọn";
    const correctAnswerText = q.options[q.answer];
    
    div.innerHTML = `
        <div class="result-question">${indexStr ? indexStr+'. ' : ''}${q.sentence}</div>
        <div class="result-details">
            <div>
                <div class="label">Bạn chọn:</div>
                <div class="val ${isCorrect ? 'correct' : 'wrong'}">${selected}. ${userAnswerText}</div>
            </div>
            ${!isCorrect ? `
            <div>
                <div class="label">Đáp án đúng:</div>
                <div class="val correct">${q.answer}. ${correctAnswerText}</div>
            </div>
            ` : ''}
        </div>
        <div class="explanation">
            <strong>💡 Giải thích chi tiết:</strong><br/> ${q.explanation}
        </div>
    `;
    return div;
}

function renderEvaluation() {
    document.getElementById('stat-total').innerText = appState.sessionStats.total;
    document.getElementById('stat-correct').innerText = appState.sessionStats.correct;
    
    let acc = 0;
    if(appState.sessionStats.total > 0) {
        acc = Math.round((appState.sessionStats.correct / appState.sessionStats.total) * 100);
    }
    document.getElementById('stat-accuracy').innerText = acc + '%';
    
    const weakList = document.getElementById('weak-points-list');
    weakList.innerHTML = '';
    
    const weakQs = [...appState.questions]
                    .filter(q => q.errorCount > 0)
                    .sort((a,b) => b.errorCount - a.errorCount);
                    
    if(weakQs.length === 0) {
        weakList.innerHTML = '<div class="no-data">Bạn chưa có lỗi sai nào trong hệ thống! Chúc mừng nhé! 🌟</div>';
    } else {
        weakQs.slice(0, 5).forEach(q => {
            const div = document.createElement('div');
            div.className = `result-item status-wrong`;
            div.innerHTML = `
                <div style="display:flex; justify-content:space-between; margin-bottom: 1rem;">
                    <div class="result-question" style="flex:1; margin-bottom:0;">${q.sentence}</div>
                    <div style="background:var(--wrong); color:white; padding:0.2rem 0.6rem; border-radius:1rem; font-size:0.8rem; font-weight:bold; height:fit-content; white-space:nowrap; margin-left:1rem;">
                        Sai ${q.errorCount} lần
                    </div>
                </div>
                <div class="result-details" style="grid-template-columns: 1fr;">
                    <div>
                        <div class="label">Đáp án đúng cần ghi nhớ:</div>
                        <div class="val correct">${q.answer}. ${q.options[q.answer]}</div>
                    </div>
                </div>
                <div class="explanation">
                    <strong>💡 Chú ý:</strong> ${q.explanation}
                </div>
            `;
            weakList.appendChild(div);
        });
    }
    
    if(!appState.challenge.active && appState.challenge.results.length === 0) {
        document.getElementById('recent-results').style.display = 'none';
        
        const cContainer = document.getElementById('challenge-container');
        if(!cContainer.querySelector('.start-btn')) {
            cContainer.innerHTML = `
                <div class="welcome-screen fade-in">
                    <div class="icon-pulse">🎮</div>
                    <h2>Sẵn sàng cho thử thách?</h2>
                    <p>Hệ thống tự động chấm điểm ngay khi bạn làm bài. Nhấn nút bên dưới để bắt đầu bộ 5 câu ngẫu nhiên mới nhất!</p>
                    <button class="btn-primary start-btn" onclick="startChallenge()">Bắt đầu ngay 🚀</button>
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', init);
