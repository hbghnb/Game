// Game state
let cookies = 0;
let totalCookies = 0;
let cookiesPerSecond = 0;

// Upgrade data
const upgrades = {
    cursor: { count: 0, cost: 15, cps: 0.1, name: 'المؤشر' },
    grandma: { count: 0, cost: 100, cps: 1, name: 'الجدة' },
    farm: { count: 0, cost: 1100, cps: 8, name: 'المزرعة' },
    mine: { count: 0, cost: 12000, cps: 47, name: 'المنجم' }
};

// DOM elements
const cookieElement = document.getElementById('cookie');
const cookieCountElement = document.getElementById('cookieCount');
const cookiesPerSecondElement = document.getElementById('cookiesPerSecond');
const totalCookiesElement = document.getElementById('totalCookies');
const clickFeedbackElement = document.getElementById('clickFeedback');

// Initialize game
function init() {
    loadGame();
    updateDisplay();
    setupEventListeners();
    startGameLoop();
}

// Event listeners
function setupEventListeners() {
    cookieElement.addEventListener('click', handleCookieClick);
    document.getElementById('buyCursor').addEventListener('click', () => buyUpgrade('cursor'));
    document.getElementById('buyGrandma').addEventListener('click', () => buyUpgrade('grandma'));
    document.getElementById('buyFarm').addEventListener('click', () => buyUpgrade('farm'));
    document.getElementById('buyMine').addEventListener('click', () => buyUpgrade('mine'));
}

// Cookie click handler
function handleCookieClick(event) {
    cookies += 1;
    totalCookies += 1;

    // Visual feedback
    showClickFeedback(event);

    updateDisplay();
    saveGame();
}

// Show click feedback animation
function showClickFeedback(event) {
    const rect = cookieElement.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    clickFeedbackElement.style.left = x + 'px';
    clickFeedbackElement.style.top = y + 'px';
    clickFeedbackElement.textContent = '+1';
    clickFeedbackElement.style.animation = 'none';
    clickFeedbackElement.offsetHeight; // Trigger reflow
    clickFeedbackElement.style.animation = 'fadeUp 1s ease-out forwards';
}

// Buy upgrade
function buyUpgrade(type) {
    const upgrade = upgrades[type];
    if (cookies >= upgrade.cost) {
        cookies -= upgrade.cost;
        upgrade.count += 1;
        upgrade.cost = Math.floor(upgrade.cost * 1.15); // Increase cost
        cookiesPerSecond += upgrade.cps;

        updateDisplay();
        updateUpgradeButtons();
        saveGame();
    }
}

// Update upgrade buttons
function updateUpgradeButtons() {
    Object.keys(upgrades).forEach(type => {
        const upgrade = upgrades[type];
        const costElement = document.getElementById(`${type}Cost`);
        const countElement = document.getElementById(`${type}Count`);
        const buttonElement = document.getElementById(`buy${type.charAt(0).toUpperCase() + type.slice(1)}`);

        costElement.textContent = formatNumber(upgrade.cost);
        countElement.textContent = upgrade.count;
        buttonElement.disabled = cookies < upgrade.cost;
    });
}

// Game loop
function startGameLoop() {
    setInterval(() => {
        cookies += cookiesPerSecond / 10; // Update every 100ms
        totalCookies += cookiesPerSecond / 10;
        updateDisplay();
        saveGame();
    }, 100);
}

// Update display
function updateDisplay() {
    cookieCountElement.textContent = formatNumber(Math.floor(cookies));
    cookiesPerSecondElement.textContent = formatNumber(cookiesPerSecond);
    totalCookiesElement.textContent = formatNumber(Math.floor(totalCookies));
    updateUpgradeButtons();
}

// Format numbers for Arabic display
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return Math.floor(num).toString();
}

// Save game to localStorage
function saveGame() {
    const gameData = {
        cookies: cookies,
        totalCookies: totalCookies,
        cookiesPerSecond: cookiesPerSecond,
        upgrades: upgrades
    };
    localStorage.setItem('cookieClickerSave', JSON.stringify(gameData));
}

// Load game from localStorage
function loadGame() {
    const savedGame = localStorage.getItem('cookieClickerSave');
    if (savedGame) {
        const gameData = JSON.parse(savedGame);
        cookies = gameData.cookies || 0;
        totalCookies = gameData.totalCookies || 0;
        cookiesPerSecond = gameData.cookiesPerSecond || 0;

        if (gameData.upgrades) {
            Object.keys(gameData.upgrades).forEach(type => {
                upgrades[type] = gameData.upgrades[type];
            });
        }
    }
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', init);