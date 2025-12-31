const display = document.getElementById("display");
const lapsList = document.getElementById("laps");


const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");


let running = false;
let startTime = 0;
let storedTime = 0;
let animationFrame;
let laps = [];


function formatTime(ms) {
    const total = Math.floor(ms);
    const h = String(Math.floor(total / 3600000)).padStart(2, "0");
    const m = String(Math.floor((total % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((total % 60000) / 1000)).padStart(2, "0");
    const ms3 = String(total % 1000).padStart(3, "0");

    return `${h}:${m}:${s}.${ms3}`;
}


function startTimer() {
    if (running) return;

    running = true;
    startTime = performance.now();

    const update = () => {
        const now = performance.now();
        const elapsed = storedTime + (now - startTime);
        display.textContent = formatTime(elapsed);
        animationFrame = requestAnimationFrame(update);
    };

    animationFrame = requestAnimationFrame(update);
    updateButtons();
}


function pauseTimer() {
    if (!running) return;

    running = false;
    cancelAnimationFrame(animationFrame);
    storedTime += performance.now() - startTime;
    updateButtons();
}


function resetTimer() {
    running = false;
    cancelAnimationFrame(animationFrame);

    startTime = 0;
    storedTime = 0;
    laps = [];

    display.textContent = "00:00:00.000";
    renderLaps();
    updateButtons();
}


function addLap() {
    if (!running) return;

    const elapsed = storedTime + (performance.now() - startTime);

    const prevLap = laps.length ? laps[laps.length - 1].total : 0;
    const lapObj = {
        index: laps.length + 1,
        total: elapsed,
        split: elapsed - prevLap
    };

    laps.push(lapObj);
    renderLaps();
}


function renderLaps() {
    lapsList.innerHTML = "";
    laps
        .slice()
        .reverse()
        .forEach(lap => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span>Lap ${lap.index}</span>
                <span>${formatTime(lap.split)} 
                <small>(${formatTime(lap.total)})</small></span>`;
            lapsList.appendChild(li);
        });
}


function updateButtons() {
    startBtn.disabled = running;
    pauseBtn.disabled = !running;
    lapBtn.disabled = !running;
    resetBtn.disabled = !storedTime && !running && laps.length === 0;
}

window.addEventListener("keydown", e => {
    if (e.code === "Space") {
        e.preventDefault();
        running ? pauseTimer() : startTimer();
    }
    if (e.key.toLowerCase() === "l" && running) addLap();
    if (e.key.toLowerCase() === "r") resetTimer();
});


startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
lapBtn.addEventListener("click", addLap);
resetBtn.addEventListener("click", resetTimer);

/* Initialize UI */
updateButtons();
