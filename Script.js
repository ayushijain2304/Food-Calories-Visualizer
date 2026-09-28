// State Variables
let totalCalories = 0;
let dailyGoal = localStorage.getItem('dailyGoal') ? parseInt(localStorage.getItem('dailyGoal')) : 2000;
let foodItems = [];
let notificationShown = false;
let goalAchievedShown = false;

// Food Database with Calories (per piece/serving)
const foodDatabase = {
    "Apple": 95, "Banana": 105, "Mango": 99, "Orange": 62, "Grapes": 69,
    "Chapati": 70, "Roti": 70, "Paratha": 150, "Naan": 262, "Puri": 80,
    "Rice": 130, "Biryani": 350, "Pulao": 180, "Kushka": 160,
    "Dal": 110, "Rajma": 150, "Chole": 180, "Moong Dal": 100,
    "Pizza": 285, "Burger": 540, "Noodles": 320, "Pasta": 180,
    "Samosa": 150, "Pakora": 120, "Poha": 160, "Idli": 60, "Dosa": 150,
    "Egg": 70, "Boiled Egg": 78, "Omelette": 100,
    "Chicken": 165, "Mutton": 180, "Fish": 130, "Paneer": 120,
    "Milk": 103, "Lassi": 120, "Buttermilk": 40, "Coffee": 5, "Tea": 45,
    "Bread": 80, "Toast": 120, "Sandwich": 150,
    "Salad": 150, "Soup": 80, "Juice": 110,
    "Chips": 150, "Namkeen": 120, "Biscuit": 50, "Cookie": 70,
    "Cake": 250, "Pastry": 200, "Chocolate": 180, "Ice Cream": 140,
    "Poha": 160, "Upma": 180, "Dalia": 150
};

// DOM Elements
const foodNameInput = document.getElementById('foodName');
const foodCaloriesInput = document.getElementById('foodCalories');
const foodQuantityInput = document.getElementById('foodQuantity');
const addBtn = document.getElementById('addBtn');
const foodList = document.getElementById('foodList');
const goalInput = document.getElementById('goalInput');
const setGoalBtn = document.getElementById('setGoalBtn');
const resetBtn = document.getElementById('resetBtn');
const goalCard = document.querySelector('.goal-card');
const foodSearchInput = document.getElementById('foodSearch');
const searchResults = document.getElementById('searchResults');

// Display Elements
const totalCaloriesEl = document.getElementById('totalCalories');
const totalItemsEl = document.getElementById('totalItems');
const displayCaloriesEl = document.getElementById('displayCalories');
const ringProgress = document.getElementById('ringProgress');
const goalProgress = document.getElementById('goalProgress');
const goalText = document.getElementById('goalText');
const remainingCaloriesEl = document.getElementById('remainingCalories');
const consumedPercentEl = document.getElementById('consumedPercent');

const lowBar = document.querySelector('[data-level="low"]');
const mediumBar = document.querySelector('[data-level="medium"]');
const highBar = document.querySelector('[data-level="high"]');
const quickBtns = document.querySelectorAll('.quick-btn');
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    goalInput.value = dailyGoal;
    loadData();
    updateDisplay();
    renderFoodList();
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
});

// Load Data from localStorage
function loadData() {
    const savedData = localStorage.getItem('todayData');
    if (savedData) {
        const data = JSON.parse(savedData);
        totalCalories = data.calories || 0;
        foodItems = data.foodItems || [];
    }
}

// Save Data to localStorage
function saveData() {
    localStorage.setItem('todayData', JSON.stringify({
        calories: totalCalories,
        foodItems: foodItems
    }));
}

// Add Button Click Event
addBtn.addEventListener('click', function() {
    addFood();
});

// Enter key events
foodCaloriesInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addFood();
    }
});

foodNameInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        foodCaloriesInput.focus();
    }
});

// Set Goal Button
setGoalBtn.addEventListener('click', function() {
    setDailyGoal();
});

goalInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        setDailyGoal();
    }
});

