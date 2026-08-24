(function() {
    window.Voyager = window.Voyager || {};

    let db;
    let auth;

    function initFirebase() {
        if (typeof firebase !== 'undefined' && firebase.app) {
            try {
                db = firebase.app().firestore();
                auth = firebase.auth();
                auth.signInAnonymously().catch(error => {
                    console.error("Error signing in anonymously:", error);
                });
            } catch (e) {
                console.error("Firebase initialization failed:", e);
            }
        } else {
            console.warn("Firebase global not found. Ensure reserved URLs are loaded.");
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFirebase);
    } else {
        initFirebase();
    }

    function getLeaderboardScreen() {
        let screen = document.getElementById('leaderboard-screen');
        if (!screen) {
            screen = document.createElement('div');
            screen.id = 'leaderboard-screen';
            screen.style.position = 'absolute';
            screen.style.top = '0';
            screen.style.left = '0';
            screen.style.width = '100%';
            screen.style.height = '100%';
            screen.style.backgroundColor = 'rgba(0,0,0,0.9)';
            screen.style.color = '#fff';
            screen.style.display = 'none';
            screen.style.flexDirection = 'column';
            screen.style.alignItems = 'center';
            screen.style.justifyContent = 'center';
            screen.style.fontFamily = 'monospace';
            screen.style.zIndex = '100';

            const container = document.getElementById('game-container') || document.body;
            container.appendChild(screen);
        }
        return screen;
    }

    window.Voyager.showLeaderboard = async function(score) {
        if (!db || !auth) {
            initFirebase();
        }

        const screen = getLeaderboardScreen();
        screen.style.display = 'flex';
        screen.innerHTML = `
            <style>
                #leaderboard-screen h1 { color: #a8ff5c; }
                #leaderboard-list { list-style: none; padding: 0; margin: 20px 0; min-width: 300px; font-size: 18px;}
                #leaderboard-list li { display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px dashed #444; padding-bottom: 4px;}
                .initials-input { background: none; border: 1px solid #00ffff; color: #00ffff; font-family: monospace; font-size: 18px; padding: 5px; width: 60px; text-transform: uppercase; text-align: center; outline: none; }
                .submit-btn { background: #00ffff; color: #000; border: none; padding: 8px 15px; font-family: monospace; font-size: 16px; cursor: pointer; margin-left: 10px; font-weight: bold; }
                .submit-btn:hover { background: #fff; }
                .submit-btn:disabled { background: #555; color: #888; cursor: not-allowed; }
                .prompt-text { margin-top: 20px; color: #ff0055; opacity: 0.8;}
            </style>
            <h1>MISSION ACCOMPLISHED</h1>
            <h2>Your Score: ${score}</h2>
            
            <div id="submission-area" style="margin: 20px 0; display: flex; align-items: center; flex-direction: column;">
                <p style="margin-bottom: 10px;">Enter 3 initials for the record:</p>
                <div style="display: flex;">
                    <input type="text" id="initials-input" class="initials-input" maxlength="3" autocomplete="off" />
                    <button id="submit-score-btn" class="submit-btn">SUBMIT</button>
                </div>
            </div>
            
            <h3 style="margin-top: 20px;">TOP VOYAGERS</h3>
            <ul id="leaderboard-list">
                <li>Loading scores...</li>
            </ul>
            
            <p class="prompt-text">[Press ENTER to restart]</p>
        `;

        const input = document.getElementById('initials-input');
        const submitBtn = document.getElementById('submit-score-btn');
        const list = document.getElementById('leaderboard-list');
        const submissionArea = document.getElementById('submission-area');
        
        input.focus();

        async function loadScores() {
            if (!db) {
                list.innerHTML = '<li>Database not connected.</li>';
                return;
            }
            try {
                const snapshot = await db.collection('scores')
                    .orderBy('score', 'desc')
                    .limit(10)
                    .get();
                
                list.innerHTML = '';
                if (snapshot.empty) {
                    list.innerHTML = '<li>No scores yet. Be the first!</li>';
                } else {
                    snapshot.forEach(doc => {
                        const data = doc.data();
                        const li = document.createElement('li');
                        
                        const nameSpan = document.createElement('span');
                        nameSpan.textContent = (data.initials || '???').toUpperCase();
                        
                        const scoreSpan = document.createElement('span');
                        scoreSpan.textContent = data.score || 0;
                        
                        li.appendChild(nameSpan);
                        li.appendChild(scoreSpan);
                        list.appendChild(li);
                    });
                }
            } catch (err) {
                console.error("Error fetching scores", err);
                list.innerHTML = '<li>Error loading scores.</li>';
            }
        }
        
        await loadScores();

        async function submitScore() {
            let initials = input.value.trim().toUpperCase();
            if (!initials) initials = "???";
            
            submitBtn.disabled = true;
            input.disabled = true;
            
            if (db) {
                try {
                    await db.collection('scores').add({
                        initials: initials,
                        score: score,
                        timestamp: firebase.firestore.FieldValue.serverTimestamp()
                    });
                    submissionArea.innerHTML = '<p style="color:#00ffff; font-size: 18px;">Score submitted!</p>';
                    await loadScores(); // Refresh the list
                } catch (err) {
                    console.error("Error saving score", err);
                    submissionArea.innerHTML = '<p style="color:#ff0055; font-size: 18px;">Failed to submit.</p>';
                    submitBtn.disabled = false;
                    input.disabled = false;
                }
            } else {
                submissionArea.innerHTML = '<p style="color:#ff0055; font-size: 18px;">Database not connected.</p>';
            }
        }

        submitBtn.addEventListener('click', submitScore);
        
        function handleKeydown(e) {
            if (e.key === 'Enter') {
                if (!input.disabled && document.activeElement === input) {
                    submitScore();
                    input.blur();
                } else {
                    restart();
                }
            }
        }

        document.addEventListener('keydown', handleKeydown);

        function restart() {
            document.removeEventListener('keydown', handleKeydown);
            screen.style.display = 'none';
            if (window.Voyager && typeof window.Voyager.resetGame === 'function') {
                window.Voyager.resetGame();
            }
        }
    };
})();
