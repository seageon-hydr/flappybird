/**
 * PipeManager.js - Quản lý danh sách ống và sinh ống mới
 */
'use strict';

class PipeManager {
    /**
     * Khởi tạo PipeManager
     * @param {Object} config - Cấu hình
     * @param {number} config.canvasWidth - Chiều rộng canvas
     * @param {number} config.canvasHeight - Chiều cao canvas
     * @param {number} config.pipeWidth - Chiều rộng ống
     * @param {number} config.gapHeight - Chiều cao khoảng trống
     * @param {number} config.pipeSpeed - Tốc độ di chuyển ống
     * @param {number} config.spawnInterval - Khoảng cách tối thiểu giữa các cặp ống (pixel)
     * @param {number} config.gapRangeMin - GAPY tối thiểu (tâm khoảng trống)
     * @param {number} config.gapRangeMax - GAPY tối đa
     * @param {Object} sprites - Sprite ống (nếu có)
     */
    constructor(config, sprites = null) {
        this.canvasWidth = config.canvasWidth;
        this.canvasHeight = config.canvasHeight;
        this.pipeWidth = config.pipeWidth || 52;
        this.gapHeight = config.gapHeight || 150;
        this.pipeSpeed = config.pipeSpeed || 2;
        this.spawnInterval = config.spawnInterval || 180; // Khoảng cách tối thiểu giữa các ống
        this.gapRangeMin = config.gapRangeMin || 150;
        this.gapRangeMax = config.gapRangeMax || 350;

        this.sprites = sprites;

        this.pipes = [];
        this.nextSpawnX = this.canvasWidth;
    }

    /**
     * Cập nhật tất cả ống
     */
    update() {
        // Cập nhật từng ống
        for (let i = this.pipes.length - 1; i >= 0; i--) {
            const pipe = this.pipes[i];
            pipe.update(this.pipeSpeed);

            // Xóa ống ra khỏi màn hình
            if (pipe.isOffscreen()) {
                this.pipes.splice(i, 1);
            }
        }

        // Sinh ống mới nếu cần
        this.maybeSpawnPipe();
    }

    /**
     * Kiểm tra và sinh ống mới nếu khoảng cách đủ
     */
    maybeSpawnPipe() {
        const lastPipe = this.pipes[this.pipes.length - 1];

        // Nếu chưa có ống nào hoặc ống cuối đã đi đủ xa
        if (!lastPipe || (this.canvasWidth - lastPipe.x >= this.spawnInterval)) {
            this.spawnPipe();
        }
    }

    /**
     * Sinh một cặp ống mới
     */
    spawnPipe() {
        // Chọn gapY ngẫu nhiên trong phạm vi
        const gapY = this.getRandomGapY();

        const pipe = new Pipe(
            this.canvasWidth,
            gapY,
            this.pipeWidth,
            this.gapHeight,
            this.sprites
        );

        this.pipes.push(pipe);
    }

    /**
     * Lấy vị trí gapY ngẫu nhiên
     * @returns {number}
     */
    getRandomGapY() {
        // Đảm bảo khoảng trống không quá sát mép trên/dưới
        const minGapY = this.gapHeight / 2 + 50;
        const maxGapY = this.canvasHeight - 50 - this.gapHeight / 2;
        return Math.random() * (maxGapY - minGapY) + minGapY;
    }

    /**
     * Kiểm tra va chạm của chim với tất cả ống
     * @param {Object} birdBounds - Bounding box của chim
     * @returns {boolean} true nếu có va chạm
     */
    checkCollisions(birdBounds) {
        for (const pipe of this.pipes) {
            // Kiểm tra va chạm với ống trên
            const topBounds = pipe.getTopPipeBounds();
            if (this.rectCollide(birdBounds, topBounds)) {
                return true;
            }

            // Kiểm tra va chạm với ống dưới
            const bottomBounds = pipe.getBottomPipeBounds();
            if (this.rectCollide(birdBounds, bottomBounds)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Kiểm tra chim vượt qua ống để tính điểm
     * @param {number} birdX - Vị trí x của chim
     * @returns {boolean} true nếu vừa vượt qua một ống mới
     */
    checkAndScore(birdX) {
        for (const pipe of this.pipes) {
            if (pipe.checkPassed(birdX)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Hàm kiểm tra va chạm AABB
     * @param {Object} r1 - {x, y, w, h}
     * @param {Object} r2 - {x, y, w, h}
     * @returns {boolean}
     */
    rectCollide(r1, r2) {
        return (
            r1.x < r2.x + r2.w &&
            r1.x + r1.w > r2.x &&
            r1.y < r2.y + r2.h &&
            r1.y + r1.h > r2.y
        );
    }

    /**
     * Render tất cả ống
     * @param {CanvasRenderingContext2D} ctx
     */
    render(ctx) {
        for (const pipe of this.pipes) {
            pipe.render(ctx, this.canvasHeight);
        }
    }

    /**
     * Reset PipeManager (xóa tất cả ống)
     */
    reset() {
        this.pipes = [];
        this.nextSpawnX = this.canvasWidth;
    }
}

if (typeof window !== 'undefined' && !window.PipeManager) {
    window.PipeManager = PipeManager;
}