// Reset Button
resetBtn.addEventListener('click', function() {
    if (confirm('Reset all data for today?')) {
        totalCalories = 0;
        foodItems = [];
        notificationShown = false;
        goalAchievedShown = false;
        localStorage.removeItem('todayData');
        renderFoodList();
        updateDisplay();
    }
});

// Quick Add Buttons
quickBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
        const food = btn.getAttribute('data-food');
        const calories = parseInt(btn.getAttribute('data-calories'));
        addFoodItem(food, calories, 1);
    });
});

// Food Search Functionality
foodSearchInput.addEventListener('input', function() {
    const searchTerm = foodSearchInput.value.toLowerCase().trim();
    
    if (searchTerm.length === 0) {
        searchResults.innerHTML = '<p class="search-hint">Type a food name to see calories</p>';
        return;
    }
    
    const matches = [];
    for (let food in foodDatabase) {
        if (food.toLowerCase().includes(searchTerm)) {
            matches.push({ name: food, calories: foodDatabase[food] });
        }
    }
    
    if (matches.length === 0) {
        searchResults.innerHTML = '<p class="search-hint">No food found. Try different name.</p>';
        return;
    }
    
    // Show max 8 results
    const resultsToShow = matches.slice(0, 8);
    searchResults.innerHTML = resultsToShow.map(function(match) {
        return '<div class="search-result-item" data-food="' + match.name + '" data-calories="' + match.calories + '">' +
            '<span>' + match.name + '</span>' +
            '<span>' + match.calories + ' kcal</span>' +
        '</div>';
    }).join('');
    
    // Add click events to result items
    document.querySelectorAll('.search-result-item').forEach(function(item) {
        item.addEventListener('click', function() {
            const food = this.getAttribute('data-food');
            const calories = parseInt(this.getAttribute('data-calories'));
            
            // Fill the input fields
            foodNameInput.value = food;
            foodCaloriesInput.value = calories;
            foodQuantityInput.value = 1;
            
            // Clear search
            foodSearchInput.value = '';
            searchResults.innerHTML = '<p class="search-hint">Type a food name to see calories</p>';
            
            // Focus on add button
            foodNameInput.focus();
        });
    });
});

// Set Daily Goal
function setDailyGoal() {
    const newGoal = parseInt(goalInput.value);
    if (!newGoal || newGoal < 500 || newGoal > 5000) {
        alert('Please enter a goal between 500 and 5000 kcal!');
        return;
    }
    dailyGoal = newGoal;
    localStorage.setItem('dailyGoal', dailyGoal);
    notificationShown = false;
    goalAchievedShown = false;
    updateDisplay();
}

// Add Food Function
function addFood() {
    const name = foodNameInput.value.trim();
    const calories = parseInt(foodCaloriesInput.value);
    const quantity = parseInt(foodQuantityInput.value) || 1;
    
    if (!name) {
        alert('Please enter food name!');
        foodNameInput.focus();
        return;
    }
    
    if (!calories || calories < 0) {
        alert('Please enter valid calories (per piece)!');
        foodCaloriesInput.focus();
        return;
    }
    
    if (quantity < 1) {
        alert('Quantity must be at least 1!');
        return;
    }
    
    addFoodItem(name, calories, quantity);
    
    foodNameInput.value = '';
    foodCaloriesInput.value = '';
    foodQuantityInput.value = '1';
    foodNameInput.focus();
}

// Add Food Item
function addFoodItem(name, calories, quantity) {
    const totalItemCalories = calories * quantity;
    const caloriesBefore = totalCalories;  // <-- ADD THIS LINE
    
    foodItems.push({
        id: Date.now(),
        name: name,
        calories: calories,
        quantity: quantity,
        totalCalories: totalItemCalories,
        emoji: getFoodEmoji(name)
    });
    
    totalCalories += totalItemCalories;
    saveData();
    renderFoodList();
    updateDisplay();
    
    // Check if goal exceeded
    if (totalCalories > dailyGoal && !notificationShown) {
        showExceedWarning(totalCalories - dailyGoal);
    }
    
    // Check if goal FIRST reached (exact goal, not exceeded)
    if (totalCalories == dailyGoal && caloriesBefore < dailyGoal && !goalAchievedShown) {
        goalAchievedShown = true;
        showGoalAchievedCelebration();
    }
}

