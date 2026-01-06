// Game State
let gameState = {
    cookies: 0,
    cookiesPerSecond: 0,
    clickPower: 1,
    totalClicks: 0,
    upgrades: []
};

// Upgrade Definitions
const upgradeDefinitions = [
    {
        id: 'cursor',
        name: 'المؤشر',
        icon: '👆',
        description: 'ينقر تلقائياً',
        baseCost: 15,
        cps: 0.1,
        owned: 0
    },
    {
        id: 'grandma',
        name: 'الجدة',
        icon: '👵',
        description: 'تخبز الكوكيز',
        baseCost: 100,
        cps: 1,
        owned: 0
    },
    {
        id: 'farm',
        name: 'المزرعة',
        icon: '🌾',
        description: 'تزرع الكوكيز',
        baseCost: 500,
        cps: 8,
        owned: 0
    },
    {
        id: 'mine',
        name: 'المنجم',
        icon: '⛏️',
        description: 'تستخرج رقائق الشوكولاتة',
        baseCost: 3000,
        cps: 47,
        owned: 0
    },
    {
        id: 'factory',
        name: 'المصنع',
        icon: '🏭',
        description: 'ينتج الكوكيز بكميات كبيرة',
        baseCost: 10000,
        cps: 260,
        owned: 0
    },
    {
        id: 'bank',
        name: 'البنك',
        icon: '🏦',
        description: 'يستثمر في الكوكيز',
        baseCost: 40000,
        cps: 1400,
        owned: 0
    },
    {
        id: 'temple',
        name: 'المعبد',
        icon: '🛕',
        description: 'يستدعي قوى الكوكيز',
        baseCost: 200000,
        cps: 7800,
        owned: 0
    },
    {
        id: 'wizard',
        name: 'الساحر',
        icon: '🧙',
        description: 'يسحر الكوكيز للوجود',
        baseCost: 1666666,
        cps: 44000,
        owned: 0
    },
    {
        id: 'spaceship',
        name: 'سفينة الفضاء',
        icon: '🚀',
        description: 'تجلب كوكيز من الفضاء',
        baseCost: 123456789,
        cps: 260000,
        owned: 0
    },
    {
        id: 'portal',
        name: 'البوابة',
        icon: '🌀',
        description: 'بوابة لبعد الكوكيز',
        baseCost: 3999999999,
        cps: 1600000,
        owned: 0
    }
];

// Initialize upgrades from definitions
gameState.upgrades = upgradeDefinitions.map(def => ({...def}));

// DOM Elements
const cookieButton = document.getElementById('cookieButton');
const cookieCountElement = document.getElementById('cookieCount');
const cookiesPerSecondElement = document.getElementById('cookiesPerSecond');
const shopItemsContainer = document.getElementById('shopItems');
const resetButton = document.getElementById('resetButton');
const saveButton = document.getElementById('saveButton');
const toastElement = document.getElementById('toast');
const clickAnimationsContainer = document.getElementById('clickAnimations');

// Format large numbers
function formatNumber(num) {
    if (num < 1000) return Math.floor(num).toString();
    if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
    if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
    if (num < 1000000000000) return (num / 1000000000).toFixed(1) + 'B';
    return (num / 1000000000000).toFixed(1) + 'T';
}

// Calculate upgrade cost with scaling
function getUpgradeCost(upgrade) {
    return Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.owned));
}

// Show toast notification
function showToast(message) {
    toastElement.textContent = message;
    toastElement.classList.add('show');
    setTimeout(() => {
        toastElement.classList.remove('show');
    }, 2000);
}

// Create click animation
function createClickAnimation(x, y) {
    const clickNumber = document.createElement('div');
    clickNumber.className = 'click-number';
    clickNumber.textContent = '+' + formatNumber(gameState.clickPower);
    clickNumber.style.left = x + 'px';
    clickNumber.style.top = y + 'px';
    clickAnimationsContainer.appendChild(clickNumber);
    
    setTimeout(() => {
        clickNumber.remove();
    }, 1000);
}

