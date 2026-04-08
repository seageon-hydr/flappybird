/**
 * Score.js - Quản lý điểm số và hiển thị
 * Lưu trữ điểm hiện tại, điểm cao (high score) vào localStorage.
 */
'use strict';

class Score {
    /**
     * Khởi tạo Score
     * @param {Object} config - Cấu hình
     * @param {string} config.storageKey - Key lưu vào localStorage
     */
    constructor(config = {}) {
        this.currentScore = 0;
        this.highScore = 0;
        this.storageKey = config.storageKey || 'flappyBirdHighScore';

        // Font settings
        this.font = config.font || 'bold 24px Courier New';
        this.smallFont = config.smallFont || '16px Courier New';
        this.color = config.color || 'white';
        this.shadowColor = config.shadowColor || 'black';

        this.loadHighScore();
    }

    /**
     * Tải điểm cao từ localStorage
     */
    loadHighScore() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved !== null) {
                this.highScore = parseInt(saved, 10);
                if (isNaN(this.highScore)) {
                    this.highScore = 0;
                }
            }
        } catch (e) {
            console.warn('Không thể đọc localStorage:', e.message);
            this.highScore = 0;
        }
    }

    /**
     * Lưu điểm cao vào localStorage nếu current > high
     */
    saveHighScore() {
        if (this.currentScore > this.highScore) {
            this.highScore = this.currentScore;
            try {
                localStorage.setItem(this.storageKey, this.highScore.toString());
            } catch (e) {
                console.warn('Không thể ghi localStorage:', e.message);
            }
        }
    }

    /**
     * Tăng điểm
     * @returns {number} Điểm mới
     */
    increment() {
        this.currentScore++;
        this.saveHighScore();
        return this.currentScore;
    }

    /**
     * Reset điểm hiện tại (giữ nguyên high score)
     */
    reset() {
        this.currentScore = 0;
    }

    /**
     * Render điểm số lên canvas
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x - Vị trí x
     * @param {number} y - Vị trí y
     * @param {string} type - 'current' | 'high' | 'both'
     */
    render(ctx, x, y, type = 'current') {
        ctx.save();
        ctx.font = this.font;
        ctx.fillStyle = this.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Shadow để chữ dễ đọc
        ctx.shadowColor = this.shadowColor;
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        if (type === 'current' || type === 'both') {
            ctx.fillText(this.currentScore.toString(), x, y);
        }

        if (type === 'high') {
            ctx.font = this.smallFont;
            ctx.fillText('Best: ' + this.highScore.toString(), x, y);
        }

        if (type === 'both') {
            ctx.font = this.smallFont;
            ctx.fillText('Best: ' + this.highScore.toString(), x, y + 35);
        }

        ctx.restore();
    }

    /**
     * Render điểm lớn (cho màn hình Game Over)
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x - Vị trí x trung tâm
     * @param {number} y - Vị trí y trung tâm
     */
    renderLargeScore(ctx, x, y) {
        ctx.save();
        ctx.font = 'bold 48px Courier New';
        ctx.fillStyle = '#FFD700'; // Màu vàng cho điểm cao
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.shadowColor = this.shadowColor;
        ctx.shadowBlur = 6;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;

        ctx.fillText(this.currentScore.toString(), x, y);
        ctx.restore();
    }
}

if (typeof window !== 'undefined' && !window.Score) {
    window.Score = Score;
}