// Get Food Emoji
function getFoodEmoji(name) {
    const nameLower = name.toLowerCase();
    
    const emojiMap = {
        'apple': '🍎', 'banana': '🍌', 'mango': '🥭', 'orange': '🍊', 'grapes': '🍇',
        'chapati': '🫓', 'roti': '🫓', 'paratha': '🫓', 'naan': '🥖', 'puri': '🥟',
        'rice': '🍚', 'biryani': '🍛', 'pulao': '🍚', 'kushka': '🍚',
        'dal': '🥘', 'rajma': '🥘', 'chole': '🥘', 'moong dal': '🥘',
        'pizza': '🍕', 'burger': '🍔', 'noodles': '🍜', 'pasta': '🍝',
        'samosa': '🥟', 'pakora': '🥟', 'poha': '🥣', 'idli': '🥟', 'dosa': '🫓',
        'egg': '🥚', 'boiled egg': '🥚', 'omelette': '🥚',
        'chicken': '🍗', 'mutton': '🥩', 'fish': '🐟', 'paneer': '🧀',
        'milk': '🥛', 'lassi': '🥛', 'buttermilk': '🥛', 'coffee': '☕', 'tea': '☕',
        'bread': '🍞', 'toast': '🍞', 'sandwich': '🥪',
        'salad': '🥗', 'soup': '🥣', 'juice': '🧃',
        'chips': '🥔', 'namkeen': '🥜', 'biscuit': '🍪', 'cookie': '🍪',
        'cake': '🍰', 'pastry': '🍰', 'chocolate': '🍫', 'ice cream': '🍦',
        'upma': '🥣', 'dalia': '🥣'
    };
    
    for (let key in emojiMap) {
        if (nameLower.includes(key)) {
            return emojiMap[key];
        }
    }
    
    return '🍽️';
}

// Show Warning - When calories exceed
function showExceedWarning(extraCalories) {
    notificationShown = true;
    
    const notification = document.createElement('div');
    notification.className = 'warning-notification';
    notification.innerHTML = '' +
        '<span class="warning-icon">⚠️</span>' +
        '<div class="warning-text">' +
            '<strong>Limit Exceeded!</strong>' +
            '<p>You have consumed <strong>' + extraCalories + ' extra calories</strong> beyond your goal!</p>' +
        '</div>';
    
    document.body.appendChild(notification);
    
    setTimeout(function() {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() {
            notification.remove();
        }, 300);
    }, 6000);
    
    goalCard.classList.add('exceeded');
}

// Show Goal Achieved - Celebration
function showGoalAchievedCelebration() {
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = '' +
        '<span class="success-icon">🎉</span>' +
        '<div class="success-text">' +
            '<strong>Goal Achieved!</strong>' +
            '<p>Congratulations! You reached your daily calorie target!</p>' +
        '</div>';
    
    document.body.appendChild(notification);
    
    setTimeout(function() {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() {
            notification.remove();
        }, 5000);
    }, 5000);
    
    // Start confetti
    startConfetti();
}

// Confetti Effect
let confettiActive = false;
let confettiParticles = [];

function startConfetti() {
    confettiActive = true;
    confettiParticles = [];
    
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#ff8e8e', '#44a8a3'];
    
    for (let i = 0; i < 150; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * confettiCanvas.height - confettiCanvas.height,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 10 + 5,
            speed: Math.random() * 3 + 2,
            angle: Math.random() * 6.28
        });
    }
    
    animateConfetti();
}

