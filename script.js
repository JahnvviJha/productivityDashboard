// DOM Elements
const dynamicBg = document.getElementById('dynamic-bg');
const timeDisplay = document.getElementById('time-display');
const dateDisplay = document.getElementById('date-display');
const weatherWidget = document.getElementById('weather-widget');
const themeBtn = document.getElementById('theme-btn');
const cards = document.querySelectorAll('.card');
const backBtns = document.querySelectorAll('.back-btn');
const dashboardView = document.getElementById('dashboard-view');
const allViews = document.querySelectorAll('.feature-view');

// ==========================================
// 1. Theme Switch
// ==========================================
// load theme from local storage
let currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
}

themeBtn.addEventListener('click', () => {
    if (document.body.getAttribute('data-theme') === 'dark') {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        document.body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
});

// ==========================================
// 2. Navigation
// ==========================================
// jab dashboard card pe click ho
cards.forEach(card => {
    card.addEventListener('click', () => {
        const targetId = card.getAttribute('data-target');
        dashboardView.classList.remove('active-view');
        
        allViews.forEach(view => view.classList.remove('active-view'));
        document.getElementById(targetId).classList.add('active-view');
    });
});

// wapas back aane ke liye
backBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        allViews.forEach(view => view.classList.remove('active-view'));
        dashboardView.classList.add('active-view');
    });
});

// ==========================================
// 3. Date, Time & Dynamic Background
// ==========================================
function updateClock() {
    const now = new Date();
    
    // time format
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 baje ko 12 banana
    minutes = minutes < 10 ? '0' + minutes : minutes;
    seconds = seconds < 10 ? '0' + seconds : seconds;
    
    timeDisplay.innerText = `${hours}:${minutes}:${seconds} ${ampm}`;
    
    // date format
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.innerText = now.toLocaleDateString(undefined, options);

    // change background based on time of day
    let currentHour24 = now.getHours();
    dynamicBg.className = ''; // remove purani classes
    
    if (currentHour24 >= 5 && currentHour24 < 12) {
        dynamicBg.classList.add('morning');
    } else if (currentHour24 >= 12 && currentHour24 < 17) {
        dynamicBg.classList.add('afternoon');
    } else if (currentHour24 >= 17 && currentHour24 < 21) {
        dynamicBg.classList.add('evening');
    } else {
        dynamicBg.classList.add('night');
    }
}
setInterval(updateClock, 1000);
updateClock(); 

// ==========================================
// 4. Todo List
// ==========================================
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');

