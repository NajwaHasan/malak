// ==================== EXAM APPLICATION LOGIC ====================

// ===== STATE MANAGEMENT =====
let currentBatch = 0;
let currentQuestionIndex = 0;
let batchQuestions = [];
let userAnswers = [];
let batchResults = [];
let hasAnswered = false;
let reviewMode = false;
let incorrectQuestions = [];
const BATCH_SIZE = 20;
let totalBatches = 0;

// ===== INITIALIZATION =====
function startExam() {
    totalBatches = Math.ceil(questionsDatabase.length / BATCH_SIZE);
    document.getElementById('welcomeScreen').classList.add('hidden');
    document.getElementById('progressContainer').classList.remove('hidden');
    document.getElementById('questionSection').classList.remove('hidden');
    
    currentBatch = 0;
    loadBatch();
}

function loadBatch() {
    const startIdx = currentBatch * BATCH_SIZE;
    const endIdx = Math.min(startIdx + BATCH_SIZE, questionsDatabase.length);
    batchQuestions = questionsDatabase.slice(startIdx, endIdx);
    
    currentQuestionIndex = 0;
    userAnswers = new Array(batchQuestions.length).fill(null);
    batchResults = new Array(batchQuestions.length).fill(false);
    reviewMode = false;
    incorrectQuestions = [];
    
    updateProgress();
    displayQuestion();
}