function animateConfetti() {
    if (!confettiActive) return;
    
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    let activeParticles = 0;
    confettiParticles.forEach(function(p) {
        if (p.y < confettiCanvas.height) {
            activeParticles++;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
            ctx.restore();
            
            p.y += p.speed;
            p.angle += 0.1;
            p.x += Math.sin(p.angle) * 0.5;
        }
    });
    
    if (activeParticles > 0) {
        requestAnimationFrame(animateConfetti);
    } else {
        confettiActive = false;
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
}

// Render Food List with Quantity
function renderFoodList() {
    if (foodItems.length === 0) {
        foodList.innerHTML = '' +
            '<div class="empty-state">' +
                '<span class="empty-icon">🍽️</span>' +
                '<p>No food added yet</p>' +
            '</div>';
        return;
    }
    
    foodList.innerHTML = foodItems.map(function(item) {
        return '<div class="food-item">' +
            '<div class="food-info">' +
                '<span class="food-emoji-large">' + item.emoji + '</span>' +
                '<div class="food-details">' +
                    '<h4>' + item.name + '</h4>' +
                    '<span>' + item.calories + ' kcal × ' + item.quantity + ' = <strong>' + item.totalCalories + ' kcal</strong></span>' +
                '</div>' +
            '</div>' +
            '<div class="food-actions">' +
                '<span class="food-cals-display">' + item.totalCalories + '</span>' +
                '<button class="btn-delete" onclick="deleteFood(' + item.id + ')">✕</button>' +
            '</div>' +
        '</div>';
    }).join('');
}

// Delete Food
function deleteFood(id) {
    const item = foodItems.find(function(f) {
        return f.id === id;
    });
    
    if (item) {
        totalCalories -= item.totalCalories;
        foodItems = foodItems.filter(function(f) {
            return f.id !== id;
        });
        
        // Reset notifications if under goal
        if (totalCalories <= dailyGoal) {
            notificationShown = false;
            goalAchievedShown = totalCalories == dailyGoal;
        }
        
        saveData();
        renderFoodList();
        updateDisplay();
    }
}

// Update Display
function updateDisplay() {
    totalCaloriesEl.textContent = totalCalories;
    totalItemsEl.textContent = foodItems.length;
    displayCaloriesEl.textContent = totalCalories;
    
    // Ring Progress
    const ringPercent = Math.min((totalCalories / 500) * 100, 100);
    const circumference = 283;
    const offset = circumference - (ringPercent / 100) * circumference;
    ringProgress.style.strokeDashoffset = offset;
    
    // Energy Bars
    lowBar.style.width = totalCalories >= 200 ? '100%' : (totalCalories / 200 * 100) + '%';
    mediumBar.style.width = totalCalories >= 500 ? '100%' : (totalCalories / 500 * 100) + '%';
    highBar.style.width = totalCalories >= 800 ? '100%' : (totalCalories / 800 * 100) + '%';
    


    // Goal Progress
    const goalPercent = Math.min((totalCalories / dailyGoal) * 100, 100);
    goalProgress.style.width = goalPercent + '%';
    
    if (totalCalories > dailyGoal) {
        goalProgress.style.background = 'linear-gradient(90deg, #ff6b6b, #ff8e8e)';
        goalText.textContent = totalCalories + ' / ' + dailyGoal + ' kcal';
        remainingCaloriesEl.textContent = totalCalories - dailyGoal;
        remainingCaloriesEl.style.color = '#ff6b6b';
        consumedPercentEl.textContent = Math.round(goalPercent);
        goalCard.classList.add('exceeded');
    } else {
        goalProgress.style.background = 'linear-gradient(90deg, var(--secondary), var(--accent))';
        goalText.textContent = totalCalories + ' / ' + dailyGoal + ' kcal';
        remainingCaloriesEl.textContent = dailyGoal - totalCalories;
        remainingCaloriesEl.style.color = 'var(--accent)';
        consumedPercentEl.textContent = Math.round(goalPercent);
        goalCard.classList.remove('exceeded');
    }
}

// Make deleteFood available globally
window.deleteFood = deleteFood;