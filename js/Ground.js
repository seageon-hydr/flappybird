/**
 * Ground.js - Lớp Ground (Mặt đất cuộn)
 * Vẽ mặt đất cuộn liên tục từ phải sang trái.
 */
'use strict';

class Ground {
    /**
     * Khởi tạo Ground
     * @param {Object} config - Cấu hình
     * @param {number} config.canvasWidth - Chiều rộng canvas
     * @param {number} config.groundHeight - Chiều cao mặt đất
     * @param {number} config.speed - Tốc độ cuộn
     * @param {Object} sprite - Ảnh mặt đất (nếu có)
     */
    constructor(config, sprite = null) {
        this.canvasWidth = config.canvasWidth;
        this.y = config.canvasHeight - config.groundHeight;
        this.width = this.canvasWidth;
        this.height = config.groundHeight;
        this.speed = config.speed || 2;

        this.sprite = sprite;
        this.useSprite = sprite !== null && sprite !== undefined;

        // Hai vị trí để tạo hiệu ứng cuộn vô hạn
        this.x1 = 0;
        this.x2 = this.width;

        // Màu fallback
        this.color = config.color || '#DED895';
        this.borderColor = config.borderColor || '#8B7355';
    }

    /**
     * Cập nhật vị trí cuộn
     */
    update() {
        this.x1 -= this.speed;
        this.x2 -= this.speed;

        // Reset vị trí khi ảnh đầu tiên ra khỏi màn hình
        if (this.x1 + this.width <= 0) {
            this.x1 = this.x2 + this.width;
        }
        if (this.x2 + this.width <= 0) {
            this.x2 = this.x1 + this.width;
        }
    }

    /**
     * Render mặt đất
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        if (this.useSprite) {
            this.renderSprite(ctx);
        } else {
            this.renderRect(ctx);
        }
    }

    /**
     * Vẽ bằng hình chữ nhật màu
     * @param {CanvasRenderingContext2D} ctx
     */
    renderRect(ctx) {
        // Vẽ mặt đất (hai ảnh nối tiếp)
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x1, this.y, this.width, this.height);
        ctx.fillRect(this.x2, this.y, this.width, this.height);

        // Viền
        ctx.strokeStyle = this.borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x1, this.y, this.width, this.height);
        ctx.strokeRect(this.x2, this.y, this.width, this.height);

        // Vẽ các đường cắt nhỏ để tạo hiệu ứng cỏ/đá
        this.drawDetails(ctx);
    }

    /**
     * Vẽ chi tiết mặt đất (cỏ, đá)
     * @param {CanvasRenderingContext2D} ctx
     */
    drawDetails(ctx) {
        ctx.fillStyle = '#C4B454'; // Màu cỏ nhạt hơn

        // Các đường cỏ ngắn
        for (let x = this.x1; x < this.x1 + this.width; x += 15) {
            ctx.fillRect(x, this.y, 3, 6);
        }
        for (let x = this.x2; x < this.x2 + this.width; x += 15) {
            ctx.fillRect(x, this.y, 3, 6);
        }
    }

    /**
     * Vẽ bằng sprite
     * @param {CanvasRenderingContext2D} ctx
     */
    renderSprite(ctx) {
        ctx.drawImage(this.sprite, this.x1, this.y, this.width, this.height);
        ctx.drawImage(this.sprite, this.x2, this.y, this.width, this.height);
    }

    /**
     * Lấy hitbox của mặt đất để kiểm tra va chạm
     * @returns {Object} {x, y, w, h}
     */
    getBounds() {
        return {
            x: 0,
            y: this.y,
            w: this.canvasWidth,
            h: this.height
        };
    }

    /**
     * Reset vị trí về ban đầu
     */
    reset() {
        this.x1 = 0;
        this.x2 = this.width;
    }
}

if (typeof window !== 'undefined' && !window.Ground) {
    window.Ground = Ground;
}
