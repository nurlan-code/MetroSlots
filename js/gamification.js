// Gamification System for MetroSlots
// Handles XP, Leveling, and Virtual Balance using localStorage

const Gamification = {
    // defaults
    defaults: {
        xp: 0,
        level: 1,
        balance: 1000,
        nextLevelXp: 100
    },

    // Load stats from local storage
    getStats: function () {
        const stats = localStorage.getItem('metroSlotsStats');
        return stats ? JSON.parse(stats) : this.defaults;
    },

    // Save stats to local storage
    saveStats: function (stats) {
        localStorage.setItem('metroSlotsStats', JSON.stringify(stats));
        this.updateUI();
    },

    // Add XP and check for level up
    addXP: function (amount) {
        let stats = this.getStats();
        stats.xp += amount;

        // Simple Leveling Curve: Level * 100 XP required per level
        let required = stats.level * 100;

        if (stats.xp >= required) {
            stats.level++;
            stats.xp = stats.xp - required; // Carry over excess XP
            stats.balance += 500; // Level up bonus!
            this.showToast(`Level Up! You are now Level ${stats.level}. +500 Credits!`);
            // Trigger confetti if available
            if (typeof spawnConfetti === 'function') spawnConfetti();
        }

        this.saveStats(stats);
        return stats;
    },

    // Update Balance (add or subtract)
    updateBalance: function (amount) {
        let stats = this.getStats();
        if (stats.balance + amount < 0) return false; // Insufficient funds

        stats.balance += amount;
        this.saveStats(stats);
        return stats.balance;
    },

    // Check and award Daily Bonus
    checkDailyBonus: function () {
        const stats = this.getStats();
        const now = new Date().toDateString();

        if (stats.lastLogin !== now) {
            stats.lastLogin = now;
            stats.balance += 100; // Daily Bonus amount
            this.saveStats(stats);
            this.showToast("Daily Bonus! +100 Credits 🎁");
            setTimeout(() => {
                if (typeof spawnConfetti === 'function') spawnConfetti();
            }, 500);
        }
    },

    // Inject HUD into Navbar
    initHUD: function () {
        // Find the navbar list
        const navList = document.querySelector('.nav-links');
        if (!navList) return;

        // Check if HUD already exists
        if (document.getElementById('gamification-hud')) return;

        // Create HUD Item
        const hudLi = document.createElement('li');
        hudLi.id = 'gamification-hud';
        hudLi.className = 'nav-item';
        hudLi.style.cssText = 'margin-left: auto; display: flex; gap: 15px; align-items: center; background: rgba(0,0,0,0.3); padding: 5px 15px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.1);';

        hudLi.innerHTML = `
            <div style="display: flex; flex-direction: column; line-height: 1.1;">
                <span style="font-size: 0.7rem; color: #aaa; text-transform: uppercase;">Level</span>
                <span class="user-level" style="font-size: 1rem; color: var(--accent-yellow); font-weight: bold;">${this.getStats().level}</span>
            </div>
            <div style="width: 1px; height: 20px; background: rgba(255,255,255,0.2);"></div>
            <div style="display: flex; flex-direction: column; line-height: 1.1;">
                <span style="font-size: 0.7rem; color: #aaa; text-transform: uppercase;">Credits</span>
                <span class="user-balance" style="font-size: 1rem; color: var(--accent-green); font-weight: bold;">${this.getStats().balance}</span>
            </div>
        `;

        // Append to navbar
        navList.appendChild(hudLi);
    },

    // UI Toast Notification
    showToast: function (message) {
        const toast = document.createElement('div');
        toast.className = 'metro-toast';
        toast.innerText = message;
        document.body.appendChild(toast);

        // Styles for toast if not in CSS
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: 'var(--accent-yellow, #ffd700)',
            color: 'black',
            padding: '1rem 2rem',
            borderRadius: '50px',
            fontWeight: 'bold',
            boxShadow: '0 5px 15px rgba(0,0,0,0.5)',
            zIndex: '9999',
            animation: 'slideIn 0.5s ease-out'
        });

        // Add keyframes if not present
        if (!document.getElementById('toast-keyframes')) {
            const style = document.createElement('style');
            style.id = 'toast-keyframes';
            style.innerHTML = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeOut {
                    to { opacity: 0; transform: translateY(10px); }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.5s forwards';
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    },

    // Update global UI elements (if they exist)
    updateUI: function () {
        const stats = this.getStats();

        // Update Balance Displays
        document.querySelectorAll('.user-balance').forEach(el => {
            el.innerText = stats.balance;
        });

        // Update Level Displays
        document.querySelectorAll('.user-level').forEach(el => {
            el.innerText = stats.level;
        });
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    Gamification.checkDailyBonus();
    Gamification.initHUD();
    Gamification.updateUI();
});