// refresh ke baad bhi data rehna chahiye
let todos = JSON.parse(localStorage.getItem('todos')) || [];

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
    taskList.innerHTML = '';
    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        if (todo.completed) li.classList.add('completed');
        if (todo.important) li.classList.add('important');
        
        li.innerHTML = `
            <span>${todo.text}</span>
            <div class="task-actions">
                <button class="btn-important" data-index="${index}" title="Important"><i class="fas fa-star"></i></button>
                <button class="btn-complete" data-index="${index}" title="Complete"><i class="fas fa-check"></i></button>
                <button class="btn-delete" data-index="${index}" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

// yaha task add hoga
addTaskBtn.addEventListener('click', () => {
    const text = taskInput.value.trim();
    if (text === '') return; // agar input empty hai to ignore karo
    
    todos.push({ text: text, completed: false, important: false });
    taskInput.value = '';
    saveTodos();
    renderTodos();
});

// enter key se bhi add ho jaye
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTaskBtn.click();
    }
});

// event delegation for task buttons
taskList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    
    const index = btn.getAttribute('data-index');
    
    if (btn.classList.contains('btn-complete')) {
        todos[index].completed = !todos[index].completed;
    } else if (btn.classList.contains('btn-important')) {
        todos[index].important = !todos[index].important;
    } else if (btn.classList.contains('btn-delete')) {
        todos.splice(index, 1);
    }
    
    saveTodos();
    renderTodos();
});

renderTodos();

// ==========================================
// 5. Daily Planner
// ==========================================
const plannerList = document.getElementById('plannerList');
const clearPlannerBtn = document.getElementById('clearPlannerBtn');

let plannerData = JSON.parse(localStorage.getItem('plannerData')) || {};

function renderPlanner() {
    plannerList.innerHTML = '';
    // subah 8 se raat 8 baje tak (13 slots)
    for (let i = 8; i <= 20; i++) {
        let hour = i % 12 || 12;
        let ampm = i < 12 ? 'AM' : 'PM';
        let timeStr = `${hour} ${ampm}`;
        
        const slot = document.createElement('div');
        slot.className = 'planner-slot';
        
        const textValue = plannerData[i] || '';
        
        slot.innerHTML = `
            <div class="planner-time">${timeStr}</div>
            <input type="text" class="planner-input" data-hour="${i}" placeholder="Add plan for this hour..." value="${textValue}">
        `;
        plannerList.appendChild(slot);
    }
}

// jab user type kare tabhi save ho jaye
plannerList.addEventListener('input', (e) => {
    if (e.target.classList.contains('planner-input')) {
        const hour = e.target.getAttribute('data-hour');
        plannerData[hour] = e.target.value;
        localStorage.setItem('plannerData', JSON.stringify(plannerData));
    }
});

clearPlannerBtn.addEventListener('click', () => {
    plannerData = {};
    localStorage.setItem('plannerData', JSON.stringify(plannerData));
    renderPlanner();
});

renderPlanner();

// ==========================================
// 6. Daily Goals
// ==========================================
const goalInput = document.getElementById('goalInput');
const addGoalBtn = document.getElementById('addGoalBtn');
const goalList = document.getElementById('goalList');
const goalProgress = document.getElementById('goalProgress');

let goals = JSON.parse(localStorage.getItem('goals')) || [];

function saveGoals() {
    localStorage.setItem('goals', JSON.stringify(goals));
}

function renderGoals() {
    goalList.innerHTML = '';
    let completedCount = 0;
    
    goals.forEach((goal, index) => {
        if (goal.completed) completedCount++;
        
        const li = document.createElement('li');
        if (goal.completed) li.classList.add('completed');
        
        li.innerHTML = `
            <span>${goal.text}</span>
            <div class="task-actions">
                <button class="btn-complete" data-index="${index}"><i class="fas fa-check"></i></button>
                <button class="btn-delete" data-index="${index}"><i class="fas fa-trash"></i></button>
            </div>
        `;
        goalList.appendChild(li);
    });
    
    goalProgress.innerText = `${completedCount} of ${goals.length} completed`;
}

addGoalBtn.addEventListener('click', () => {
    const text = goalInput.value.trim();
    if (text === '') return;
    
    goals.push({ text: text, completed: false });
    goalInput.value = '';
    saveGoals();
    renderGoals();
});

goalInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addGoalBtn.click();
    }
});

goalList.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    
    const index = btn.getAttribute('data-index');
    
    if (btn.classList.contains('btn-complete')) {
        goals[index].completed = !goals[index].completed;
    } else if (btn.classList.contains('btn-delete')) {
        goals.splice(index, 1);
    }
    
    saveGoals();
    renderGoals();
});

renderGoals();

// ==========================================
// 7. Pomodoro Timer
// ==========================================
const timerDisplay = document.getElementById('timerDisplay');
const startTimerBtn = document.getElementById('startTimerBtn');
const pauseTimerBtn = document.getElementById('pauseTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const sessionType = document.getElementById('sessionType');

let timerInterval;
let timeLeft = 25 * 60; // 25 minutes default
let isTimerRunning = false;

function updateTimerDisplay() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    seconds = seconds < 10 ? '0' + seconds : seconds;
    timerDisplay.innerText = `${minutes}:${seconds}`;
}

startTimerBtn.addEventListener('click', () => {
    // timer already chal raha ho to dubara mat start karo
    if (isTimerRunning) return;
    
    isTimerRunning = true;
    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            isTimerRunning = false;
            alert("Time's up! Good job.");
        }
    }, 1000);
});

pauseTimerBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    isTimerRunning = false;
});

resetTimerBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timeLeft = 25 * 60;
    updateTimerDisplay();
});

updateTimerDisplay();

// ==========================================
// 8. Motivation Quote
// ==========================================
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');

async function fetchQuote() {
    // quote load kar rahe hain
    quoteText.innerText = "Loading quote...";
    quoteAuthor.innerText = "";
    
    try {
        const response = await fetch('https://api.quotable.io/random');
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        quoteText.innerText = `"${data.content}"`;
        quoteAuthor.innerText = `- ${data.author}`;
    } catch (error) {
        // agar api fail ho jaye
        quoteText.innerText = "Keep going, you are doing great!";
        quoteAuthor.innerText = "- You";
        console.error("Quote API failed", error);
    }
}

newQuoteBtn.addEventListener('click', fetchQuote);
fetchQuote();

// ==========================================
// 9. Weather Widget
// ==========================================
async function fetchWeather() {
    try {
        // get location first
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // free open-meteo api, no key needed
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
            const data = await res.json();
            
            const temp = data.current_weather.temperature;
            const wind = data.current_weather.windspeed;
            
            weatherWidget.innerHTML = `
                <div><i class="fas fa-thermometer-half"></i> ${temp}°C</div>
                <div style="font-size: 0.8em; margin-top: 5px;"><i class="fas fa-wind"></i> ${wind} km/h</div>
            `;
        }, () => {
            // user location deny kar de
            weatherWidget.innerHTML = 'Weather: Location Denied';
        });
    } catch (err) {
        // weather api fail ho jaye to fallback dikhao
        weatherWidget.innerHTML = 'Weather unavailable';
        console.error("Weather fetch error", err);
    }
}
fetchWeather();
