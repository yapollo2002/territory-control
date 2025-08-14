document.addEventListener('DOMContentLoaded', () => {
    // --- GAME SETUP AND STATE ---
    const gameBoard = document.getElementById('game-board');
    const resourceCountSpan = document.getElementById('resource-count');
    const gameMessage = document.getElementById('game-message');
    const gridSize = 10;
    const cells = [];

    let playerOccupied = new Set();
    let botPosition = Math.floor(Math.random() * gridSize * gridSize); // Start bot at random position
    let resources = 0;
    let gameStarted = false;

    // --- INITIALIZATION ---
    function initializeGame() {
        // Create the grid cells dynamically
        for (let i = 0; i < gridSize * gridSize; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.index = i;
            gameBoard.appendChild(cell);
            cells.push(cell);
        }

        // Add click listener to the entire board
        gameBoard.addEventListener('click', handlePlayerClick);

        // Start the bot's movement
        setInterval(moveBot, 2000); // Bot moves every 2 seconds

        // Mark the bot's initial position
        cells[botPosition].classList.add('bot-occupied');
    }


    // --- PLAYER ACTIONS ---
    function handlePlayerClick(event) {
        // Ensure the click is on a cell and not the grid gap
        if (!event.target.classList.contains('cell')) return;

        const cellIndex = parseInt(event.target.dataset.index);

        // Disallow clicking on the bot's cell
        if (cellIndex === botPosition) {
            updateMessage("You can't occupy the bot's cell!");
            return;
        }

        // Check if the cell can be occupied
        if (canOccupy(cellIndex)) {
            occupyCell(cellIndex);
        }
    }

    function canOccupy(index) {
        // First move: player can click any cell
        if (!gameStarted) {
            return true;
        }

        // Subsequent moves: requires resources and must be a neighbor
        if (resources > 0 && !playerOccupied.has(index)) {
            const neighbors = getNeighbors(index);
            // Check if any neighbor is already occupied by the player
            for (const neighbor of neighbors) {
                if (playerOccupied.has(neighbor)) {
                    return true;
                }
            }
        }
        updateMessage("You must select a cell next to one you own, and have resources!");
        return false;
    }

    function occupyCell(index) {
        if (!gameStarted) {
            gameStarted = true;
            // Start resource generation after the first move
            setInterval(generateResource, 5000); // Generate 1 resource every 5 seconds
            updateMessage("You've started! Resources will generate every 5 seconds.");
        } else {
            resources--; // Use one resource
        }
        
        playerOccupied.add(index);
        cells[index].classList.add('player-occupied');
        updateResourceDisplay();
    }


    // --- RESOURCE MANAGEMENT ---
    function generateResource() {
        // Can't generate more resources than empty cells available
        const maxResources = (gridSize * gridSize) - playerOccupied.size;
        if (resources < maxResources) {
             resources++;
             updateResourceDisplay();
             updateMessage("A new resource has been generated!");
        }
    }


    // --- BOT LOGIC ---
    function moveBot() {
        // Clear the bot's previous position from the view
        cells[botPosition].classList.remove('bot-occupied');

        // Move the bot to a random adjacent cell
        const botNeighbors = getNeighbors(botPosition);
        botPosition = botNeighbors[Math.floor(Math.random() * botNeighbors.length)];

        // Check if the bot landed on a player-occupied cell
        if (playerOccupied.has(botPosition)) {
            playerOccupied.delete(botPosition);
            cells[botPosition].classList.remove('player-occupied');
            updateMessage("The bot destroyed one of your cells!");
        }

        // Mark the bot's new position
        cells[botPosition].classList.add('bot-occupied');
    }


    // --- HELPER & UTILITY FUNCTIONS ---
    function getNeighbors(index) {
        const neighbors = [];
        const row = Math.floor(index / gridSize);
        const col = index % gridSize;

        // Check top neighbor
        if (row > 0) neighbors.push(index - gridSize);
        // Check bottom neighbor
        if (row < gridSize - 1) neighbors.push(index + gridSize);
        // Check left neighbor
        if (col > 0) neighbors.push(index - 1);
        // Check right neighbor
        if (col < gridSize - 1) neighbors.push(index + 1);

        return neighbors;
    }

    function updateResourceDisplay() {
        resourceCountSpan.textContent = resources;
    }

    function updateMessage(msg) {
        gameMessage.textContent = msg;
    }

    // --- START THE GAME ---
    initializeGame();
});