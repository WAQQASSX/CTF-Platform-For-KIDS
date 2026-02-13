// ===== FIREBASE CONFIG & INITIALIZATION =====
let db = null;
let firebaseReady = false;

// 🔒 IMPORTANT: Firebase config should come from environment variables
// Never commit real credentials to GitHub. Use .env or environment variables instead
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "YOUR_API_KEY_HERE",
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "your-project.firebaseapp.com",
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "your-project",
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "your-project.appspot.com",
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
    appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000"
};

// Initialize Firebase when page loads
window.addEventListener("load", () => {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        firebaseReady = true;
        console.log("✅ Firebase initialized successfully");
        loadFromCloud();
        subscribeToLiveUpdates();
    } catch (error) {
        console.error("Firebase init error:", error);
        firebaseReady = false;
    }
    
    const landingPage = document.getElementById("landingPage");
    if (landingPage) landingPage.style.display = "block";
});

// ===== GAME DATA =====
const challenges = [
    {
        id: 1,
        title: "Challenge 1: Base64 Mystery",
        lore: "QUJDQmFua3tIYWNraW5nX2lzX2Z1bn0=",
        hint: "What is Base64?",
        answer: "Flag{Hacking_is_fun}",
        points: 100,
        type: "standard"
    },
    {
        id: 2,
        title: "Challenge 2: Web Secrets",
        lore: "A website with Hello World",
        note: "Display: Hello World",
        answer: "Flag{WOW_Web_Hacking;}}",
        hint: "Right click > Inspect element",
        points: 150,
        type: "web"

    }
];

// ===== GAME STATE =====
let currentTeam = null;
let teamNames = { 1: "Team 1", 2: "Team 2" };
let currentChallengeIndex = 0;
let scores = { 1: 0, 2: 0 };
let completedChallenges = { 1: {}, 2: {} };
let attempts = { 1: {}, 2: {} };
let isOnline = true;

// ===== INITIALIZATION =====
function initGame() {
    attempts[1] = { 0: 0, 1: 0, 2: 0 };
    attempts[2] = { 0: 0, 1: 0, 2: 0 };
    completedChallenges[1] = {};
    completedChallenges[2] = {};
    
    renderChallengeList();
    
    // Offline/online tracking
    window.addEventListener("online", () => {
        isOnline = true;
        updateFirebaseStatus();
        syncToCloud();
    });
    
    window.addEventListener("offline", () => {
        isOnline = false;
        updateFirebaseStatus();
    });
}

function startGameWithName(teamNumber) {
    const nameInput = document.getElementById("teamName");
    const teamName = nameInput.value.trim();
    
    if (!teamName) {
        alert("Please enter a team name!");
        return;
    }
    
    teamNames[teamNumber] = teamName;
    startGame(teamNumber);
}

function startGame(teamNumber) {
    currentTeam = teamNumber;
    document.getElementById("landingPage").style.display = "none";
    document.getElementById("gamePage").style.display = "block";
    document.getElementById("currentTeam").textContent = teamNames[teamNumber];
    updateScoreDisplay();
    initGame();
    selectChallenge(0);
    playSound("start");
}

function backToTeamSelection() {
    currentTeam = null;
    document.getElementById("gamePage").style.display = "none";
    document.getElementById("landingPage").style.display = "block";
    document.getElementById("teamName").value = "";
    document.getElementById("teamName").focus();
}

// ===== UI RENDERING =====
function renderChallengeList() {
    // Use existing HTML panel instead of creating a new one
    const existingPanel = document.querySelector(".challenges-panel");
    if (!existingPanel) {
        console.log("Challenge panel not found in HTML");
        return;
    }
    
    let html = "<h3>Challenges</h3>";
    
    challenges.forEach((challenge, index) => {
        const isActive = index === currentChallengeIndex ? "active" : "";
        const isCompleted = completedChallenges[currentTeam]?.[index] ? "completed" : "";
        html += `
            <div class="challenge-item ${isActive} ${isCompleted}" 
                 onclick="selectChallenge(${index})">
                Challenge ${index + 1}
            </div>
        `;
    });
    
    existingPanel.innerHTML = html;
}