// ===== QUESTION DISPLAY =====
function displayQuestion() {
    if (currentQuestionIndex >= batchQuestions.length) {
        showBatchComplete();
        return;
    }

    hasAnswered = userAnswers[currentQuestionIndex] !== null;
    const question = batchQuestions[currentQuestionIndex];
    
    // Update question number and text
    document.getElementById('questionNumber').textContent = 
        `Question ${currentQuestionIndex + 1} of ${batchQuestions.length}`;
    document.getElementById('questionText').textContent = question.q;
    
    // Create options
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    
    const labels = ['A', 'B', 'C', 'D'];
    question.opts.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        if (hasAnswered) optionDiv.classList.add('disabled');
        
        optionDiv.innerHTML = `
            <span class="option-label">${labels[index]})</span>
            <span>${option}</span>
        `;
        
        // Apply colors if already answered
        if (hasAnswered) {
            if (index === question.ans) {
                optionDiv.classList.add('correct');
            }
            if (index === userAnswers[currentQuestionIndex] && index !== question.ans) {
                optionDiv.classList.add('incorrect');
            }
        }
        
        // Add click handler only if not answered
        if (!hasAnswered) {
            optionDiv.onclick = () => selectAnswer(index);
        }
        
        optionsContainer.appendChild(optionDiv);
    });
    
    // Update button state and feedback
    const nextBtn = document.getElementById('nextBtn');
    const feedback = document.getElementById('feedback');
    
    if (hasAnswered) {
        nextBtn.disabled = false;
        const isCorrect = userAnswers[currentQuestionIndex] === question.ans;
        feedback.className = `feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        feedback.textContent = isCorrect ? 
            '✓ Correct! Well done!' : 
            '✗ Incorrect. The correct answer is highlighted in green.';
        feedback.classList.remove('hidden');
    } else {
        nextBtn.disabled = true;
        feedback.classList.add('hidden');
    }
    
    updateProgress();
}

// ===== ANSWER SELECTION =====
function selectAnswer(selectedIndex) {
    if (hasAnswered) return;
    
    const question = batchQuestions[currentQuestionIndex];
    const isCorrect = selectedIndex === question.ans;
    
    // Store answer and result
    userAnswers[currentQuestionIndex] = selectedIndex;
    batchResults[currentQuestionIndex] = isCorrect;
    hasAnswered = true;
    
    // If incorrect, add to review list
    if (!isCorrect && !reviewMode) {
        incorrectQuestions.push({
            ...question,
            originalIndex: currentQuestionIndex,
            userAnswer: selectedIndex
        });
    }
    
    // Update display
    displayQuestion();
}

// ===== NAVIGATION =====
function nextQuestion() {
    currentQuestionIndex++;
    displayQuestion();
}

// ===== PROGRESS TRACKING =====
function updateProgress() {
    const answeredCount = userAnswers.filter(a => a !== null).length;
    const percentage = Math.round((answeredCount / batchQuestions.length) * 100);
    
    document.getElementById('currentQuestionNum').textContent = answeredCount;
    document.getElementById('totalInBatch').textContent = batchQuestions.length;
    document.getElementById('currentBatch').textContent = currentBatch + 1;
    document.getElementById('totalBatches').textContent = totalBatches;
    
    const progressFill = document.getElementById('progressFill');
    progressFill.style.width = percentage + '%';
    progressFill.textContent = percentage + '%';
}

// ===== BATCH COMPLETION =====
function showBatchComplete() {
    document.getElementById('questionSection').classList.add('hidden');
    document.getElementById('batchCompleteScreen').classList.remove('hidden');
    
    const correctCount = batchResults.filter(r => r).length;
    const incorrectCount = batchResults.length - correctCount;
    const accuracy = Math.round((correctCount / batchResults.length) * 100);
    
    document.getElementById('batchScore').textContent = `${correctCount}/${batchResults.length}`;
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('incorrectCount').textContent = incorrectCount;
    document.getElementById('accuracyPercent').textContent = accuracy + '%';
    
    // Show/hide next batch button
    const nextBatchBtn = document.getElementById('nextBatchBtn');
    const reviewBtn = document.getElementById('reviewBtn');
    
    if (currentBatch + 1 >= totalBatches) {
        nextBatchBtn.textContent = '🏆 View Final Results';
        nextBatchBtn.onclick = showFinalResults;
    } else {
        nextBatchBtn.textContent = 'Continue to Next Batch →';
        nextBatchBtn.onclick = nextBatch;
    }
    
    // Show/hide review button
    if (incorrectQuestions.length === 0) {
        reviewBtn.style.display = 'none';
    } else {
        reviewBtn.style.display = 'inline-block';
    }
}

// ===== BATCH ACTIONS =====
function nextBatch() {
    currentBatch++;
    if (currentBatch >= totalBatches) {
        showFinalResults();
        return;
    }
    
    document.getElementById('batchCompleteScreen').classList.add('hidden');
    document.getElementById('questionSection').classList.remove('hidden');
    loadBatch();
}

function retakeBatch() {
    document.getElementById('batchCompleteScreen').classList.add('hidden');
    document.getElementById('questionSection').classList.remove('hidden');
    
    currentQuestionIndex = 0;
    userAnswers = new Array(batchQuestions.length).fill(null);
    batchResults = new Array(batchQuestions.length).fill(false);
    reviewMode = false;
    incorrectQuestions = [];
    
    displayQuestion();
}

function reviewIncorrect() {
    document.getElementById('batchCompleteScreen').classList.add('hidden');
    document.getElementById('questionSection').classList.remove('hidden');
    
    reviewMode = true;
    batchQuestions = incorrectQuestions;
    currentQuestionIndex = 0;
    userAnswers = new Array(batchQuestions.length).fill(null);
    batchResults = new Array(batchQuestions.length).fill(false);
    incorrectQuestions = [];
    
    displayQuestion();
}

// ===== FINAL RESULTS =====
function showFinalResults() {
    document.getElementById('batchCompleteScreen').classList.add('hidden');
    document.getElementById('finalResultsScreen').classList.remove('hidden');
    
    // Calculate overall statistics
    const totalCorrect = batchResults.filter(r => r).length;
    const totalQuestions = batchResults.length;
    const finalAccuracy = Math.round((totalCorrect / totalQuestions) * 100);
    
    document.getElementById('finalScore').textContent = `${totalCorrect}/${totalQuestions}`;
    document.getElementById('totalQuestions').textContent = totalQuestions;
    document.getElementById('finalCorrect').textContent = totalCorrect;
    document.getElementById('finalAccuracy').textContent = finalAccuracy + '%';
}

function restartExam() {
    document.getElementById('finalResultsScreen').classList.add('hidden');
    document.getElementById('welcomeScreen').classList.remove('hidden');
    
    // Reset all state
    currentBatch = 0;
    currentQuestionIndex = 0;
    batchQuestions = [];
    userAnswers = [];
    batchResults = [];
    hasAnswered = false;
    reviewMode = false;
    incorrectQuestions = [];
}
