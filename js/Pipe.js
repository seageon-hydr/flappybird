/**
 * Pipe.js - Lớp Pipe (Ống nước)
 * Đại diện cho một cặp ống (trên + dưới).
 */
'use strict';

class Pipe {
    /**
     * Khởi tạo một cặp ống
     * @param {number} x - Vị trí ngang
     * @param {number} gapY - Vị trí tâm khoảng trống
     * @param {number} width - Chiều rộng ống
     * @param {number} gapHeight - Chiều cao khoảng trống
     * @param {Object} sprites - Sprite images (top, bottom)
     * @param {Object} config - Cấu hình bổ sung
     */
    constructor(x, gapY, width, gapHeight, sprites = null, config = {}) {
        this.x = x;
        this.gapY = gapY;
        this.width = width;
        this.gapHeight = gapHeight;

        // Cờ đã cho điểm chưa
        this.passed = false;

        // Sprites
        this.sprites = sprites;
        this.useSprite = sprites !== null && sprites !== undefined;

        // Màu fallback
        this.topColor = config.topColor || '#73BF2E';
        this.bottomColor = config.bottomColor || '#73BF2E';
        this.borderColor = config.borderColor || '#558C22';

        // Kích thước đầu ống (nếu có)
        this.headHeight = config.headHeight || 24;
        this.headOverhang = config.headOverhang || 2; // Ông nhô ra ngoài
    }

    /**
     * Cập nhật vị trí ống
     * @param {number} speed - Tốc độ di chuyển sang trái
     */
    update(speed) {
        this.x -= speed;
    }

    /**
     * Kiểm tra ống đã ra khỏi màn hình chưa
     * @returns {boolean}
     */
    isOffscreen() {
        return this.x + this.width < 0;
    }

    /**
     * Kiểm tra chim đã vượt qua ống chưa (để cộng điểm)
     * @param {number} birdX - Vị trí x của chim
     * @returns {boolean}
     */
    checkPassed(birdX) {
        if (!this.passed && birdX > this.x + this.width) {
            this.passed = true;
            return true;
        }
        return false;
    }

    /**
     * Lấy hitbox của ống trên
     * @returns {Object} {x, y, w, h}
     */
    getTopPipeBounds() {
        return {
            x: this.x,
            y: 0,
            w: this.width,
            h: this.gapY - this.gapHeight / 2
        };
    }

    /**
     * Lấy hitbox của ống dưới
     * @returns {Object} {x, y, w, h}
     */
    getBottomPipeBounds() {
        const canvasHeight = 600; // Lấy từ Game, có thể truyền vào
        return {
            x: this.x,
            y: this.gapY + this.gapHeight / 2,
            w: this.width,
            h: canvasHeight - (this.gapY + this.gapHeight / 2)
        };
    }

    /**
     * Render cặp ống lên canvas
     * @param {CanvasRenderingContext2D} ctx - Context canvas
     * @param {number} canvasHeight - Chiều cao canvas
     */
    render(ctx, canvasHeight) {
        const topHeight = this.gapY - this.gapHeight / 2;
        const bottomY = this.gapY + this.gapHeight / 2;

        if (this.useSprite && this.sprites.top && this.sprites.bottom) {
            // Vẽ ống trên (lật ngược)
            ctx.save();
            ctx.scale(1, -1);
            ctx.drawImage(
                this.sprites.top,
                this.x,
                -topHeight - this.headHeight,
                this.width,
                topHeight
            );
            ctx.restore();

            // Vẽ ống dưới
            ctx.drawImage(
                this.sprites.bottom,
                this.x,
                bottomY,
                this.width,
                canvasHeight - bottomY
            );
        } else {
            // Vẽ ống trên - thân
            ctx.fillStyle = this.topColor;
            ctx.fillRect(this.x, 0, this.width, topHeight);
            ctx.strokeStyle = this.borderColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, 0, this.width, topHeight);

            // Ống trên - đầu
            ctx.fillStyle = this.topColor;
            ctx.fillRect(
                this.x - this.headOverhang,
                topHeight - this.headHeight,
                this.width + this.headOverhang * 2,
                this.headHeight
            );
            ctx.strokeRect(
                this.x - this.headOverhang,
                topHeight - this.headHeight,
                this.width + this.headOverhang * 2,
                this.headHeight
            );

            // Vẽ ống dưới - thân
            ctx.fillStyle = this.bottomColor;
            ctx.fillRect(this.x, bottomY, this.width, canvasHeight - bottomY);
            ctx.strokeRect(this.x, bottomY, this.width, canvasHeight - bottomY);

            // Ống dưới - đầu
            ctx.fillStyle = this.bottomColor;
            ctx.fillRect(
                this.x - this.headOverhang,
                bottomY,
                this.width + this.headOverhang * 2,
                this.headHeight
            );
            ctx.strokeRect(
                this.x - this.headOverhang,
                bottomY,
                this.width + this.headOverhang * 2,
                this.headHeight
            );
        }
    }
}

if (typeof window !== 'undefined' && !window.Pipe) {
    window.Pipe = Pipe;
}