// Cookie click handler
cookieButton.addEventListener('click', (e) => {
    gameState.cookies += gameState.clickPower;
    gameState.totalClicks++;
    
    // Get click position relative to container
    const rect = clickAnimationsContainer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    createClickAnimation(x, y);
    updateDisplay();
});

// Touch event for better mobile support
cookieButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = clickAnimationsContainer.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    gameState.cookies += gameState.clickPower;
    gameState.totalClicks++;
    createClickAnimation(x, y);
    updateDisplay();
});

// Buy upgrade
function buyUpgrade(upgradeId) {
    const upgrade = gameState.upgrades.find(u => u.id === upgradeId);
    if (!upgrade) return;
    
    const cost = getUpgradeCost(upgrade);
    
    if (gameState.cookies >= cost) {
        gameState.cookies -= cost;
        upgrade.owned++;
        calculateCPS();
        updateDisplay();
        showToast(`تم شراء ${upgrade.name}! 🎉`);
    } else {
        showToast('ليس لديك كوكيز كافية! 😢');
    }
}

// Calculate cookies per second
function calculateCPS() {
    let totalCPS = 0;
    gameState.upgrades.forEach(upgrade => {
        totalCPS += upgrade.cps * upgrade.owned;
    });
    gameState.cookiesPerSecond = totalCPS;
}

// Update display
function updateDisplay() {
    cookieCountElement.textContent = formatNumber(gameState.cookies);
    cookiesPerSecondElement.textContent = formatNumber(gameState.cookiesPerSecond);
    renderShop();
}

// Render shop items
function renderShop() {
    shopItemsContainer.innerHTML = '';
    
    gameState.upgrades.forEach(upgrade => {
        const cost = getUpgradeCost(upgrade);
        const canAfford = gameState.cookies >= cost;
        
        const shopItem = document.createElement('button');
        shopItem.className = 'shop-item' + (canAfford ? '' : ' disabled');
        shopItem.onclick = () => buyUpgrade(upgrade.id);
        
        shopItem.innerHTML = `
            <div class="shop-item-icon">${upgrade.icon}</div>
            <div class="shop-item-info">
                <div class="shop-item-name">${upgrade.name}</div>
                <div class="shop-item-description">${upgrade.description}</div>
                <div class="shop-item-stats">
                    <span class="shop-item-cost">💰 ${formatNumber(cost)}</span>
                    <span class="shop-item-owned">المملوك: ${upgrade.owned}</span>
                </div>
            </div>
        `;
        
        shopItemsContainer.appendChild(shopItem);
    });
}

// Game loop - passive cookie generation
function gameLoop() {
    if (gameState.cookiesPerSecond > 0) {
        gameState.cookies += gameState.cookiesPerSecond / 10; // Update 10 times per second
        updateDisplay();
    }
}

// Save game
function saveGame() {
    localStorage.setItem('cookieClickerSave', JSON.stringify(gameState));
    showToast('تم حفظ اللعبة! 💾');
}

// Load game
function loadGame() {
    const savedGame = localStorage.getItem('cookieClickerSave');
    if (savedGame) {
        try {
            const loaded = JSON.parse(savedGame);
            gameState = loaded;
            calculateCPS();
            updateDisplay();
            showToast('تم تحميل اللعبة! 📂');
        } catch (e) {
            console.error('Error loading game:', e);
        }
    }
}

// Reset game
function resetGame() {
    if (confirm('هل أنت متأكد من إعادة تعيين اللعبة؟ سيتم فقدان كل التقدم!')) {
        gameState = {
            cookies: 0,
            cookiesPerSecond: 0,
            clickPower: 1,
            totalClicks: 0,
            upgrades: upgradeDefinitions.map(def => ({...def}))
        };
        localStorage.removeItem('cookieClickerSave');
        updateDisplay();
        showToast('تم إعادة تعيين اللعبة! 🔄');
    }
}

// Event listeners
resetButton.addEventListener('click', resetGame);
saveButton.addEventListener('click', saveGame);

// Auto-save every 30 seconds
setInterval(saveGame, 30000);

// Game loop - 10 times per second
setInterval(gameLoop, 100);

// Initialize game
loadGame();
updateDisplay();
