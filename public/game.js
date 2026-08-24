(function() {
    window.Voyager = window.Voyager || {};

    const CONSTANTS = {
        BASE_SPEED: 2.5, // pixels per frame equivalent
        BOOST_MULTIPLIER: 2.0,
        BRAKE_MULTIPLIER: 0.5
    };

    // 12 Constellations mapping
    const CONSTELLATIONS = [
        { name: "Aries", points: [{x: 0.4, y: 0.6}, {x: 0.6, y: 0.5}, {x: 0.7, y: 0.4}] },
        { name: "Taurus", points: [{x: 0.3, y: 0.7}, {x: 0.5, y: 0.6}, {x: 0.6, y: 0.4}, {x: 0.8, y: 0.3}, {x: 0.7, y: 0.6}] },
        { name: "Gemini", points: [{x: 0.4, y: 0.3}, {x: 0.5, y: 0.5}, {x: 0.7, y: 0.7}, {x: 0.8, y: 0.4}, {x: 0.6, y: 0.2}] },
        { name: "Cancer", points: [{x: 0.5, y: 0.3}, {x: 0.7, y: 0.5}, {x: 0.6, y: 0.7}, {x: 0.4, y: 0.6}] },
        { name: "Leo", points: [{x: 0.3, y: 0.6}, {x: 0.4, y: 0.4}, {x: 0.6, y: 0.3}, {x: 0.8, y: 0.4}, {x: 0.9, y: 0.7}, {x: 0.7, y: 0.8}] },
        { name: "Virgo", points: [{x: 0.3, y: 0.3}, {x: 0.5, y: 0.6}, {x: 0.7, y: 0.8}, {x: 0.9, y: 0.5}, {x: 0.8, y: 0.2}, {x: 0.6, y: 0.4}] },
        { name: "Libra", points: [{x: 0.4, y: 0.5}, {x: 0.6, y: 0.3}, {x: 0.8, y: 0.5}, {x: 0.6, y: 0.7}] },
        { name: "Scorpio", points: [{x: 0.3, y: 0.2}, {x: 0.5, y: 0.4}, {x: 0.7, y: 0.5}, {x: 0.9, y: 0.4}, {x: 0.8, y: 0.7}, {x: 0.6, y: 0.8}, {x: 0.4, y: 0.7}] },
        { name: "Sagittarius", points: [{x: 0.3, y: 0.5}, {x: 0.5, y: 0.3}, {x: 0.7, y: 0.4}, {x: 0.9, y: 0.6}, {x: 0.8, y: 0.8}, {x: 0.6, y: 0.7}, {x: 0.4, y: 0.8}] },
        { name: "Capricorn", points: [{x: 0.4, y: 0.7}, {x: 0.3, y: 0.5}, {x: 0.5, y: 0.3}, {x: 0.8, y: 0.4}, {x: 0.9, y: 0.6}] },
        { name: "Aquarius", points: [{x: 0.3, y: 0.4}, {x: 0.5, y: 0.3}, {x: 0.7, y: 0.5}, {x: 0.9, y: 0.4}, {x: 0.8, y: 0.6}, {x: 0.6, y: 0.7}, {x: 0.4, y: 0.6}] },
        { name: "Pisces", points: [{x: 0.4, y: 0.3}, {x: 0.6, y: 0.5}, {x: 0.8, y: 0.3}, {x: 0.9, y: 0.6}, {x: 0.7, y: 0.8}, {x: 0.5, y: 0.7}, {x: 0.3, y: 0.6}] }
    ];

    let canvas, ctx, uiLayer;
    let width, height;
    
    const STATES = { START: 0, PLAYING: 1, FAIL: 2, SUCCESS: 3 };
    let currentState = STATES.START;
    
    let ship = {
        x: 0, y: 0,
        vx: 0, vy: 0,
        rotation: -Math.PI / 2,
        speedMultiplier: 1.0
    };
    
    let keys = {
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        Shift: false, z: false, Z: false
    };
    
    let currentLevel = 0;
    let currentStarIndex = 0;
    let timeRemaining = 0;
    let lastTime = performance.now();
    let score = 0;
    let loopRunning = true;

    function resize() {
        const container = document.getElementById('game-container') || document.body;
        width = container === document.body ? window.innerWidth : container.clientWidth;
        height = container === document.body ? window.innerHeight : container.clientHeight;
        canvas.width = width;
        canvas.height = height;
    }

    function init() {
        const style = document.createElement('style');
        style.textContent = `
            #game-ui p {
                margin: 0 0 1em 0;
                line-height: 1.5;
                font-family: monospace;
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);

        const container = document.getElementById('game-container') || document.body;
        if (container !== document.body && window.getComputedStyle(container).position === 'static') {
            container.style.position = 'relative';
        }

        canvas = document.getElementById('gameCanvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'gameCanvas';
            container.appendChild(canvas);
            
            if(container === document.body) {
                document.body.style.margin = '0';
                document.body.style.overflow = 'hidden';
                document.body.style.backgroundColor = '#000';
                canvas.style.display = 'block';
            }
        }
        ctx = canvas.getContext('2d');

        uiLayer = document.createElement('div');
        uiLayer.id = 'game-ui';
        uiLayer.style.position = 'absolute';
        uiLayer.style.top = '0';
        uiLayer.style.left = '0';
        uiLayer.style.width = '100%';
        uiLayer.style.height = '100%';
        uiLayer.style.display = 'flex';
        uiLayer.style.flexDirection = 'column';
        uiLayer.style.justifyContent = 'center';
        uiLayer.style.alignItems = 'center';
        uiLayer.style.color = '#fff';
        uiLayer.style.padding = '40px';
        uiLayer.style.boxSizing = 'border-box';
        uiLayer.style.textAlign = 'center';
        uiLayer.style.zIndex = '10';
        uiLayer.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        container.appendChild(uiLayer);
        
        resize();
        window.addEventListener('resize', resize);
        
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
            if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
            if (e.key === 'z' || e.key === 'Z') keys['z'] = true;
            
            // Developer shortcut: Shift + D to skip all levels
            if (e.key === 'D' && e.shiftKey && currentState === STATES.PLAYING) {
                score += 1000;
                currentState = STATES.SUCCESS;
                updateUI();
            }

            if (currentState === STATES.START || currentState === STATES.FAIL) {
                if (e.key === 'Enter' || e.key === ' ') {
                    startGame();
                }
            } else if (currentState === STATES.SUCCESS) {
                if (e.key === 'Enter' || e.key === ' ') {
                    loopRunning = false;
                    uiLayer.style.display = 'none';
                    if (window.Voyager && typeof window.Voyager.showLeaderboard === 'function') {
                        window.Voyager.showLeaderboard(score);
                    }
                }
            }
        });
        
        window.addEventListener('keyup', (e) => {
            if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
            if (e.key === 'z' || e.key === 'Z') keys['z'] = false;
        });

        // Add a reset trigger for the leaderboard to call
        window.Voyager.resetGame = function() {
            loopRunning = true;
            currentState = STATES.START;
            updateUI();
            lastTime = performance.now();
            requestAnimationFrame(loop);
        };

        updateUI();
        lastTime = performance.now();
        requestAnimationFrame(loop);
    }
    
    function startGame() {
        const bgMusic = document.getElementById('bg-music');
        if (bgMusic && bgMusic.paused) {
            bgMusic.volume = 0.4;
            bgMusic.play().catch(e => console.log("Audio play failed (browser policy):", e));
        }
        score = 0;
        startLevel(0);
    }

    function startLevel(level) {
        currentLevel = level;
        currentStarIndex = 0;
        // Level 0 (Aries) = 48s, Level 11 (Pisces) = 15s
        timeRemaining = 48 - (level * 3); 
        
        ship.x = width / 2;
        ship.y = height / 2;
        ship.vx = 0;
        ship.vy = 0;
        ship.rotation = -Math.PI / 2;
        
        currentState = STATES.PLAYING;
        updateUI();
    }

    function updateUI() {
        if (currentState === STATES.START) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>Astronaut 311-C,</p>
                    <p>As humanity's best pilot, you have been selected for a crucial, top-secret mission: to find extraterrestrial life.</p>
                    <p>To do this, you must pilot your spacecraft between the stars of the 12 Zodiac constellations, as they appear. With each new constellation, you will have less time to connect the points. You must connect all of the constellations within the time limit to discover our intergalactic friends.</p>
                    <p>Use your arrow keys to move the spacecraft. Press SHIFT to speed up and Z to slow down.</p>
                    <p>Good luck, and bon voyage!</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #a8ff5c;">[Press ENTER to Start]</p>
                </div>
            `;
        } else if (currentState === STATES.FAIL) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>You have failed your mission, Astronaut 311-A. Humanity remains alone among the stars. Unless you choose to try again...</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #ff0055;">[Press ENTER to Try Again]</p>
                </div>
            `;
        } else if (currentState === STATES.SUCCESS) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>Hello, traveler. I am Zarg 966-Z. Welcome to Zargaborg!</p>
                    <svg width="150" height="150" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="margin: 20px auto; display: block;">
                      <circle cx="50" cy="50" r="40" fill="#a8ff5c" />
                      <ellipse cx="30" cy="45" rx="10" ry="15" fill="#000" />
                      <ellipse cx="70" cy="45" rx="10" ry="15" fill="#000" />
                      <path d="M40,70 Q50,80 60,70" stroke="#000" stroke-width="4" fill="none" />
                      <circle cx="30" cy="42" r="3" fill="#fff" />
                      <circle cx="70" cy="42" r="3" fill="#fff" />
                      <path d="M50,10 L45,0 M50,10 L55,0" stroke="#a8ff5c" stroke-width="3" fill="none" />
                      <circle cx="45" cy="0" r="4" fill="#ff0055" />
                      <circle cx="55" cy="0" r="4" fill="#ff0055" />
                    </svg>
                    <p>I just pumped some fresh oxygen into my biosphere! So come on in, kick your boots off, and tell me all about your travels.</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #a8ff5c;">[Press ENTER to Continue]</p>
                </div>
            `;
        } else {
            uiLayer.style.display = 'none';
        }
    }

    function update(dt) {
        if (currentState !== STATES.PLAYING) return;
        
        timeRemaining -= dt;
        if (timeRemaining <= 0) {
            currentState = STATES.FAIL;
            updateUI();
            return;
        }

        let dx = 0, dy = 0;
        if (keys.ArrowUp) dy -= 1;
        if (keys.ArrowDown) dy += 1;
        if (keys.ArrowLeft) dx -= 1;
        if (keys.ArrowRight) dx += 1;
        
        let length = Math.sqrt(dx * dx + dy * dy);
        if (length > 0) {
            dx /= length;
            dy /= length;
            ship.rotation = Math.atan2(dy, dx);
        }
        
        ship.speedMultiplier = 1.0;
        if (keys.Shift) ship.speedMultiplier = CONSTANTS.BOOST_MULTIPLIER;
        if (keys.z || keys.Z) ship.speedMultiplier = CONSTANTS.BRAKE_MULTIPLIER;
        
        // Thrust in direction of key pressed
        ship.vx = dx * CONSTANTS.BASE_SPEED * ship.speedMultiplier;
        ship.vy = dy * CONSTANTS.BASE_SPEED * ship.speedMultiplier;
        
        let fpsRatio = dt * 60;
        ship.x += ship.vx * fpsRatio;
        ship.y += ship.vy * fpsRatio;
        
        ship.x = Math.max(0, Math.min(width, ship.x));
        ship.y = Math.max(0, Math.min(height, ship.y));
        
        let currentConstellation = CONSTELLATIONS[currentLevel];
        if (currentStarIndex < currentConstellation.points.length) {
            let targetStar = currentConstellation.points[currentStarIndex];
            let targetX = targetStar.x * width;
            let targetY = targetStar.y * height;
            
            let dist = Math.sqrt(Math.pow(ship.x - targetX, 2) + Math.pow(ship.y - targetY, 2));
            if (dist < 20) {
                currentStarIndex++;
                score += 100;
                
                if (currentStarIndex >= currentConstellation.points.length) {
                    currentLevel++;
                    score += Math.ceil(timeRemaining) * 10;
                    if (currentLevel >= CONSTELLATIONS.length) {
                        currentState = STATES.SUCCESS;
                        updateUI();
                    } else {
                        startLevel(currentLevel);
                    }
                }
            }
        }
    }

    function draw() {
        ctx.fillStyle = '#050510';
        ctx.fillRect(0, 0, width, height);

        if (currentState !== STATES.PLAYING) return;
        
        let currentConstellation = CONSTELLATIONS[currentLevel];
        ctx.fillStyle = '#fff';
        ctx.font = '24px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Constellation: ${currentConstellation.name}`, 20, 40);
        
        ctx.fillStyle = timeRemaining <= 5 ? '#ff0055' : '#a8ff5c';
        ctx.fillText(`Time: ${Math.ceil(timeRemaining)}s`, 20, 70);
        
        ctx.fillStyle = '#fff';
        ctx.fillText(`Score: ${score}`, 20, 100);

        let pts = currentConstellation.points;
        
        // Draw lines
        for (let i = 0; i < pts.length - 1; i++) {
            let p1 = pts[i];
            let p2 = pts[i+1];
            
            ctx.beginPath();
            ctx.moveTo(p1.x * width, p1.y * height);
            ctx.lineTo(p2.x * width, p2.y * height);
            
            if (i < currentStarIndex - 1) {
                ctx.strokeStyle = '#00ffff';
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#00ffff';
            } else {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.shadowBlur = 0;
            }
            ctx.stroke();
        }
        
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;

        // Draw stars
        for (let i = 0; i < pts.length; i++) {
            let p = pts[i];
            let cx = p.x * width;
            let cy = p.y * height;
            
            ctx.beginPath();
            ctx.arc(cx, cy, 6, 0, Math.PI * 2);
            
            if (i < currentStarIndex) {
                ctx.fillStyle = '#00ffff';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#00ffff';
                ctx.fill();
            } else if (i === currentStarIndex) {
                ctx.fillStyle = '#ff0055';
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#ff0055';
                ctx.fill();
                
                let pulse = Math.abs(Math.sin(performance.now() / 200)) * 10 + 10;
                ctx.beginPath();
                ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
                ctx.strokeStyle = '#ff0055';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else {
                ctx.fillStyle = '#fff';
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#fff';
                ctx.fill();
            }
        }
        
        ctx.shadowBlur = 0;

        // Draw Ship
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.rotation);
        
        if (keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight) {
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            let flameLength = ship.speedMultiplier === CONSTANTS.BOOST_MULTIPLIER ? -35 : -25;
            if (ship.speedMultiplier === CONSTANTS.BRAKE_MULTIPLIER) flameLength = -15;
            ctx.lineTo(flameLength, 0);
            ctx.strokeStyle = ship.speedMultiplier === CONSTANTS.BOOST_MULTIPLIER ? '#00ffff' : '#ff9900';
            ctx.lineWidth = 4;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-10, -10);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    function loop(timestamp) {
        if (!loopRunning) return;
        
        let dt = (timestamp - lastTime) / 1000;
        if (dt > 0.1) dt = 0.1;
        lastTime = timestamp;
        
        update(dt);
        draw();
        
        requestAnimationFrame(loop);
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
