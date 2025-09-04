class MiniGolfScorekeeper {
    constructor() {
        this.currentGame = null;
        this.currentHole = 1;
        this.scoringMode = 'circles'; // 'plus-minus' or 'circles'
        this.defaultColors = [
            { hue: 0, brightness: 70 },    // Red
            { hue: 240, brightness: 70 },  // Blue  
            { hue: 120, brightness: 70 },  // Green
            { hue: 60, brightness: 70 },   // Yellow
            { hue: 300, brightness: 70 },  // Magenta
            { hue: 30, brightness: 70 }    // Orange
        ];
        this.init();
    }

    init() {
        this.bindEvents();
        this.initializePlayerColors();
        this.setupMainMenuButtons(); // Set up main menu after DOM is ready
        this.showScreen('main-menu-screen');
    }

    bindEvents() {
        // Helper function to safely add event listeners
        const safeAddEventListener = (id, event, handler) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener(event, handler);
            } else {
                console.warn(`Element with id '${id}' not found, skipping event listener`);
            }
        };
        
        // Setup screen events
        safeAddEventListener('add-player', 'click', () => this.addPlayer());
        safeAddEventListener('start-game', 'click', () => this.startGame());
        safeAddEventListener('course-holes', 'change', () => this.handleCourseHolesChange());
        
        // Setup screen bottom navigation
        safeAddEventListener('setup-main-menu', 'click', () => this.showScreen('main-menu-screen'));
        safeAddEventListener('setup-settings', 'click', () => this.showSettings());
        
        // Settings screen events
        safeAddEventListener('clear-all-data', 'click', () => this.clearAllData());
        
        // Auto-save settings when changed
        safeAddEventListener('default-holes', 'change', () => this.saveSettings());
        safeAddEventListener('max-strokes', 'change', () => this.saveSettings());
        
        // Player panels screen events
        safeAddEventListener('back-to-setup-from-panels', 'click', () => this.showScreen('setup-screen'));
        safeAddEventListener('view-scorecard', 'click', () => this.showScorecard());
        safeAddEventListener('prev-hole-panels', 'click', () => this.previousHolePanels());
        safeAddEventListener('next-hole-panels', 'click', () => this.nextHolePanels());
        safeAddEventListener('new-game-from-panels', 'click', () => this.showScreen('setup-screen'));
        safeAddEventListener('save-final-game-panels', 'click', () => this.saveFinalGame());
        
        // Scoring mode toggle events
        safeAddEventListener('toggle-plus-minus', 'click', () => this.setScoringMode('plus-minus'));
        safeAddEventListener('toggle-circles', 'click', () => this.setScoringMode('circles'));
        
        // Game screen events
        safeAddEventListener('back-to-panels', 'click', () => this.showScreen('player-panels-screen'));
        safeAddEventListener('save-game', 'click', () => this.saveGame());
        safeAddEventListener('new-game', 'click', () => this.showScreen('setup-screen'));
        safeAddEventListener('save-final-game', 'click', () => this.saveFinalGame());
        
        // Game complete screen events
        safeAddEventListener('save-and-new-game', 'click', () => this.startNewGameFromComplete());
        safeAddEventListener('view-detailed-scorecard', 'click', () => this.showScorecard());
        safeAddEventListener('back-to-main-from-complete', 'click', () => this.showScreen('main-menu-screen'));
        
        // Navigation events are now handled by side menu
        
        // Side menu events
        safeAddEventListener('hamburger-menu', 'click', () => this.toggleSideMenu());
        safeAddEventListener('close-side-menu', 'click', () => this.closeSideMenu());
        safeAddEventListener('side-menu-overlay', 'click', () => this.closeSideMenu());
        
        // Side menu navigation events
        safeAddEventListener('side-new-game', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showNewGameSetup();
        });
        safeAddEventListener('side-continue-game', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showLoadGameOptions();
        });
        safeAddEventListener('side-past-matches', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showPastMatches();
        });
        safeAddEventListener('side-leaderboard', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showLeaderboard();
        });
        safeAddEventListener('side-settings', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showSettings();
        });
        safeAddEventListener('side-main-menu', 'click', (e) => {
            e.preventDefault();
            this.closeSideMenu();
            this.showScreen('main-menu-screen');
        });
        
        
        // Player events (delegated) - handles both remove and color circle clicks
        const playersList = document.getElementById('players-list');
        if (playersList) {
            playersList.addEventListener('click', (e) => {
                console.log('Players list clicked. Target:', e.target);
                console.log('Target classes:', e.target.classList);
                
                if (e.target.classList.contains('remove-player')) {
                    console.log('Remove player clicked');
                    this.removePlayer(e.target.parentElement);
                } else if (e.target.classList.contains('player-color-circle') || e.target.closest('.player-color-circle')) {
                    const colorCircle = e.target.classList.contains('player-color-circle') ? e.target : e.target.closest('.player-color-circle');
                    console.log('Color circle found:', colorCircle);
                    console.log('Color circle classes:', colorCircle.classList);
                    e.preventDefault();
                    e.stopPropagation();
                    this.toggleColorPicker(colorCircle);
                } else {
                    console.log('Click not handled - target does not match expected elements');
                }
            });
            
            // Slider events (delegated)
            playersList.addEventListener('input', (e) => {
                if (e.target.classList.contains('hue-slider') || e.target.classList.contains('brightness-slider')) {
                    console.log('Slider moved via delegation:', e.target.className);
                    this.updatePlayerColor(e.target);
                }
            });
        }
        
        // Close color pickers when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.color-picker') && !e.target.classList.contains('player-color-circle')) {
                this.closeAllColorPickers();
            }
        });
    }

    handleCourseHolesChange() {
        const courseSelect = document.getElementById('course-holes');
        const customInput = document.getElementById('custom-holes-input');
        
        if (courseSelect && customInput) {
            if (courseSelect.value === 'custom') {
                customInput.style.display = 'block';
            } else {
                customInput.style.display = 'none';
            }
        }
    }

    setupMainMenuButtons() {
        console.log('Setting up main menu buttons...');
        
        // Use setTimeout to ensure DOM is fully loaded
        setTimeout(() => {
            const newGameBtn = document.getElementById('new-game-btn');
            const loadGameBtn = document.getElementById('load-game-btn');
            const viewPastMatchesBtn = document.getElementById('view-past-matches-btn');
            const viewLeaderboardBtn = document.getElementById('view-leaderboard-btn');
            const backToMainMenuBtn = document.getElementById('back-to-main-menu');
            
            console.log('Main menu buttons found:', {
                newGameBtn: !!newGameBtn,
                loadGameBtn: !!loadGameBtn,
                viewPastMatchesBtn: !!viewPastMatchesBtn,
                viewLeaderboardBtn: !!viewLeaderboardBtn,
                backToMainMenuBtn: !!backToMainMenuBtn
            });
            
            if (newGameBtn) {
                newGameBtn.addEventListener('click', (e) => {
                    console.log('New game button clicked');
                    e.preventDefault();
                    this.showNewGameSetup();
                });
                console.log('New game button listener added');
            }
            
            if (loadGameBtn) {
                loadGameBtn.addEventListener('click', (e) => {
                    console.log('Load game button clicked');
                    e.preventDefault();
                    this.showLoadGameOptions();
                });
                console.log('Load game button listener added');
            }
            
            if (viewPastMatchesBtn) {
                viewPastMatchesBtn.addEventListener('click', (e) => {
                    console.log('View past matches button clicked');
                    e.preventDefault();
                    this.showPastMatches();
                });
                console.log('View past matches button listener added');
            }
            
            if (viewLeaderboardBtn) {
                viewLeaderboardBtn.addEventListener('click', (e) => {
                    console.log('View leaderboard button clicked');
                    e.preventDefault();
                    this.showLeaderboard();
                });
                console.log('View leaderboard button listener added');
            }
            
            if (backToMainMenuBtn) {
                backToMainMenuBtn.addEventListener('click', (e) => {
                    console.log('Back to main menu clicked');
                    e.preventDefault();
                    this.showScreen('main-menu-screen');
                });
                console.log('Back to main menu button listener added');
            }
        }, 100);
    }

    toggleColorPicker(colorElement) {
        console.log('toggleColorPicker called with element:', colorElement);
        console.log('Element classes:', colorElement.classList);
        const playerInput = colorElement.closest('.player-input');
        
        if (!playerInput) {
            console.error('Could not find player input');
            return;
        }
        
        const colorPicker = playerInput.querySelector('.color-picker');
        if (!colorPicker) {
            console.error('Could not find color picker');
            return;
        }
        
        console.log('Found color picker:', colorPicker);
        
        // Close all other color pickers
        this.closeAllColorPickers();
        
        // Toggle this color picker
        const isCurrentlyHidden = colorPicker.style.display === 'none' || !colorPicker.style.display;
        colorPicker.style.display = isCurrentlyHidden ? 'block' : 'none';
        
        console.log('Color picker is now:', colorPicker.style.display);
    }
    
    closeAllColorPickers() {
        document.querySelectorAll('.color-picker').forEach(picker => {
            picker.style.display = 'none';
        });
    }

    setScoringMode(mode) {
        this.scoringMode = mode;
        
        // Update toggle buttons
        const plusMinusBtn = document.getElementById('toggle-plus-minus');
        const circlesBtn = document.getElementById('toggle-circles');
        
        if (plusMinusBtn && circlesBtn) {
            plusMinusBtn.classList.toggle('active', mode === 'plus-minus');
            circlesBtn.classList.toggle('active', mode === 'circles');
        }
        
        // Update all player panels
        this.updatePlayerPanelsScoringMode();
    }

    updatePlayerPanelsScoringMode() {
        const panels = document.querySelectorAll('.player-panel');
        panels.forEach(panel => {
            const scoreControls = panel.querySelector('.score-controls');
            if (scoreControls) {
                scoreControls.classList.toggle('circles-mode', this.scoringMode === 'circles');
            }
        });
    }

    updateBrightnessSliderBackground(slider, hue) {
        // Create a more accurate brightness gradient for the specific hue
        const darkColor = `hsl(${hue}, 85%, 15%)`;
        const midColor = `hsl(${hue}, 85%, 50%)`;
        const lightColor = `hsl(${hue}, 85%, 95%)`;
        slider.style.background = `linear-gradient(to right, ${darkColor} 0%, ${midColor} 50%, ${lightColor} 100%)`;
    }

    updatePlayerColor(slider) {
        const playerInput = slider.closest('.player-input');
        const colorCircle = playerInput.querySelector('.player-color-circle');
        const hueSlider = playerInput.querySelector('.hue-slider');
        const brightnessSlider = playerInput.querySelector('.brightness-slider');
        
        if (!colorCircle || !hueSlider || !brightnessSlider) {
            console.warn('Missing color picker elements');
            return;
        }
        
        const hue = parseInt(hueSlider.value);
        const brightness = parseInt(brightnessSlider.value);
        
        // Use a higher saturation for more vibrant colors
        const saturation = 85;
        const color = `hsl(${hue}, ${saturation}%, ${brightness}%)`;
        
        // Update the color circle with the new color
        colorCircle.style.backgroundColor = color;
        
        // Update brightness slider gradient based on current hue
        this.updateBrightnessSliderBackground(brightnessSlider, hue);
        
        // Add a subtle border color that complements the main color
        const borderColor = `hsl(${hue}, ${saturation}%, ${Math.max(brightness - 20, 10)}%)`;
        colorCircle.style.borderColor = `rgba(255, 255, 255, 0.9)`;
        colorCircle.style.boxShadow = `0 2px 8px ${borderColor}40, inset 0 0 0 1px ${borderColor}60`;
    }

    getPlayerColor(playerIndex) {
        const playerInputs = document.querySelectorAll('.player-input');
        const saturation = 85; // Consistent saturation for vibrant colors
        
        if (playerIndex >= playerInputs.length) {
            const defaultColor = this.defaultColors[playerIndex % this.defaultColors.length];
            return `hsl(${defaultColor.hue}, ${saturation}%, ${defaultColor.brightness}%)`;
        }
        
        const playerInput = playerInputs[playerIndex];
        const hueSlider = playerInput.querySelector('.hue-slider');
        const brightnessSlider = playerInput.querySelector('.brightness-slider');
        
        const hue = hueSlider ? parseInt(hueSlider.value) : this.defaultColors[playerIndex]?.hue || 0;
        const brightness = brightnessSlider ? parseInt(brightnessSlider.value) : this.defaultColors[playerIndex]?.brightness || 70;
        
        return `hsl(${hue}, ${saturation}%, ${brightness}%)`;
    }

    initializePlayerColors() {
        console.log('Initializing player colors'); // Debug
        const playerInputs = document.querySelectorAll('.player-input');
        console.log('Found player inputs:', playerInputs.length); // Debug
        const saturation = 85; // Consistent saturation for vibrant colors
        
        playerInputs.forEach((playerInput, index) => {
            const colorCircle = playerInput.querySelector('.player-color-circle');
            const hueSlider = playerInput.querySelector('.hue-slider');
            const brightnessSlider = playerInput.querySelector('.brightness-slider');
            const colorPicker = playerInput.querySelector('.color-picker');
            
            console.log(`Player ${index}: circle=${!!colorCircle}, hue=${!!hueSlider}, brightness=${!!brightnessSlider}, picker=${!!colorPicker}`); // Debug
            
            if (this.defaultColors[index] && colorCircle && hueSlider && brightnessSlider) {
                const color = this.defaultColors[index];
                hueSlider.value = color.hue;
                brightnessSlider.value = color.brightness;
                
                // Use consistent saturation and color calculation
                const hslColor = `hsl(${color.hue}, ${saturation}%, ${color.brightness}%)`;
                colorCircle.style.backgroundColor = hslColor;
                
                // Add enhanced styling to the color circle
                const borderColor = `hsl(${color.hue}, ${saturation}%, ${Math.max(color.brightness - 20, 10)}%)`;
                colorCircle.style.borderColor = `rgba(255, 255, 255, 0.9)`;
                colorCircle.style.boxShadow = `0 2px 8px ${borderColor}40, inset 0 0 0 1px ${borderColor}60`;
                
                // Set initial brightness slider gradient with improved accuracy
                this.updateBrightnessSliderBackground(brightnessSlider, color.hue);
                
                // Ensure color picker is hidden initially
                if (colorPicker) {
                    colorPicker.style.display = 'none';
                }
            }
        });
    }

    addPlayer() {
        const playersList = document.getElementById('players-list');
        const playerCount = playersList.children.length;
        
        if (playerCount >= 6) {
            this.showNotification('Maximum 6 players allowed', 'info');
            return;
        }
        
        const playerInput = document.createElement('div');
        playerInput.className = 'player-input';
        
        const defaultColor = this.defaultColors[playerCount] || this.defaultColors[0];
        
        playerInput.innerHTML = `
            <div class="player-color-circle clickable" data-player="${playerCount}" style="background-color: hsl(${defaultColor.hue}, 80%, ${defaultColor.brightness}%)"></div>
            <div class="player-name-input">
                <input type="text" placeholder="Player ${playerCount + 1}" class="player-name-field">
                <select class="player-name-dropdown" style="display: none;">
                    <option value="">Select previous player...</option>
                </select>
                <button class="toggle-dropdown-btn" type="button">▼</button>
            </div>
            <button class="remove-player small-remove">×</button>
            <div class="color-picker" style="display:none;">
                <div class="color-controls">
                    <label>Hue:</label>
                    <input type="range" class="hue-slider" min="0" max="360" value="${defaultColor.hue}">
                    <label>Brightness:</label>
                    <input type="range" class="brightness-slider" min="30" max="100" value="${defaultColor.brightness}">
                </div>
            </div>
        `;
        
        playersList.appendChild(playerInput);
        
        // Update remove button visibility
        this.updateRemoveButtons();
        
        // Set up the brightness slider background for the new player
        const newBrightnessSlider = playerInput.querySelector('.brightness-slider');
        if (newBrightnessSlider) {
            this.updateBrightnessSliderBackground(newBrightnessSlider, defaultColor.hue);
        }
        
        // Update all dropdowns to include previous players
        this.updatePlayerDropdowns();
    }

    removePlayer(playerDiv) {
        const playersList = document.getElementById('players-list');
        if (playersList.children.length > 1) {
            playerDiv.remove();
            this.updateRemoveButtons();
            this.updatePlayerPlaceholders();
        }
    }

    updateRemoveButtons() {
        const playersList = document.getElementById('players-list');
        const removeButtons = playersList.querySelectorAll('.remove-player');
        
        removeButtons.forEach((button, index) => {
            button.style.display = playersList.children.length > 1 ? 'block' : 'none';
        });
    }

    updatePlayerPlaceholders() {
        const inputs = document.querySelectorAll('#players-list .player-name-field');
        inputs.forEach((input, index) => {
            input.placeholder = `Player ${index + 1}`;
        });
    }
    
    generateGameTitle() {
        const savedGames = this.getSavedGames();
        const gameCount = savedGames.length + 1;
        return `Game ${gameCount}`;
    }

    startGame() {
        const playerInputs = document.querySelectorAll('#players-list .player-name-field');
        const players = [];
        
        // Auto-generate player names if empty, using placeholder text
        for (let i = 0; i < playerInputs.length; i++) {
            const input = playerInputs[i];
            let name = input.value.trim();
            if (!name) {
                name = input.placeholder; // Use placeholder as default name (e.g., "Player 1")
            }
            players.push({
                name: name,
                scores: [],
                total: 0,
                color: this.getPlayerColor(i)
            });
        }
        
        if (players.length === 0) {
            this.showNotification('Please add at least one player', 'error');
            return;
        }
        
        // Get or auto-generate game title
        const gameTitleInput = document.getElementById('game-title');
        let gameTitle = gameTitleInput ? gameTitleInput.value.trim() : '';
        if (!gameTitle) {
            gameTitle = this.generateGameTitle();
        }
        
        // Debug: Log player data
        console.log('Starting game with players:', players);

        let holes;
        const courseSelect = document.getElementById('course-holes').value;
        
        if (courseSelect === 'custom') {
            const customHoles = parseInt(document.getElementById('custom-holes-number').value);
            if (!customHoles || customHoles < 1 || customHoles > 50) {
                this.showNotification('Please enter a valid number of holes (1-50)', 'error');
                document.getElementById('custom-holes-number').focus();
                return;
            }
            holes = customHoles;
        } else {
            holes = parseInt(courseSelect);
        }
        
        // Get selected scoring mode
        const scoringModeSelect = document.getElementById('scoring-mode');
        const selectedScoringMode = scoringModeSelect ? scoringModeSelect.value : 'plus-minus';
        this.scoringMode = selectedScoringMode;
        
        this.currentGame = {
            id: Date.now(),
            date: new Date().toISOString(),
            title: gameTitle,
            players: players,
            totalHoles: holes,
            scoringMode: selectedScoringMode,
            isComplete: false
        };
        
        // Immediately save the game so it can be resumed if the user leaves
        this.saveGame(false);
        
        this.currentHole = 1;
        this.setupPlayerPanels();
        this.showScreen('player-panels-screen');
    }

    setupPlayerPanels() {
        document.getElementById('panels-hole-number').textContent = this.currentHole;
        document.getElementById('panels-total-holes').textContent = this.currentGame.totalHoles;
        
        // Only update scoring mode toggle buttons on first hole to avoid changing mode between holes
        if (this.currentHole === 1) {
            this.setScoringMode(this.currentGame.scoringMode || this.scoringMode);
        }
        
        this.renderPlayerPanels();
        this.updatePanelNavigationButtons();
        this.checkGameCompletePanels();
        
        // Ensure bottom navigation is visible on player panels screen
        const bottomNav = document.querySelector('#player-panels-screen .bottom-nav');
        if (bottomNav) {
            bottomNav.style.display = 'flex';
            bottomNav.style.position = 'fixed';
            bottomNav.style.bottom = '0';
            bottomNav.style.left = '0';
            bottomNav.style.right = '0';
            bottomNav.style.zIndex = '10000';
            bottomNav.style.width = '100%';
        }
    }

    renderPlayerPanels() {
        const panelsContainer = document.getElementById('player-panels');
        
        // Remove any existing event listeners by cloning and replacing the container
        const newPanelsContainer = panelsContainer.cloneNode(false);
        panelsContainer.parentNode.replaceChild(newPanelsContainer, panelsContainer);
        
        if (!this.currentGame || !this.currentGame.players || this.currentGame.players.length === 0) {
            console.error('No valid game data found for panels');
            return;
        }
        
        // Get max strokes from settings
        const settings = this.getSettings();
        const maxStrokes = parseInt(settings.maxStrokes);
        
        this.currentGame.players.forEach((player, index) => {
            const panel = document.createElement('div');
            panel.className = 'player-panel';
            panel.style.setProperty('--player-color', player.color);
            
            const currentScore = player.scores[this.currentHole - 1] || 0;
            
            const totalScore = this.calculatePlayerTotal(player);
            
            // Create circle buttons array based on max strokes setting
            const circleButtons = [];
            for (let i = 1; i <= maxStrokes; i++) {
                circleButtons.push(`<button class="score-circle ${currentScore === i ? 'selected' : ''}" data-player="${index}" data-score="${i}" style="--player-color: ${player.color}">${i}</button>`);
            }
            
            panel.innerHTML = `
                <div class="player-panel-header">
                    <div class="player-info">
                        <div class="player-panel-color" style="background-color: ${player.color}"></div>
                        <div class="player-panel-name">${player.name}</div>
                    </div>
                    <button class="minimize-btn" data-player="${index}">−</button>
                </div>
                <div class="player-total-score">
                    <span class="total-label">Total:</span>
                    <span class="total-value">${totalScore}</span>
                </div>
                <div class="score-controls ${this.scoringMode === 'circles' ? 'circles-mode' : ''}">
                    <button class="score-btn minus" data-player="${index}">−</button>
                    <div class="score-display">${currentScore}</div>
                    <button class="score-btn plus" data-player="${index}">+</button>
                    <div class="score-circles">
                        ${circleButtons.join('')}
                    </div>
                </div>
            `;
            
            newPanelsContainer.appendChild(panel);
        });
        
        // Add event listener only once to the new container
        newPanelsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('score-btn')) {
                const playerIndex = parseInt(e.target.dataset.player);
                const isPlus = e.target.classList.contains('plus');
                this.updatePlayerScore(playerIndex, isPlus);
            } else if (e.target.classList.contains('score-circle')) {
                const playerIndex = parseInt(e.target.dataset.player);
                const score = parseInt(e.target.dataset.score);
                this.setPlayerScore(playerIndex, score);
            } else if (e.target.classList.contains('minimize-btn')) {
                const playerIndex = parseInt(e.target.dataset.player);
                this.togglePlayerPanel(playerIndex);
            }
        });
    }

    updatePlayerScore(playerIndex, isPlus) {
        const player = this.currentGame.players[playerIndex];
        let currentScore = player.scores[this.currentHole - 1] || 0;
        
        // Get max strokes from settings
        const settings = this.getSettings();
        const maxStrokes = parseInt(settings.maxStrokes);
        
        if (isPlus) {
            currentScore = Math.min(currentScore + 1, maxStrokes);
        } else {
            currentScore = Math.max(currentScore - 1, 0); // Min 0 strokes
        }
        
        player.scores[this.currentHole - 1] = currentScore;
        
        // Auto-save the game progress (without notification)
        this.saveGame(false);
        
        // Update the display
        this.updateScoreDisplay(playerIndex, currentScore);
    }

    setPlayerScore(playerIndex, score) {
        const player = this.currentGame.players[playerIndex];
        player.scores[this.currentHole - 1] = score;
        
        // Auto-save the game progress (without notification)
        this.saveGame(false);
        
        // Update the display and circle selection
        this.updateScoreDisplay(playerIndex, score);
        this.updateCircleSelection(playerIndex, score);
    }

    updateScoreDisplay(playerIndex, score) {
        const panels = document.querySelectorAll('.player-panel');
        const panel = panels[playerIndex];
        if (panel) {
            const scoreDisplay = panel.querySelector('.score-display');
            if (scoreDisplay) {
                scoreDisplay.textContent = score;
            }
            
            // Update total score in player panel
            const totalValue = panel.querySelector('.total-value');
            if (totalValue) {
                const player = this.currentGame.players[playerIndex];
                totalValue.textContent = this.calculatePlayerTotal(player);
            }
        }
        
        // Also update the scorecard if it's visible
        this.updateScorecardDisplay(playerIndex, score);
    }
    
    updateScorecardDisplay(playerIndex, score) {
        const scoreDisplays = document.querySelectorAll('.score-display-readonly');
        if (scoreDisplays[playerIndex]) {
            scoreDisplays[playerIndex].textContent = score || '–';
        }
        
        // Update the total as well
        const totalCells = document.querySelectorAll('.total-cell');
        if (totalCells[playerIndex]) {
            const player = this.currentGame.players[playerIndex];
            totalCells[playerIndex].textContent = this.calculatePlayerTotal(player);
        }
    }

    updateCircleSelection(playerIndex, selectedScore) {
        const panels = document.querySelectorAll('.player-panel');
        const panel = panels[playerIndex];
        if (panel) {
            const circles = panel.querySelectorAll('.score-circle');
            circles.forEach(circle => {
                const circleScore = parseInt(circle.dataset.score);
                circle.classList.toggle('selected', circleScore === selectedScore);
            });
        }
    }

    togglePlayerPanel(playerIndex) {
        const panels = document.querySelectorAll('.player-panel');
        const panel = panels[playerIndex];
        const minimizeBtn = panel.querySelector('.minimize-btn');
        
        panel.classList.toggle('minimized');
        minimizeBtn.textContent = panel.classList.contains('minimized') ? '+' : '−';
    }

    updatePanelNavigationButtons() {
        const prevBtn = document.getElementById('prev-hole-panels');
        const nextBtn = document.getElementById('next-hole-panels');
        
        if (prevBtn && nextBtn) {
            prevBtn.disabled = this.currentHole === 1;
            nextBtn.disabled = false;
            
            if (this.currentHole === this.currentGame.totalHoles) {
                nextBtn.textContent = '🏆 Finish Game';
                nextBtn.classList.add('finish-game');
            } else {
                nextBtn.textContent = 'Next Hole →';
                nextBtn.classList.remove('finish-game');
            }
            
            // Update previous button text
            prevBtn.textContent = '← Previous Hole';
        }
    }

    previousHolePanels() {
        if (this.currentHole > 1) {
            this.currentHole--;
            this.setupPlayerPanels();
        }
    }

    nextHolePanels() {
        if (this.currentHole < this.currentGame.totalHoles) {
            this.currentHole++;
            this.setupPlayerPanels();
        } else {
            this.completeGamePanels();
        }
    }

    completeGamePanels() {
        this.currentGame.isComplete = true;
        this.saveFinalGame(); // Auto-save the completed game
        
        // Hide bottom navigation when game summary is shown
        const bottomNav = document.querySelector('#player-panels-screen .bottom-nav');
        if (bottomNav) {
            bottomNav.style.display = 'none';
        }
        
        this.showGameCompleteScreen();
    }

    showGameCompleteScreen() {
        // Set completion date
        const completionDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        document.getElementById('completion-date').textContent = completionDate;
        
        // Update game stats
        document.getElementById('stats-holes').textContent = this.currentGame.totalHoles;
        document.getElementById('stats-players').textContent = this.currentGame.players.length;
        const scoringModeText = this.currentGame.scoringMode === 'circles' ? 'Circle Selection' : 'Plus/Minus';
        document.getElementById('stats-scoring-mode').textContent = scoringModeText;
        
        // Render final leaderboard
        this.renderFinalLeaderboard();
        
        // Show the game complete screen
        this.showScreen('game-complete-screen');
    }
    
    renderFinalLeaderboard() {
        const leaderboardDiv = document.getElementById('final-leaderboard');
        leaderboardDiv.innerHTML = '';
        
        // Sort players by total score (lowest first)
        const sortedPlayers = [...this.currentGame.players].sort((a, b) => 
            this.calculatePlayerTotal(a) - this.calculatePlayerTotal(b)
        );
        
        sortedPlayers.forEach((player, index) => {
            const playerResult = document.createElement('div');
            playerResult.className = `player-result ${index === 0 ? 'winner' : ''}`;
            playerResult.style.setProperty('--player-color', player.color);
            
            const position = index + 1;
            const positionText = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : `${position}.`;
            
            playerResult.innerHTML = `
                <div class="player-result-content">
                    <span class="position">${positionText}</span>
                    <div class="player-info">
                        <div class="player-color-dot" style="background-color: ${player.color}"></div>
                        <span class="player-name">${player.name}</span>
                    </div>
                    <span class="final-score">${this.calculatePlayerTotal(player)}</span>
                    ${index === 0 ? '<span class="winner-badge">👑</span>' : ''}
                </div>
            `;
            leaderboardDiv.appendChild(playerResult);
        });
    }
    
    startNewGameFromComplete() {
        this.currentGame = null;
        this.currentHole = 1;
        this.scoringMode = 'plus-minus';
        this.showScreen('setup-screen');
    }
    
    renderGameSummaryPanels() {
        const finalScoresDiv = document.getElementById('final-scores-panels');
        finalScoresDiv.innerHTML = '';
        
        // Sort players by total score (lowest first)
        const sortedPlayers = [...this.currentGame.players].sort((a, b) => 
            this.calculatePlayerTotal(a) - this.calculatePlayerTotal(b)
        );
        
        sortedPlayers.forEach((player, index) => {
            const playerResult = document.createElement('div');
            playerResult.className = `player-result ${index === 0 ? 'winner' : ''}`;
            playerResult.innerHTML = `
                <span class="position">${index + 1}.</span>
                <span class="player-name">${player.name}</span>
                <span class="final-score">${this.calculatePlayerTotal(player)}</span>
                ${index === 0 ? '<span class="winner-badge">🏆</span>' : ''}
            `;
            finalScoresDiv.appendChild(playerResult);
        });
    }

    checkGameCompletePanels() {
        document.getElementById('game-summary-panels').style.display = 
            this.currentGame && this.currentGame.isComplete ? 'block' : 'none';
    }

    showScorecard() {
        this.setupGameScreen();
        this.showScreen('game-screen');
    }

    setupGameScreen() {
        document.getElementById('total-holes').textContent = this.currentGame.totalHoles;
        
        this.renderScorecard();
        this.checkGameComplete();
    }

    renderScorecard() {
        const scorecardDiv = document.querySelector('.scorecard');
        
        // Clear existing content
        scorecardDiv.innerHTML = '';
        
        // Debug: Check if we have valid game data
        if (!this.currentGame || !this.currentGame.players || this.currentGame.players.length === 0) {
            console.error('No valid game data found');
            scorecardDiv.innerHTML = '<div class="error">No game data available</div>';
            return;
        }
        
        // Create scrollable container
        const scrollContainer = document.createElement('div');
        scrollContainer.className = 'scorecard-scroll-container';
        
        // Create table structure
        const table = document.createElement('div');
        table.className = 'scorecard-table';
        
        // Create header row
        const headerRow = document.createElement('div');
        headerRow.className = 'scorecard-row header-row';
        
        // Player header (sticky column)
        const playerHeader = document.createElement('div');
        playerHeader.className = 'scorecard-cell player-header sticky-column';
        playerHeader.textContent = 'Player';
        headerRow.appendChild(playerHeader);
        
        // Hole headers
        for (let hole = 1; hole <= this.currentGame.totalHoles; hole++) {
            const holeHeader = document.createElement('div');
            holeHeader.className = 'scorecard-cell hole-header';
            holeHeader.textContent = hole;
            headerRow.appendChild(holeHeader);
        }
        
        // Total header
        const totalHeader = document.createElement('div');
        totalHeader.className = 'scorecard-cell total-header sticky-total';
        totalHeader.textContent = 'Total';
        headerRow.appendChild(totalHeader);
        
        table.appendChild(headerRow);
        
        // Create player rows
        this.currentGame.players.forEach((player, playerIndex) => {
            const playerRow = document.createElement('div');
            playerRow.className = 'scorecard-row player-row';
            
            // Player name cell (sticky column)
            const nameCell = document.createElement('div');
            nameCell.className = 'scorecard-cell player-name-cell sticky-column';
            nameCell.innerHTML = `
                <div class="player-name-content">
                    <div class="player-color-dot" style="background-color: ${player.color}"></div>
                    <span class="player-name-text">${player.name}</span>
                </div>
            `;
            playerRow.appendChild(nameCell);
            
            // Score cells for each hole
            for (let hole = 1; hole <= this.currentGame.totalHoles; hole++) {
                const scoreCell = document.createElement('div');
                scoreCell.className = 'scorecard-cell score-cell';
                const scoreDisplay = document.createElement('div');
                scoreDisplay.className = 'score-display-readonly';
                scoreDisplay.textContent = player.scores[hole - 1] || '–';
                scoreCell.appendChild(scoreDisplay);
                playerRow.appendChild(scoreCell);
            }
            
            // Total score cell (sticky)
            const totalCell = document.createElement('div');
            totalCell.className = 'scorecard-cell total-cell sticky-total';
            totalCell.textContent = this.calculatePlayerTotal(player);
            playerRow.appendChild(totalCell);
            
            table.appendChild(playerRow);
        });
        
        scrollContainer.appendChild(table);
        scorecardDiv.appendChild(scrollContainer);
    }

    updateScore(playerIndex, score) {
        const player = this.currentGame.players[playerIndex];
        player.scores[this.currentHole - 1] = score ? parseInt(score) : null;
        
        // Update total display
        const totalCells = document.querySelectorAll('.total-cell');
        totalCells[playerIndex].textContent = this.calculatePlayerTotal(player);
    }

    calculatePlayerTotal(player) {
        return player.scores.reduce((total, score) => total + (score || 0), 0);
    }


    completeGame() {
        this.currentGame.isComplete = true;
        this.renderGameSummary();
        document.getElementById('game-summary').style.display = 'block';
        
        // Hide bottom navigation when game summary is shown
        const bottomNav = document.querySelector('#game-screen .bottom-nav');
        if (bottomNav) {
            bottomNav.style.display = 'none';
        }
    }

    renderGameSummary() {
        const finalScoresDiv = document.getElementById('final-scores');
        finalScoresDiv.innerHTML = '';
        
        // Sort players by total score (lowest first)
        const sortedPlayers = [...this.currentGame.players].sort((a, b) => 
            this.calculatePlayerTotal(a) - this.calculatePlayerTotal(b)
        );
        
        sortedPlayers.forEach((player, index) => {
            const playerResult = document.createElement('div');
            playerResult.className = `player-result ${index === 0 ? 'winner' : ''}`;
            playerResult.innerHTML = `
                <span class="position">${index + 1}.</span>
                <span class="player-name">${player.name}</span>
                <span class="final-score">${this.calculatePlayerTotal(player)}</span>
                ${index === 0 ? '<span class="winner-badge">🏆</span>' : ''}
            `;
            finalScoresDiv.appendChild(playerResult);
        });
    }

    saveGame(showNotification = true) {
        const games = this.getSavedGames();
        const existingIndex = games.findIndex(game => game.id === this.currentGame.id);
        
        if (existingIndex >= 0) {
            games[existingIndex] = this.currentGame;
        } else {
            games.push(this.currentGame);
        }
        
        localStorage.setItem('miniGolfGames', JSON.stringify(games));
        
        if (showNotification) {
            this.showNotification('Game saved successfully!', 'success');
        }
    }

    saveFinalGame() {
        this.saveGame();
        this.showScreen('setup-screen');
    }

    getSavedGames() {
        try {
            return JSON.parse(localStorage.getItem('miniGolfGames')) || [];
        } catch {
            return [];
        }
    }



    showPastMatches() {
        this.renderPastMatches();
        this.showScreen('past-matches-screen');
    }


    renderPastMatches() {
        const pastMatchesList = document.getElementById('past-matches-list');
        const noMatchesDiv = document.getElementById('no-past-matches');
        const games = this.getSavedGames().filter(game => game.isComplete);
        
        pastMatchesList.innerHTML = '';
        
        if (games.length === 0) {
            noMatchesDiv.style.display = 'block';
            pastMatchesList.style.display = 'none';
            return;
        }
        
        noMatchesDiv.style.display = 'none';
        pastMatchesList.style.display = 'block';
        
        // Sort games by date (most recent first)
        games.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        games.forEach(game => {
            const matchCard = document.createElement('div');
            matchCard.className = 'past-match-card';
            
            // Sort players by score to find winner
            const sortedPlayers = [...game.players].sort((a, b) => 
                this.calculatePlayerTotal(a) - this.calculatePlayerTotal(b)
            );
            
            const winner = sortedPlayers[0];
            const gameDate = new Date(game.date);
            const dateString = gameDate.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            const timeString = gameDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const gameTitle = game.title || `Game ${games.indexOf(game) + 1}`;
            
            matchCard.innerHTML = `
                <div class="past-match-header">
                    <div class="past-match-info">
                        <div class="past-match-title">${gameTitle}</div>
                        <div class="past-match-date">
                            📅 ${dateString} at ${timeString}
                        </div>
                        <div class="past-match-meta">
                            <div class="match-holes">
                                ⛳ ${game.totalHoles} holes
                            </div>
                            <div class="match-players">
                                👥 ${game.players.length} players
                            </div>
                        </div>
                    </div>
                    <div class="past-match-winner">
                        🏆 ${winner.name}
                    </div>
                </div>
                <div class="past-match-players">
                    ${sortedPlayers.map((player, index) => 
                        `<div class="past-match-player ${index === 0 ? 'winner' : ''}">
                            <span class="player-name ${index === 0 ? 'winner' : ''}">
                                ${index === 0 ? '🥇 ' : ''}${player.name}
                            </span>
                            <span class="player-score ${index === 0 ? 'winner' : ''}">
                                ${this.calculatePlayerTotal(player)}
                            </span>
                        </div>`
                    ).join('')}
                </div>
            `;
            
            pastMatchesList.appendChild(matchCard);
        });
    }

    showScreen(screenId) {
        // Remove active class from all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
            screen.style.display = 'none'; // Force hide all screens
        });
        
        // Show only the target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            targetScreen.style.display = 'block'; // Force show target screen
        }
    }
    
    toggleSideMenu() {
        const sideMenu = document.getElementById('side-menu');
        const overlay = document.getElementById('side-menu-overlay');
        const hamburger = document.getElementById('hamburger-menu');
        
        if (sideMenu && overlay && hamburger) {
            const isActive = sideMenu.classList.contains('active');
            
            if (isActive) {
                this.closeSideMenu();
            } else {
                sideMenu.classList.add('active');
                overlay.classList.add('active');
                hamburger.classList.add('active', 'menu-open');
                // Prevent body scrolling when menu is open
                document.body.style.overflow = 'hidden';
            }
        }
    }
    
    closeSideMenu() {
        const sideMenu = document.getElementById('side-menu');
        const overlay = document.getElementById('side-menu-overlay');
        const hamburger = document.getElementById('hamburger-menu');
        
        if (sideMenu && overlay && hamburger) {
            sideMenu.classList.remove('active');
            overlay.classList.remove('active');
            hamburger.classList.remove('active', 'menu-open');
            // Restore body scrolling
            document.body.style.overflow = '';
        }
    }

    showNotification(message, type = 'info') {
        // Mobile-friendly toast notification
        try {
            const notice = document.createElement('div');
            notice.className = `toast-notification ${type}`;
            
            // Add icon based on type
            const icon = type === 'error' ? '⚠️' : type === 'success' ? '✓' : '📝';
            notice.innerHTML = `
                <div class="toast-icon">${icon}</div>
                <div class="toast-message">${message}</div>
            `;
            
            // Enhanced mobile-friendly styling
            notice.style.position = 'fixed';
            notice.style.top = '20px';
            notice.style.left = '50%';
            notice.style.transform = 'translateX(-50%) translateY(-100%)';
            notice.style.background = type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6';
            notice.style.color = 'white';
            notice.style.padding = '16px 20px';
            notice.style.borderRadius = '12px';
            notice.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
            notice.style.zIndex = '10001';
            notice.style.minWidth = '280px';
            notice.style.maxWidth = '90vw';
            notice.style.fontSize = '1rem';
            notice.style.fontWeight = '500';
            notice.style.display = 'flex';
            notice.style.alignItems = 'center';
            notice.style.gap = '12px';
            notice.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            notice.style.backdropFilter = 'blur(10px)';
            
            document.body.appendChild(notice);
            
            // Animate in
            requestAnimationFrame(() => {
                notice.style.transform = 'translateX(-50%) translateY(0)';
            });
            
            // Auto-dismiss
            setTimeout(() => {
                notice.style.transform = 'translateX(-50%) translateY(-100%)';
                notice.style.opacity = '0';
                setTimeout(() => notice.remove(), 300);
            }, 3000);
            
            // Allow manual dismiss by tapping
            notice.addEventListener('click', () => {
                notice.style.transform = 'translateX(-50%) translateY(-100%)';
                notice.style.opacity = '0';
                setTimeout(() => notice.remove(), 300);
            });
            
        } catch (e) {
            // Fallback to alert only as last resort
            alert(message);
        }
    }

    showNewGameSetup() {
        console.log('showNewGameSetup called');
        this.updatePlayerDropdowns();
        this.setupDropdownListeners();
        this.showScreen('setup-screen');
    }

    showLoadGameOptions() {
        console.log('showLoadGameOptions called');
        this.showSavedGamesScreen();
    }
    
    showSettings() {
        this.loadSettings();
        this.showScreen('settings-screen');
    }
    
    showHelpPlaceholder() {
        this.showNotification('Help documentation coming soon! 📚', 'info');
    }
    
    loadSettings() {
        const settings = this.getSettings();
        
        // Load default holes setting
        const defaultHolesSelect = document.getElementById('default-holes');
        if (defaultHolesSelect) {
            defaultHolesSelect.value = settings.defaultHoles;
        }
        
        // Load max strokes setting
        const maxStrokesSelect = document.getElementById('max-strokes');
        if (maxStrokesSelect) {
            maxStrokesSelect.value = settings.maxStrokes;
        }
    }
    
    getSettings() {
        const defaultSettings = {
            defaultHoles: '9',
            maxStrokes: '6'
        };
        
        try {
            const saved = localStorage.getItem('miniGolfSettings');
            if (saved) {
                return { ...defaultSettings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.warn('Failed to load settings:', e);
        }
        
        return defaultSettings;
    }
    
    saveSettings() {
        try {
            const settings = {
                defaultHoles: document.getElementById('default-holes')?.value || '9',
                maxStrokes: document.getElementById('max-strokes')?.value || '6'
            };
            
            localStorage.setItem('miniGolfSettings', JSON.stringify(settings));
            
            // Update the max strokes for circles if needed
            this.updateMaxStrokes(parseInt(settings.maxStrokes));
            
            this.showNotification('Settings saved successfully! ✓', 'success');
            
        } catch (e) {
            console.error('Failed to save settings:', e);
            this.showNotification('Failed to save settings. Please try again.', 'error');
        }
    }
    
    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to their default values?')) {
            try {
                localStorage.removeItem('miniGolfSettings');
                this.loadSettings();
            } catch (e) {
                console.error('Failed to reset settings:', e);
                this.showNotification('Failed to reset settings. Please try again.', 'error');
            }
        }
    }
    
    clearAllData() {
        if (confirm('Are you sure you want to delete ALL saved games and history? This action cannot be undone!')) {
            if (confirm('This will permanently delete all your game data. Are you absolutely sure?')) {
                try {
                    localStorage.removeItem('miniGolfGames');
                } catch (e) {
                    console.error('Failed to clear data:', e);
                    this.showNotification('Failed to clear saved games. Please try again.', 'error');
                }
            }
        }
    }
    
    updateMaxStrokes(maxStrokes) {
        // This will update the circle scoring interface to show the correct number of circles
        this.maxStrokes = maxStrokes;
    }
    
    showSavedGamesScreen() {
        this.renderSavedGamesList();
        this.showScreen('saved-games-screen');
    }
    
    renderSavedGamesList() {
        const noSavedGames = document.getElementById('no-saved-games');
        const inProgressSection = document.getElementById('in-progress-section');
        const inProgressGames = document.getElementById('in-progress-games');
        const savedGames = this.getSavedGames();
        
        // Clear existing content
        inProgressGames.innerHTML = '';
        
        // Only show in-progress games (not completed ones)
        const inProgress = savedGames.filter(game => !game.isComplete)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (inProgress.length === 0) {
            noSavedGames.style.display = 'block';
            inProgressSection.style.display = 'none';
            return;
        }
        
        noSavedGames.style.display = 'none';
        inProgressSection.style.display = 'block';
        
        // Render in-progress games
        inProgress.forEach((game, index) => {
            const gameItem = this.createGameItem(game, inProgress.length - index, 'in-progress');
            inProgressGames.appendChild(gameItem);
        });
    }
    
    createGameItem(game, gameNumber, type) {
        const gameItem = document.createElement('div');
        gameItem.className = 'saved-game-item';
        
        const gameDate = new Date(game.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const scoringModeText = game.scoringMode === 'circles' ? 'Circle Selection' : 'Plus/Minus';
        
        // Get current progress (since all games here are in-progress)
        let currentHole = 1;
        for (let hole = 1; hole <= game.totalHoles; hole++) {
            const allPlayersHaveScores = game.players.every(player => 
                player.scores[hole - 1] !== undefined && player.scores[hole - 1] !== null
            );
            if (!allPlayersHaveScores) {
                currentHole = hole;
                break;
            }
        }
        
        const progressInfo = `<div class="progress-info">
            Currently on hole ${currentHole} of ${game.totalHoles}
        </div>`;
        
        const gameTitle = game.title || `Game #${gameNumber}`;
        
        gameItem.innerHTML = `
            <div class="saved-game-header">
                <div class="saved-game-info">
                    <h3>${gameTitle}</h3>
                    <div class="saved-game-meta">
                        <span class="game-date">${gameDate}</span>
                        <span class="game-holes">${game.totalHoles} holes</span>
                        <span class="game-mode">${scoringModeText}</span>
                        <span class="game-status in-progress">In Progress</span>
                    </div>
                    ${progressInfo}
                </div>
            </div>
            <div class="saved-game-players">
                ${game.players.map(player => `
                    <div class="saved-game-player">
                        <div class="saved-game-player-dot" style="background-color: ${player.color}"></div>
                        <span class="player-name">${player.name}</span>
                        <span class="player-score">(${this.calculatePlayerTotal(player)})</span>
                    </div>
                `).join('')}
            </div>
            <div class="saved-game-actions">
                <button class="btn primary" onclick="app.loadSavedGame(${game.id})">Continue Playing</button>
                <button class="btn danger" onclick="app.deleteSavedGame(${game.id})">Delete</button>
            </div>
        `;
        
        return gameItem;
    }
    
    loadSavedGame(gameId) {
        const savedGames = this.getSavedGames();
        const gameToLoad = savedGames.find(game => game.id === gameId);
        
        if (!gameToLoad) {
            this.showNotification('Game not found!', 'error');
            return;
        }
        
        this.currentGame = gameToLoad;
        this.scoringMode = gameToLoad.scoringMode || 'plus-minus';
        
        // Find the current hole (first hole without scores for all players)
        this.currentHole = 1;
        for (let hole = 1; hole <= gameToLoad.totalHoles; hole++) {
            const allPlayersHaveScores = gameToLoad.players.every(player => 
                player.scores[hole - 1] !== undefined && player.scores[hole - 1] !== null
            );
            if (!allPlayersHaveScores) {
                this.currentHole = hole;
                break;
            }
        }
        
        this.setupPlayerPanels();
        this.showScreen('player-panels-screen');
    }
    
    viewGameDetails(gameId) {
        const savedGames = this.getSavedGames();
        const game = savedGames.find(g => g.id === gameId);
        
        if (!game) {
            this.showNotification('Game not found!', 'error');
            return;
        }
        
        this.currentGame = game;
        this.currentHole = 1;
        this.showScorecard();
    }
    
    deleteSavedGame(gameId) {
        // Create mobile-friendly confirmation
        const confirmDialog = document.createElement('div');
        confirmDialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10002;
            padding: 20px;
        `;
        
        confirmDialog.innerHTML = `
            <div style="
                background: white;
                border-radius: 16px;
                padding: 24px;
                max-width: 400px;
                width: 100%;
                text-align: center;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
            ">
                <div style="font-size: 1.3rem; font-weight: 600; margin-bottom: 12px; color: #ef4444;">
                    🗑️ Delete Game?
                </div>
                <p style="margin-bottom: 24px; color: #6b7280; line-height: 1.5;">
                    Are you sure you want to delete this game? This action cannot be undone.
                </p>
                <div style="display: flex; gap: 12px;">
                    <button id="cancel-delete" style="
                        flex: 1;
                        padding: 14px 20px;
                        border: 2px solid #e5e7eb;
                        background: white;
                        color: #374151;
                        border-radius: 12px;
                        font-size: 1rem;
                        font-weight: 600;
                        cursor: pointer;
                    ">Cancel</button>
                    <button id="confirm-delete" style="
                        flex: 1;
                        padding: 14px 20px;
                        border: none;
                        background: #ef4444;
                        color: white;
                        border-radius: 12px;
                        font-size: 1rem;
                        font-weight: 600;
                        cursor: pointer;
                    ">Delete</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(confirmDialog);
        
        // Handle button clicks
        confirmDialog.querySelector('#cancel-delete').addEventListener('click', () => {
            confirmDialog.remove();
        });
        
        confirmDialog.querySelector('#confirm-delete').addEventListener('click', () => {
            let savedGames = this.getSavedGames();
            savedGames = savedGames.filter(game => game.id !== gameId);
            localStorage.setItem('miniGolfGames', JSON.stringify(savedGames));
            
            this.renderSavedGamesList();
            confirmDialog.remove();
        });
        
        // Close on background click
        confirmDialog.addEventListener('click', (e) => {
            if (e.target === confirmDialog) {
                confirmDialog.remove();
            }
        });
    }

    checkGameComplete() {
        document.getElementById('game-summary').style.display = 
            this.currentGame && this.currentGame.isComplete ? 'block' : 'none';
    }
    
    // Player dropdown functionality
    getPreviousPlayerNames() {
        const savedGames = this.getSavedGames();
        const completedGames = savedGames.filter(game => game.isComplete);
        const playerNames = new Set();
        
        completedGames.forEach(game => {
            game.players.forEach(player => {
                if (player.name && player.name.trim()) {
                    playerNames.add(player.name.trim());
                }
            });
        });
        
        return Array.from(playerNames).sort();
    }
    
    updatePlayerDropdowns() {
        const dropdowns = document.querySelectorAll('.player-name-dropdown');
        const previousNames = this.getPreviousPlayerNames();
        
        dropdowns.forEach(dropdown => {
            // Clear existing options except the first one
            dropdown.innerHTML = '<option value="">Select previous player...</option>';
            
            // Add previous player names
            previousNames.forEach(name => {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                dropdown.appendChild(option);
            });
        });
    }
    
    setupDropdownListeners() {
        // Remove existing listeners to prevent duplicates
        const playersList = document.getElementById('players-list');
        if (!playersList) return;
        
        // Handle dropdown toggle buttons
        playersList.addEventListener('click', (e) => {
            if (e.target.classList.contains('toggle-dropdown-btn')) {
                const playerInput = e.target.closest('.player-input');
                const dropdown = playerInput.querySelector('.player-name-dropdown');
                const textInput = playerInput.querySelector('.player-name-field');
                
                if (dropdown.style.display === 'none') {
                    dropdown.style.display = 'block';
                    textInput.style.display = 'none';
                    e.target.textContent = '▲';
                } else {
                    dropdown.style.display = 'none';
                    textInput.style.display = 'block';
                    e.target.textContent = '▼';
                }
            }
        });
        
        // Handle dropdown selection
        playersList.addEventListener('change', (e) => {
            if (e.target.classList.contains('player-name-dropdown')) {
                const playerInput = e.target.closest('.player-input');
                const textInput = playerInput.querySelector('.player-name-field');
                const toggleBtn = playerInput.querySelector('.toggle-dropdown-btn');
                
                if (e.target.value) {
                    textInput.value = e.target.value;
                }
                
                // Hide dropdown and show text input
                e.target.style.display = 'none';
                textInput.style.display = 'block';
                toggleBtn.textContent = '▼';
            }
        });
    }
    
    // Leaderboard functionality
    showLeaderboard() {
        // Ensure history screen is completely hidden and cleared
        const historyScreen = document.getElementById('history-screen');
        const historyDiv = document.getElementById('history-list');
        
        if (historyScreen) {
            historyScreen.classList.remove('active');
            historyScreen.style.display = 'none !important';
        }
        
        if (historyDiv) {
            historyDiv.innerHTML = '';
            historyDiv.style.display = 'none';
        }
        
        // Clear any stray history game elements that might exist
        document.querySelectorAll('.history-game').forEach(el => el.remove());
        document.querySelectorAll('.result-row').forEach(el => {
            // Only remove result-rows that are NOT in the leaderboard
            if (!el.closest('#leaderboard-screen')) {
                el.remove();
            }
        });
        
        this.renderLeaderboard();
        this.showScreen('leaderboard-screen');
    }
    
    calculatePlayerStats(playerName) {
        const savedGames = this.getSavedGames();
        const completedGames = savedGames.filter(game => game.isComplete);
        
        let gamesPlayed = 0;
        let totalScore = 0;
        let wins = 0;
        let bestScore = null;
        let totalHoles = 0;
        
        completedGames.forEach(game => {
            const player = game.players.find(p => p.name === playerName);
            if (player) {
                gamesPlayed++;
                const playerTotal = this.calculatePlayerTotal(player);
                totalScore += playerTotal;
                totalHoles += game.totalHoles;
                
                if (bestScore === null || playerTotal < bestScore) {
                    bestScore = playerTotal;
                }
                
                // Check if this player won (lowest score)
                const allTotals = game.players.map(p => this.calculatePlayerTotal(p));
                const minScore = Math.min(...allTotals);
                if (playerTotal === minScore) {
                    wins++;
                }
            }
        });
        
        return {
            name: playerName,
            gamesPlayed,
            wins,
            winRate: gamesPlayed > 0 ? ((wins / gamesPlayed) * 100).toFixed(1) : 0,
            averageScore: gamesPlayed > 0 ? (totalScore / gamesPlayed).toFixed(1) : 0,
            bestScore: bestScore || 0,
            totalHoles
        };
    }
    
    renderLeaderboard() {
        const noDataDiv = document.getElementById('no-leaderboard-data');
        const topPlayersSection = document.getElementById('top-players-section');
        const playerLookupSection = document.getElementById('player-lookup-section');
        const top3StatsDiv = document.getElementById('top-3-stats');
        const playerDropdown = document.getElementById('player-dropdown');
        const selectedPlayerStatsDiv = document.getElementById('selected-player-stats');
        
        const previousNames = this.getPreviousPlayerNames();
        
        if (previousNames.length === 0) {
            noDataDiv.style.display = 'block';
            topPlayersSection.style.display = 'none';
            playerLookupSection.style.display = 'none';
            return;
        }
        
        noDataDiv.style.display = 'none';
        topPlayersSection.style.display = 'block';
        playerLookupSection.style.display = 'block';
        
        // Calculate stats for all players and sort by win rate, then by average score
        const playerStats = previousNames.map(name => this.calculatePlayerStats(name))
            .sort((a, b) => {
                if (b.winRate !== a.winRate) return b.winRate - a.winRate;
                return a.averageScore - b.averageScore; // Lower average score is better
            });
        
        // Render top 3 players
        this.renderTop3Players(top3StatsDiv, playerStats.slice(0, 3));
        
        // Setup player dropdown
        this.setupPlayerDropdown(playerDropdown, playerStats);
        
        // Setup dropdown event listener
        playerDropdown.addEventListener('change', (e) => {
            if (e.target.value) {
                const selectedPlayer = playerStats.find(p => p.name === e.target.value);
                this.renderSelectedPlayerStats(selectedPlayerStatsDiv, selectedPlayer);
            } else {
                selectedPlayerStatsDiv.style.display = 'none';
            }
        });
    }
    
    renderTop3Players(container, top3Stats) {
        container.innerHTML = '';
        
        top3Stats.forEach((stats, index) => {
            const playerCard = document.createElement('div');
            playerCard.className = 'player-stats-card top-player-card';
            
            const rank = index + 1;
            let rankEmoji;
            if (rank === 1) {
                rankEmoji = '🥇';
            } else if (rank === 2) {
                rankEmoji = '🥈';
            } else if (rank === 3) {
                rankEmoji = '🥉';
            } else {
                rankEmoji = `#${rank}`;
            }
            
            playerCard.innerHTML = `
                <div class="player-stats-header">
                    <div class="player-rank">${rankEmoji}</div>
                    <div class="player-name">${stats.name}</div>
                    <div class="player-record">${stats.wins}W - ${stats.gamesPlayed - stats.wins}L</div>
                </div>
                <div class="player-stats-grid">
                    <div class="stat-item">
                        <div class="stat-value">${stats.gamesPlayed}</div>
                        <div class="stat-label">Games</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.winRate}%</div>
                        <div class="stat-label">Win Rate</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.averageScore}</div>
                        <div class="stat-label">Avg Score</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.bestScore}</div>
                        <div class="stat-label">Best Score</div>
                    </div>
                </div>
            `;
            
            container.appendChild(playerCard);
        });
    }
    
    setupPlayerDropdown(dropdown, allPlayerStats) {
        dropdown.innerHTML = '<option value="">Select a player...</option>';
        
        allPlayerStats.forEach(stats => {
            const option = document.createElement('option');
            option.value = stats.name;
            option.textContent = stats.name;
            dropdown.appendChild(option);
        });
    }
    
    renderSelectedPlayerStats(container, stats) {
        if (!stats) {
            container.style.display = 'none';
            return;
        }
        
        container.style.display = 'block';
        container.innerHTML = `
            <div class="player-stats-card selected-player-card">
                <div class="player-stats-header">
                    <div class="player-name">${stats.name}</div>
                    <div class="player-record">${stats.wins}W - ${stats.gamesPlayed - stats.wins}L</div>
                </div>
                <div class="player-stats-grid">
                    <div class="stat-item">
                        <div class="stat-value">${stats.gamesPlayed}</div>
                        <div class="stat-label">Games Played</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.wins}</div>
                        <div class="stat-label">Wins</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.winRate}%</div>
                        <div class="stat-label">Win Rate</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.averageScore}</div>
                        <div class="stat-label">Average Score</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.bestScore}</div>
                        <div class="stat-label">Best Score</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.totalHoles}</div>
                        <div class="stat-label">Total Holes</div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialize the app after DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM fully loaded, initializing app...');
    const app = new MiniGolfScorekeeper();
    window.app = app; // Make it globally accessible for debugging
});