function selectChallenge(index) {
    currentChallengeIndex = index;
    renderChallengeList();
    displayChallenge(index);
    playSound("select");
}

function displayChallenge(index) {
    const challenge = challenges[index];
    const container = document.getElementById("challengeDisplay");
    const isCompleted = completedChallenges[currentTeam]?.[index];

    let html = `<div class="challenge-lore">
        <h3>${challenge.title}</h3>
        <p><strong>Lore:</strong></p>
        <p>${challenge.lore}</p>`;

    if (challenge.type === "web") {
        html += `<div class="special-note">📝 ${challenge.note}</div>
                <div style="background: white; padding: 20px; border-radius: 5px; text-align: center; margin: 15px 0; border: 2px dashed #667eea;">
                    <h2 style="color: #667eea;">Hello World</h2>
                </div>`;
    }

    html += `</div>`;

    if (isCompleted) {
        html += `<div class="challenge-complete-box">
            <div class="complete-checkmark">✅</div>
            <div>Challenge Completed!</div>
            <div class="complete-info">+${challenge.points} Points</div>
            <div class="complete-time">Attempts: ${attempts[currentTeam][index]}</div>
        </div>`;
    } else {
        html += `<div class="challenge-controls">
            <input type="text" id="answerInput" placeholder="Enter flag (Flag{...})" 
                   onkeypress="if(event.key==='Enter') submitAnswer()">
            <button class="btn btn-submit" onclick="submitAnswer()">Submit</button>
            <button class="btn btn-hint" onclick="toggleHint()">💡 Hint</button>
        </div>
        
        <div class="hint-box" id="hintBox">
            <h4>💡 Hint:</h4>
            <p>${challenge.hint}</p>
        </div>

        <div class="challenge-stats">
            <span class="attempts-counter">Attempts: <strong>${attempts[currentTeam][index]}</strong></span>
            <span class="points-display">Points: <strong>+${challenge.points}</strong></span>
        </div>

        <div class="feedback" id="feedback"></div>`;
    }

    container.innerHTML = html;
    
    setTimeout(() => {
        const input = document.getElementById("answerInput");
        if (input) input.focus();
    }, 100);
}

function toggleHint() {
    const hintBox = document.getElementById("hintBox");
    if (!hintBox) return;
    hintBox.style.display = hintBox.style.display === "none" ? "block" : "none";
    playSound("hint");
}

// ===== ANSWER SUBMISSION =====
function submitAnswer() {
    const input = document.getElementById("answerInput");
    const userAnswer = input.value.trim();
    const challenge = challenges[currentChallengeIndex];
    const feedback = document.getElementById("feedback");

    attempts[currentTeam][currentChallengeIndex]++;

    if (userAnswer.toLowerCase() === challenge.answer.toLowerCase()) {
        completedChallenges[currentTeam][currentChallengeIndex] = true;
        scores[currentTeam] += challenge.points;
        
        updateScoreDisplay();
        renderChallengeList();
        syncToCloud();
        
        feedback.className = "feedback success";
        feedback.innerHTML = `✅ Correct! +${challenge.points} points awarded!`;
        feedback.style.display = "block";
        playSound("success");

        setTimeout(() => {
            displayChallenge(currentChallengeIndex);
        }, 1500);
    } else {
        feedback.className = "feedback error";
        feedback.innerHTML = `❌ Incorrect! Attempt #${attempts[currentTeam][currentChallengeIndex]}. Try again!`;
        feedback.style.display = "block";
        input.parentElement.classList.add("shake");
        playSound("error");

        setTimeout(() => {
            input.parentElement.classList.remove("shake");
        }, 500);
    }

    input.value = "";
}

