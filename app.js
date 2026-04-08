let appState = {
    questions: [],
    stats: { total: 0, correct: 0 },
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
            appState.stats = parsed.stats || { total: 0, correct: 0 };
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
        questions: appState.questions.map(q => ({id: q.id, errorCount: q.errorCount, correctCount: q.correctCount})),
        stats: appState.stats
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
    
    return selected;
}

function startChallenge() {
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
    
    const optionsHtml = Object.keys(q.options).map(key => {
        return `<button class="option-btn" onclick="selectOption('${key}')">
                    <span class="letter">${key}</span>
                    <span class="text">${q.options[key]}</span>
                </button>`;
    }).join('');

    // Highlight finding errors by coloring option letters A, B, C, D in text if needed
    // The provided prompts are sentences with highlighted errors. I'll just render it as bold text for A/B/C/D
    const formattedSentence = q.sentence;

    container.innerHTML = `
        <div class="question-card fade-in" style="animation: none; opacity: 1;">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:1rem; color:var(--text-muted); font-size:0.9rem;">
                <span>Câu ${ch.currentIndex + 1} / ${ch.pool.length}</span>
            </div>
            <div class="question-text">${formattedSentence}</div>
            <div class="options-grid">
                ${optionsHtml}
            </div>
        </div>
    `;
    
    // reset animation to make it smooth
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
        appState.stats.correct++;
        ch.score++;
    } else {
        globalQ.errorCount++;
    }
    appState.stats.total++;
    saveData();
    
    ch.results.push({
        question: q,
        selected: selectedKey,
        isCorrect: isCorrect
    });
    
    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(btn => {
        btn.disabled = true;
        const letter = btn.querySelector('.letter').innerText;
        if(letter === selectedKey) {
            btn.classList.add('selected');
        }
    });

    setTimeout(() => {
        ch.currentIndex++;
        renderQuestion();
    }, 400); 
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
    
    // Show welcome screen again in challenge tab for the future
    const cContainer = document.getElementById('challenge-container');
    cContainer.innerHTML = `
        <div class="welcome-screen fade-in">
            <div class="icon-pulse">🎮</div>
            <h2>Tiếp tục thử thách?</h2>
            <p>Tuyệt vời! Bạn có muốn làm tiếp 5 câu nữa để củng cố trình độ ngữ pháp không? Thuật toán sẽ chọn câu phù hợp.</p>
            <button class="btn-primary start-btn" onclick="startChallenge()">Làm vòng mới 🚀</button>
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
    document.getElementById('stat-total').innerText = appState.stats.total;
    document.getElementById('stat-correct').innerText = appState.stats.correct;
    
    let acc = 0;
    if(appState.stats.total > 0) {
        acc = Math.round((appState.stats.correct / appState.stats.total) * 100);
    }
    document.getElementById('stat-accuracy').innerText = acc + '%';
    
    const weakList = document.getElementById('weak-points-list');
    weakList.innerHTML = '';
    
    const weakQs = [...appState.questions]
                    .filter(q => q.errorCount > 0)
                    .sort((a,b) => b.errorCount - a.errorCount);
                    
    if(weakQs.length === 0) {
        weakList.innerHTML = '<div class="no-data">Bạn chưa có câu nào làm sai cả! Tiếp tục phát huy nhé! 🌟</div>';
    } else {
        weakQs.slice(0, 10).forEach(q => {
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
                    <p>Hoàn thành bộ 5 câu hỏi ngữ pháp. Hệ thống học tập thông minh sẽ tăng tỷ lệ xuất hiện các câu bạn làm sai, giúp bạn học từ lỗi sai và ghi nhớ lâu hơn!</p>
                    <button class="btn-primary start-btn" onclick="startChallenge()">Bắt đầu ngay 🚀</button>
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', init);
