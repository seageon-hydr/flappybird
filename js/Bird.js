/**
 * Bird.js - Lớp Bird (Chim)
 * Quản lý vị trí, vận tốc, animation và render chim.
 */
'use strict';

class Bird {
    /**
     * Khởi tạo Bird
     * @param {number} x - Vị trí ngang cố định
     * @param {number} y - Vị trí dọc ban đầu
     * @param {Object} sprites - Object chứa các sprite frame của chim
     * @param {Object} config - Cấu hình vật lý (gravity, lift, animation speed...)
     */
    constructor(x, y, sprites = null, config = {}) {
        // Vị trí ban đầu
        this.x = x;
        this.y = y;

        // Kích thước hitbox (có thể điều chỉnh nhỏ hơn sprite để dễ chơi)
        this.width = config.width || 34;
        this.height = config.height || 24;

        // Vật lý
        this.velocity = 0;
        this.gravity = config.gravity || 0.5;
        this.lift = config.lift || -8;

        // Xoay
        this.rotation = 0;
        this.maxRotation = 25 * (Math.PI / 180); // 25 độ
        this.minRotation = -90 * (Math.PI / 180); // -90 độ

        // Animation
        this.frameIndex = 0;
        this.frameCount = 3; // 3 frame animation: cánh lên, giữa, xuống
        this.frameSpeed = 0.15; // Tốc độ chuyển frame
        this.frameTimer = 0;

        // Sprites (nếu có ảnh)
        this.sprites = sprites;
        this.useSprite = sprites !== null && sprites !== undefined;

        // Màu fallback nếu không có sprite
        this.color = '#FFD700'; // Vàng
    }

    /**
     * Cập nhật trạng thái chim mỗi frame
     * @param {number} deltaTime - Thời gian từ frame trước (seconds)
     * @param {number} groundY - Vị trí y của mặt đất (để giới hạn)
     * @param {number} ceilingY - Vị trí y của trần (mặc định 0)
     */
    update(deltaTime, groundY, ceilingY = 0) {
        // Áp dụng gravity
        this.velocity += this.gravity;
        this.y += this.velocity;

        // Cập nhật rotation dựa trên vận tốc
        if (this.velocity < 0) {
            // Đang bay lên -> nghiêng lên
            this.rotation = Math.min(this.rotation + 0.1, this.maxRotation);
        } else {
            // Đang rơi -> nghiêng xuống dần
            this.rotation = Math.max(this.rotation - 0.05, this.minRotation);
        }

        // Cập nhật animation frame
        this.frameTimer += this.frameSpeed;
        if (this.frameTimer >= 1) {
            this.frameIndex = (this.frameIndex + 1) % this.frameCount;
            this.frameTimer = 0;
        }

        // Giới hạn không cho chạm trần (có thể tùy chọn)
        if (this.y < ceilingY) {
            this.y = ceilingY;
            this.velocity = 0;
        }

        // Giới hạn không cho chạm đất (xử lý ở Game thay vì ở Bird)
        // this.y sẽ được kiểm tra va chạm với Ground trong Game
    }

    /**
     * Thực hiện hành động vỗ cánh (flap)
     */
    flap() {
        this.velocity = this.lift;
        // Có thể thêm âm thanh ở đây
    }

    /**
     * Render chim lên canvas
     * @param {CanvasRenderingContext2D} ctx - Context của canvas
     */
    render(ctx) {
        ctx.save();

        // Dịch đến vị trí chim để xoay xung quanh tâm
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        if (this.useSprite && this.sprites[this.frameIndex]) {
            // Vẽ sprite frame hiện tại
            const sprite = this.sprites[this.frameIndex];
            ctx.drawImage(
                sprite,
                -this.width / 2,
                -this.height / 2,
                this.width,
                this.height
            );
        } else {
            // Vẽ hình chữ nhật màu vàng (placeholder)
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

            // Vẽ mắt chim
            ctx.fillStyle = 'white';
            ctx.fillRect(this.width / 4 - 4, -this.height / 2 + 4, 8, 8);
            ctx.fillStyle = 'black';
            ctx.fillRect(this.width / 4, -this.height / 2 + 6, 4, 4);

            // Vẽ mỏ chim
            ctx.fillStyle = '#FF8C00';
            ctx.beginPath();
            ctx.moveTo(this.width / 2, 0);
            ctx.lineTo(this.width / 2 + 10, 0);
            ctx.lineTo(this.width / 2 + 5, 4);
            ctx.lineTo(this.width / 2, -4);
            ctx.fill();

            // Vẽ cánh nhỏ
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.width / 4, 0, 8, 12);
        }

        ctx.restore();
    }

    /**
     * Lấy bounding box của chim cho va chạm
     * Hitbox nhỏ hơn sprite một chút để game dễ chơi hơn
     * @returns {Object} {x, y, w, h}
     */
    getBounds() {
        const padding = 4; // Padding để hitbox nhỏ hơn
        return {
            x: this.x + padding,
            y: this.y + padding,
            w: this.width - padding * 2,
            h: this.height - padding * 2
        };
    }

    /**
     * Reset chim về trạng thái ban đầu
     * @param {number} startY - Vị trí y ban đầu
     */
    reset(startY) {
        this.y = startY;
        this.velocity = 0;
        this.rotation = 0;
        this.frameIndex = 0;
        this.frameTimer = 0;
    }
}

// Export nếu dùng module, nếu không thì gán vào window
if (typeof window !== 'undefined' && !window.Bird) {
    window.Bird = Bird;
}