// ===== SCORE MANAGEMENT =====
function updateScoreDisplay() {
    document.getElementById("currentScore").textContent = `${scores[currentTeam]} Points`;
    
    const scoreTeam1 = document.getElementById("scoreTeamA");
    const scoreTeam2 = document.getElementById("scoreTeamB");
    
    scoreTeam1.textContent = scores[1];
    scoreTeam2.textContent = scores[2];
    
    // Update team name labels
    const team1Label = scoreTeam1.parentElement.querySelector(".team-name");
    const team2Label = scoreTeam2.parentElement.querySelector(".team-name");
    if (team1Label) team1Label.textContent = teamNames[1];
    if (team2Label) team2Label.textContent = teamNames[2];
    
    scoreTeam1.parentElement.classList.add("score-update");
    scoreTeam2.parentElement.classList.add("score-update");

    setTimeout(() => {
        scoreTeam1.parentElement.classList.remove("score-update");
        scoreTeam2.parentElement.classList.remove("score-update");
    }, 600);
}

// ===== FIREBASE FUNCTIONS =====
function syncToCloud() {
    if (!isOnline || !currentTeam || !db || !firebaseReady) return;
    
    db.collection("ctf_game").doc("scores").set({
        "Team 1 Name": teamNames[1],
        "Team 2 Name": teamNames[2],
        "Team 1 Score": scores[1],
        "Team 2 Score": scores[2],
        "Team 1 Completed": completedChallenges[1],
        "Team 2 Completed": completedChallenges[2],
        "Team 1 Attempts": attempts[1],
        "Team 2 Attempts": attempts[2],
        timestamp: new Date()
    }).then(() => {
        updateFirebaseStatus();
    }).catch(error => {
        console.error("Sync error:", error);
        updateFirebaseStatus();
    });
}

function loadFromCloud() {
    if (!db || !firebaseReady) {
        console.log("Firebase not ready for loading");
        return;
    }
    
    db.collection("ctf_game").doc("scores").get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                teamNames[1] = data["Team 1 Name"] || "Team 1";
                teamNames[2] = data["Team 2 Name"] || "Team 2";
                scores[1] = data["Team 1 Score"] || 0;
                scores[2] = data["Team 2 Score"] || 0;
                completedChallenges[1] = data["Team 1 Completed"] || {};
                completedChallenges[2] = data["Team 2 Completed"] || {};
                attempts[1] = data["Team 1 Attempts"] || { 0: 0, 1: 0, 2: 0 };
                attempts[2] = data["Team 2 Attempts"] || { 0: 0, 1: 0, 2: 0 };
                updateScoreDisplay();
            }
        })
        .catch(error => console.error("Load error:", error));
}

function subscribeToLiveUpdates() {
    if (!db || !firebaseReady) {
        console.log("Firebase not ready for subscriptions");
        return;
    }
    
    db.collection("ctf_game").doc("scores").onSnapshot(
        (doc) => {
            if (doc.exists) {
                const data = doc.data();
                teamNames[1] = data["Team 1 Name"] || "Team 1";
                teamNames[2] = data["Team 2 Name"] || "Team 2";
                scores[1] = data["Team 1 Score"] || 0;
                scores[2] = data["Team 2 Score"] || 0;
                completedChallenges[1] = data["Team 1 Completed"] || {};
                completedChallenges[2] = data["Team 2 Completed"] || {};
                
                updateScoreDisplay();
                if (currentTeam) renderChallengeList();
                updateFirebaseStatus();
            }
        },
        (error) => {
            console.error("Subscription error:", error);
            updateFirebaseStatus();
        }
    );
}

function updateFirebaseStatus() {
    const status = document.getElementById("firebaseStatus");
    if (!status) return;
    
    if (isOnline) {
        status.textContent = "🔒 Connected";
        status.classList.remove("offline");
    } else {
        status.textContent = "📡 Offline Mode";
        status.classList.add("offline");
    }
}

// ===== SOUND EFFECTS =====
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        let frequency, duration;
        
        switch(type) {
            case "success":
                frequency = 800;
                duration = 0.3;
                break;
            case "error":
                frequency = 300;
                duration = 0.2;
                break;
            case "hint":
                frequency = 600;
                duration = 0.15;
                break;
            case "select":
                frequency = 500;
                duration = 0.05;
                break;
            case "start":
                frequency = 700;
                duration = 0.3;
                break;
            default:
                frequency = 440;
                duration = 0.1;
        }
        
        oscillator.frequency.value = frequency;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        console.log("Audio not supported");
    }
}

// ===== PAGE LOAD =====
// Firebase initialization moved to the top in the load event

