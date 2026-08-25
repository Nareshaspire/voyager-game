(function () {
    window.Voyager = window.Voyager || {};

    const CONSTANTS = {
        GRAVITY: 800,
        JUMP_SPEED: -450,
        MOVE_SPEED: 250,
        BOOST_MULTIPLIER: 1.5
    };

    const CONSTELLATIONS = [
        { name: "Aries", points: [{ x: 0.4, y: 0.6 }, { x: 0.6, y: 0.5 }, { x: 0.7, y: 0.4 }] },
        { name: "Taurus", points: [{ x: 0.3, y: 0.7 }, { x: 0.5, y: 0.6 }, { x: 0.6, y: 0.4 }, { x: 0.8, y: 0.3 }, { x: 0.7, y: 0.6 }] },
        { name: "Gemini", points: [{ x: 0.4, y: 0.3 }, { x: 0.5, y: 0.5 }, { x: 0.7, y: 0.7 }, { x: 0.8, y: 0.4 }, { x: 0.6, y: 0.2 }] },
        { name: "Cancer", points: [{ x: 0.5, y: 0.3 }, { x: 0.7, y: 0.5 }, { x: 0.6, y: 0.7 }, { x: 0.4, y: 0.6 }] },
        { name: "Leo", points: [{ x: 0.3, y: 0.6 }, { x: 0.4, y: 0.4 }, { x: 0.6, y: 0.3 }, { x: 0.8, y: 0.4 }, { x: 0.9, y: 0.7 }, { x: 0.7, y: 0.8 }] },
        { name: "Virgo", points: [{ x: 0.3, y: 0.3 }, { x: 0.5, y: 0.6 }, { x: 0.7, y: 0.8 }, { x: 0.9, y: 0.5 }, { x: 0.8, y: 0.2 }, { x: 0.6, y: 0.4 }] },
        { name: "Libra", points: [{ x: 0.4, y: 0.5 }, { x: 0.6, y: 0.3 }, { x: 0.8, y: 0.5 }, { x: 0.6, y: 0.7 }] },
        { name: "Scorpio", points: [{ x: 0.3, y: 0.2 }, { x: 0.5, y: 0.4 }, { x: 0.7, y: 0.5 }, { x: 0.9, y: 0.4 }, { x: 0.8, y: 0.7 }, { x: 0.6, y: 0.8 }, { x: 0.4, y: 0.7 }] },
        { name: "Sagittarius", points: [{ x: 0.3, y: 0.5 }, { x: 0.5, y: 0.3 }, { x: 0.7, y: 0.4 }, { x: 0.9, y: 0.6 }, { x: 0.8, y: 0.8 }, { x: 0.6, y: 0.7 }, { x: 0.4, y: 0.8 }] },
        { name: "Capricorn", points: [{ x: 0.4, y: 0.7 }, { x: 0.3, y: 0.5 }, { x: 0.5, y: 0.3 }, { x: 0.8, y: 0.4 }, { x: 0.9, y: 0.6 }] },
        { name: "Aquarius", points: [{ x: 0.3, y: 0.4 }, { x: 0.5, y: 0.3 }, { x: 0.7, y: 0.5 }, { x: 0.9, y: 0.4 }, { x: 0.8, y: 0.6 }, { x: 0.6, y: 0.7 }, { x: 0.4, y: 0.6 }] },
        { name: "Pisces", points: [{ x: 0.4, y: 0.3 }, { x: 0.6, y: 0.5 }, { x: 0.8, y: 0.3 }, { x: 0.9, y: 0.6 }, { x: 0.7, y: 0.8 }, { x: 0.5, y: 0.7 }, { x: 0.3, y: 0.6 }] }
    ];

    let canvas, ctx, uiLayer;
    let width, height;

    const STATES = { START: 0, PLAYING: 1, FAIL: 2, SUCCESS: 3 };
    let currentState = STATES.START;

    let player = {
        x: 0, y: 0,
        vx: 0, vy: 0,
        width: 20, height: 30,
        onGround: false,
        facingRight: true
    };

    let platforms = [];
    let activeStars = [];
    let collectedStarsCount = 0;

    let keys = {
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        Shift: false, ' ': false
    };

    let currentLevel = 0;
    let timeRemaining = 0;
    let lastTime = performance.now();
    let score = 0;
    let loopRunning = true;

    let achievements = {
        firstSteps: false,
        halfwayThere: false,
        speedDemon: false,
        masterVoyager: false
    };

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

            if (container === document.body) {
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
        });

        window.Voyager.resetGame = function () {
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
        timeRemaining = 48 - (level * 3);
        collectedStarsCount = 0;

        player.x = width * 0.1;
        player.y = height * 0.5;
        player.vx = 0;
        player.vy = 0;
        player.onGround = false;

        generateLevelPlatforms(level);

        currentState = STATES.PLAYING;
        updateUI();
    }
    
    function generateLevelPlatforms(level) {
        platforms = [];
        activeStars = [];
        
        let currentConstellation = CONSTELLATIONS[level];
        
        // Base ground floor
        platforms.push({ x: 0, y: height - 40, width: width, height: 40 });
        
        for (let i = 0; i < currentConstellation.points.length; i++) {
            let pt = currentConstellation.points[i];
            let px = pt.x * width;
            let py = pt.y * height;
            
            // Generate a star
            activeStars.push({ x: px, y: py - 30, radius: 10, collected: false });
            
            // Generate a platform under the star
            let pw = 120;
            let ph = 20;
            platforms.push({ x: px - pw/2, y: py, width: pw, height: ph });
            
            // Generate intermediate platforms to make them reachable if distance is too big
            // Basic random platforms for fun
            platforms.push({ x: px - pw*1.5 + Math.random()*pw, y: py + 80, width: 80, height: 15 });
        }
    }

    function updateUI() {
        if (currentState === STATES.START) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>Astronaut 311-C,</p>
                    <p>Welcome to the Platformer Rewrite!</p>
                    <p>You are now a jumping astronaut. You must traverse floating space rocks to collect the stars of the 12 Zodiac constellations.</p>
                    <p>Use LEFT and RIGHT arrows to run. Press UP or SPACE to jump. Hold SHIFT to sprint.</p>
                    <p>Collect all stars before the timer runs out!</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #a8ff5c;">[Press ENTER to Start]</p>
                </div>
            `;
        } else if (currentState === STATES.FAIL) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>You fell into the void, or time ran out.</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #ff0055;">[Press ENTER to Try Again]</p>
                </div>
            `;
        } else if (currentState === STATES.SUCCESS) {
            uiLayer.style.display = 'flex';
            uiLayer.innerHTML = `
                <div style="max-width: 600px;">
                    <p>Mission Accomplished! You collected all constellations!</p>
                    <p style="margin-top: 20px; font-size: 0.8em; opacity: 0.8; color: #a8ff5c;">[Press ENTER to Continue]</p>
                </div>
            `;
        } else {
            uiLayer.style.display = 'none';
        }
    }

    function showAchievement(title, desc, iconName) {
        const container = document.getElementById('game-container') || document.body;
        
        const toast = document.createElement('div');
        toast.style.position = 'absolute';
        toast.style.bottom = '-100px';
        toast.style.right = '20px';
        toast.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
        toast.style.border = '2px solid #a8ff5c';
        toast.style.borderRadius = '8px';
        toast.style.color = '#fff';
        toast.style.padding = '15px';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.gap = '15px';
        toast.style.boxShadow = '0 0 15px rgba(168, 255, 92, 0.5)';
        toast.style.transition = 'bottom 0.5s ease-in-out, opacity 0.5s ease-in-out';
        toast.style.opacity = '0';
        toast.style.zIndex = '100';
        toast.style.width = '300px';
        toast.style.pointerEvents = 'none';

        toast.innerHTML = `
            <img src="assets/${iconName}.png" alt="${title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; border: 1px solid #444;" />
            <div>
                <div style="color: #a8ff5c; font-weight: bold; margin-bottom: 5px; font-size: 14px;">ACHIEVEMENT UNLOCKED</div>
                <div style="font-size: 16px; font-weight: bold; margin-bottom: 3px;">${title}</div>
                <div style="font-size: 12px; color: #ccc;">${desc}</div>
            </div>
        `;

        container.appendChild(toast);
        setTimeout(() => { toast.style.bottom = '20px'; toast.style.opacity = '1'; }, 100);
        setTimeout(() => { toast.style.bottom = '-100px'; toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 5000);
    }

    function update(dt) {
        if (currentState !== STATES.PLAYING) return;

        timeRemaining -= dt;
        if (timeRemaining <= 0 || player.y > height + 50) {
            currentState = STATES.FAIL;
            updateUI();
            return;
        }

        // Horizontal movement
        let moveMultiplier = keys.Shift ? CONSTANTS.BOOST_MULTIPLIER : 1.0;
        if (keys.ArrowLeft) {
            player.vx = -CONSTANTS.MOVE_SPEED * moveMultiplier;
            player.facingRight = false;
        } else if (keys.ArrowRight) {
            player.vx = CONSTANTS.MOVE_SPEED * moveMultiplier;
            player.facingRight = true;
        } else {
            player.vx = 0;
        }

        // Jumping
        if ((keys.ArrowUp || keys[' ']) && player.onGround) {
            player.vy = CONSTANTS.JUMP_SPEED;
            player.onGround = false;
        }

        // Gravity
        player.vy += CONSTANTS.GRAVITY * dt;

        // Apply velocities
        player.x += player.vx * dt;
        player.y += player.vy * dt;

        // Screen wrap or bounds (wrap for fun space vibes)
        if (player.x > width) player.x = -player.width;
        if (player.x < -player.width) player.x = width;

        // Collision detection (Platforms)
        player.onGround = false;
        for (let p of platforms) {
            // Check if falling down and overlapping horizontally
            if (player.vy >= 0 && 
                player.y + player.height - player.vy * dt <= p.y + 10 && 
                player.y + player.height >= p.y &&
                player.x + player.width > p.x && 
                player.x < p.x + p.width) {
                
                player.y = p.y - player.height;
                player.vy = 0;
                player.onGround = true;
            }
        }

        // Star collection
        let currentConstellation = CONSTELLATIONS[currentLevel];
        for (let star of activeStars) {
            if (!star.collected) {
                // simple box collision for star
                if (player.x < star.x + star.radius &&
                    player.x + player.width > star.x - star.radius &&
                    player.y < star.y + star.radius &&
                    player.y + player.height > star.y - star.radius) {
                    
                    star.collected = true;
                    collectedStarsCount++;
                    score += 100;
                }
            }
        }

        // Level Complete Check
        if (collectedStarsCount >= currentConstellation.points.length) {
            if (currentLevel === 0 && !achievements.firstSteps) {
                achievements.firstSteps = true;
                showAchievement("First Steps", "Completed the first constellation.", "first_steps_icon");
            }
            if (currentLevel === 5 && !achievements.halfwayThere) {
                achievements.halfwayThere = true;
                showAchievement("Halfway There", "Reached the halfway point of the journey.", "halfway_there_icon");
            }
            if (timeRemaining > 15 && !achievements.speedDemon) {
                achievements.speedDemon = true;
                showAchievement("Speed Demon", "Completed a constellation with >15s left.", "speed_demon_icon");
            }

            currentLevel++;
            score += Math.ceil(timeRemaining) * 10;
            if (currentLevel >= CONSTELLATIONS.length) {
                if (!achievements.masterVoyager) {
                    achievements.masterVoyager = true;
                    showAchievement("Master Voyager", "Completed all 12 constellations.", "master_voyager_icon");
                }
                currentState = STATES.SUCCESS;
                updateUI();
            } else {
                startLevel(currentLevel);
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        if (currentState !== STATES.PLAYING) return;

        let currentConstellation = CONSTELLATIONS[currentLevel];
        
        // UI HUD
        ctx.fillStyle = '#fff';
        ctx.font = '24px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Constellation: ${currentConstellation.name}`, 20, 40);
        ctx.fillStyle = timeRemaining <= 5 ? '#ff0055' : '#a8ff5c';
        ctx.fillText(`Time: ${Math.ceil(timeRemaining)}s`, 20, 70);
        ctx.fillStyle = '#fff';
        ctx.fillText(`Score: ${score}`, 20, 100);

        // Draw Platforms
        for (let p of platforms) {
            ctx.fillStyle = '#333';
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.strokeStyle = '#555';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, p.y, p.width, p.height);
            
            // Platform top edge highlight
            ctx.fillStyle = '#a8ff5c';
            ctx.fillRect(p.x, p.y, p.width, 2);
        }

        // Draw Stars
        for (let star of activeStars) {
            if (!star.collected) {
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#00ffff';
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#00ffff';
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }

        // Draw Player (Astronaut)
        ctx.fillStyle = '#fff';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        
        // Draw visor
        ctx.fillStyle = '#00ffff';
        if (player.facingRight) {
            ctx.fillRect(player.x + player.width - 8, player.y + 5, 8, 8);
        } else {
            ctx.fillRect(player.x, player.y + 5, 8, 8);
        }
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
