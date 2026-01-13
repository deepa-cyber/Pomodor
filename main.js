
const CONFIG = {
    workTime: 25 * 60, // 25 minutes in seconds
    breakTime: 5 * 60, // 5 minutes in seconds
};

class PomodoroTimer {
    constructor() {
        this.timeLeft = CONFIG.workTime;
        this.isWorkMode = true;
        this.isRunning = false;
        this.interval = null;
        
        // DOM Elements
        this.timeDisplay = document.getElementById('time-display');
        this.modeText = document.getElementById('mode-text');
        this.startBtn = document.getElementById('start-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.progressRing = document.getElementById('progress-ring');
        this.alarmSound = document.getElementById('alarm-sound');
        
        // SVG Circle properties
        this.radius = this.progressRing.r.baseVal.value;
        this.circumference = this.radius * 2 * Math.PI;
        
        this.progressRing.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.progressRing.style.strokeDashoffset = 0;

        this.init();
    }

    init() {
        this.startBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        
        // Request notification permission immediately
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }

    startTimer() {
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        this.isRunning = true;
        this.startBtn.textContent = 'Pause';
        this.startBtn.classList.remove('primary'); // Optional style tweak
        this.startBtn.style.opacity = '0.9';

        this.interval = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft--;
                this.updateDisplay();
                this.setProgress(this.timeLeft / (this.isWorkMode ? CONFIG.workTime : CONFIG.breakTime));
            } else {
                this.completeSession();
            }
        }, 1000);
    }

    pauseTimer() {
        this.isRunning = false;
        this.startBtn.textContent = 'Resume';
        clearInterval(this.interval);
    }

    resetTimer() {
        this.pauseTimer();
        this.isWorkMode = true;
        this.timeLeft = CONFIG.workTime;
        this.updateModeUI();
        this.updateDisplay();
        this.setProgress(1);
        this.startBtn.textContent = 'Start Focus';
    }

    completeSession() {
        this.pauseTimer();
        this.alarmSound.play().catch(e => console.log('Audio play failed:', e));
        
        this.sendNotification();
        
        // Switch mode
        this.isWorkMode = !this.isWorkMode;
        this.timeLeft = this.isWorkMode ? CONFIG.workTime : CONFIG.breakTime;
        
        this.updateModeUI();
        this.updateDisplay();
        this.setProgress(1);

        // Auto-start next session after 5 minutes break (wait, spec says "after 5 min again start the timer")
        // Means if we just finished break, we start work automatically?
        // Spec: "after 5 min again start the timer for 25minutes"
        // Yes, cycle implies auto-start.
        
        // Start immediately
        this.startTimer();
    }

    sendNotification() {
        const title = this.isWorkMode ? "Break's over!" : "Time for a break!";
        const body = this.isWorkMode ? "Time to focus for 25 minutes." : "Good job! Take 5 minutes to rest.";
        
        if (Notification.permission === 'granted') {
            new Notification(title, { body });
        }
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.title = `${this.timeDisplay.textContent} - Pomodoro`;
    }

    setProgress(percent) {
        const offset = this.circumference - (percent * this.circumference);
        this.progressRing.style.strokeDashoffset = offset;
    }

    updateModeUI() {
        if (this.isWorkMode) {
            this.modeText.textContent = 'Work Time';
            document.body.classList.remove('break-mode');
            this.startBtn.textContent = 'Start Focus';
        } else {
            this.modeText.textContent = 'Break Time';
            document.body.classList.add('break-mode');
            this.startBtn.textContent = 'Start Break'; // Though it auto-starts, if reset this is useful
        }
    }
}

// Initialize
const app = new PomodoroTimer();
