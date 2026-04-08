/**
 * Game.js - Lớp Game chính
 * Điều phối tất cả các thành phần: Bird, PipeManager, Ground, Score
 * Quản lý game loop, trạng thái, và rendering.
 */
'use strict';

class Game {
    /**
     * Trạng thái game
     */
    static STATE = {
        MENU: 'menu',
        PLAYING: 'playing',
        GAME_OVER: 'gameover'
    };

    /**
     * Khởi tạo Game
     * @param {string} canvasId - ID của canvas element
     * @param {Object} config - Cấu hình game
     */
    constructor(canvasId, config = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Không tìm thấy canvas với ID: ${canvasId}`);
        }
        this.ctx = this.canvas.getContext('2d');

        // Cấu hình canvas
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        // Trạng thái
        this.state = Game.STATE.MENU;

        // Game loop
        this.lastTime = 0;
        this.accumulator = 0;
        this.fixedDeltaTime = 1 / 60; // 60 FPS fixed timestep

        // Các thành phần (sẽ được khởi tạo trong init)
        this.bird = null;
        this.pipeManager = null;
        this.ground = null;
        this.score = null;

        this.flapCallback = null;
    }

    /**
     * Khởi tạo game
     */
    init() {
        // Khởi tạo Bird
        this.bird = new Bird(
            this.width * 0.3, // Vị trí x cố định ở 1/3 màn hình
            this.height / 2,
            null,
            {
                width: 34,
                height: 24,
                gravity: 0.5,
                lift: -8
            }
        );

        // Khởi tạo PipeManager
        this.pipeManager = new PipeManager(
            {
                canvasWidth: this.width,
                canvasHeight: this.height,
                pipeWidth: 52,
                gapHeight: 150,
                pipeSpeed: 2,
                spawnInterval: 180,
                gapRangeMin: 150,
                gapRangeMax: 350
            },
            null
        );

        // Khởi tạo Ground
        this.ground = new Ground(
            {
                canvasWidth: this.width,
                canvasHeight: this.height,
                groundHeight: 80,
                speed: 2,
                color: '#DED895',
                borderColor: '#8B7355'
            },
            null
        );

        // Khởi tạo Score
        this.score = new Score({
            storageKey: 'flappyBirdHighScore'
        });

        // Thiết lập input
        this.setupInput();

        // Render lần đầu
        this.render();

        return this;
    }

    /**
     * Thiết lập input handling
     */
    setupInput() {
        this.flapCallback = () => {
            if (this.state === Game.STATE.PLAYING) {
                this.bird.flap();
                SFX.flap();
            } else if (this.state === Game.STATE.MENU || this.state === Game.STATE.GAME_OVER) {
                SFX.resume(); // Đảm bảo audio context không bị suspend
                this.reset();
                this.state = Game.STATE.PLAYING;
            }
        };

        Input.init({
            onFlap: this.flapCallback
        });
    }

    /**
     * Bắt đầu game loop
     */
    start() {
        this.lastTime = performance.now();
        this.gameLoop();
    }

    /**
     * Game loop chính
     * @param {number} currentTime - Timestamp hiện tại
     */
    gameLoop(currentTime = performance.now()) {
        // Tính delta time
        const deltaTime = (currentTime - this.lastTime) / 1000; // seconds
        this.lastTime = currentTime;

        // Fixed timestep update
        this.accumulator += deltaTime;
        while (this.accumulator >= this.fixedDeltaTime) {
            this.update(this.fixedDeltaTime);
            this.accumulator -= this.fixedDeltaTime;
        }

        // Render mỗi frame
        this.render();

        // Tiếp tục loop
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    /**
     * Cập nhật logic game
     * @param {number} deltaTime - Thời gian cố định mỗi update
     */
    update(deltaTime) {
        if (this.state !== Game.STATE.PLAYING) {
            return;
        }

        // Cập nhật chim
        this.bird.update(deltaTime, this.ground.y);

        // Cập nhật ống
        this.pipeManager.update();

        // Cập nhật mặt đất
        this.ground.update();

        // Kiểm tra va chạm
        if (this.checkCollisions()) {
            this.gameOver();
            return;
        }

        // Kiểm tra điểm
        if (this.pipeManager.checkAndScore(this.bird.x + this.bird.width)) {
            this.score.increment();
            SFX.point();
        }
    }

    /**
     * Kiểm tra tất cả va chạm
     * @returns {boolean} true nếu có va chạm
     */
    checkCollisions() {
        const birdBounds = this.bird.getBounds();

        // Va chạm với ống
        if (this.pipeManager.checkCollisions(birdBounds)) {
            return true;
        }

        // Va chạm với mặt đất
        if (Collision.birdCollidesWithGround(birdBounds, this.ground.getBounds())) {
            return true;
        }

        // Bay ra khỏi màn hình phía trên
        if (Collision.birdOutOfTop(this.bird.y)) {
            return true;
        }

        return false;
    }

    /**
     * Render tất cả đối tượng
     */
    render() {
        // Xóa canvas
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Vẽ background (màu xanh trời)
        this.drawBackground();

        if (this.state === Game.STATE.PLAYING || this.state === Game.STATE.GAME_OVER) {
            // Vẽ ống
            this.pipeManager.render(this.ctx);

            // Vẽ mặt đất
            this.ground.render(this.ctx);

            // Vẽ chim
            this.bird.render(this.ctx);

            // Vẽ điểm khi đang chơi
            if (this.state === Game.STATE.PLAYING) {
                this.score.render(this.ctx, this.width / 2, 50, 'current');
            }
        }

        // Vẽ UI tùy theo trạng thái
        this.drawUI();
    }

    /**
     * Vẽ background
     */
    drawBackground() {
        // Gradient sky
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB'); // Sky blue
        gradient.addColorStop(0.7, '#E0F7FA');
        gradient.addColorStop(1, this.ground.y < this.height ? '#FFF9C4' : '#87CEEB');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Vẽ mây nhỏ (decoration)
        this.drawClouds();
    }

    /**
     * Vẽ mây trang trí
     */
    drawClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        // Mây cố định (không cuộn)
        this.drawCloud(100, 100, 40);
        this.drawCloud(280, 150, 30);
        this.drawCloud(50, 220, 35);
    }

    /**
     * Vẽ một đám mây
     * @param {number} x - Vị trí x
     * @param {number} y - Vị trí y
     * @param {number} size - Kích thước
     */
    drawCloud(x, y, size) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.6, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
        this.ctx.arc(x + size * 1.2, y, size * 0.8, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.6, y + size * 0.2, size * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
    }

    /**
     * Vẽ UI (Menu / Game Over)
     */
    drawUI() {
        if (this.state === Game.STATE.MENU) {
            this.drawMenu();
        } else if (this.state === Game.STATE.GAME_OVER) {
            this.drawGameOver();
        }
    }

    /**
     * Vẽ màn hình Menu
     */
    drawMenu() {
        // Overlay mờ
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Tiêu đề
        this.ctx.save();
        this.ctx.font = 'bold 42px Courier New';
        this.ctx.fillStyle = '#FFD700';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'black';
        this.ctx.shadowBlur = 6;
        this.ctx.shadowOffsetX = 3;
        this.ctx.shadowOffsetY = 3;
        this.ctx.fillText('FLAPPY BIRD', this.width / 2, 180);
        this.ctx.restore();

        // Nút Play
        this.drawButton(this.width / 2, 280, 'PLAY');

        // High score
        this.score.render(this.ctx, this.width / 2, 380, 'high');

        // Hướng dẫn
        this.ctx.font = '16px Courier New';
        this.ctx.fillStyle = 'white';
        this.ctx.fillText('Nhấn Space hoặc Click để chơi', this.width / 2, 450);
    }

    /**
     * Vẽ màn hình Game Over
     */
    drawGameOver() {
        // Overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Title
        this.ctx.save();
        this.ctx.font = 'bold 36px Courier New';
        this.ctx.fillStyle = '#FF6347';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'black';
        this.ctx.shadowBlur = 6;
        this.ctx.shadowOffsetX = 3;
        this.ctx.shadowOffsetY = 3;
        this.ctx.fillText('GAME OVER', this.width / 2, 150);
        this.ctx.restore();

        // Score card
        this.drawScoreCard(this.width / 2, 260);

        // Nút Restart
        this.drawButton(this.width / 2, 400, 'PLAY AGAIN');
    }

    /**
     * Vẽ card hiển thị điểm
     * @param {number} x - Vị trí x trung tâm
     * @param {number} y - Vị trí y trung tâm
     */
    drawScoreCard(x, y) {
        const cardWidth = 200;
        const cardHeight = 120;

        // Card background
        this.ctx.fillStyle = '#FFF8DC';
        this.ctx.strokeStyle = '#DAA520';
        this.ctx.lineWidth = 3;

        // Góc bo tròn
        this.roundRect(this.ctx, x - cardWidth / 2, y - cardHeight / 2, cardWidth, cardHeight, 10);
        this.ctx.fill();
        this.ctx.stroke();

        // Điểm hiện tại
        this.ctx.font = 'bold 20px Courier New';
        this.ctx.fillStyle = '#333';
        this.ctx.textAlign = 'center';
        this.ctx.shadowColor = 'transparent';
        this.ctx.fillText('Score', x, y - 25);
        this.ctx.font = 'bold 32px Courier New';
        this.ctx.fillStyle = '#FF6347';
        this.ctx.fillText(this.score.currentScore.toString(), x, y + 15);

        // High score
        this.ctx.font = '14px Courier New';
        this.ctx.fillStyle = '#666';
        this.ctx.fillText('Best: ' + this.score.highScore.toString(), x, y + 55);
    }

    /**
     * Vẽ nút Play
     * @param {number} x - Vị trí x trung tâm
     * @param {number} y - Vị trí y trung tâm
     * @param {string} text - Chữ trên nút
     */
    drawButton(x, y, text) {
        const buttonWidth = 150;
        const buttonHeight = 50;

        // Shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.roundRect(this.ctx, x - buttonWidth / 2 + 4, y - buttonHeight / 2 + 4, buttonWidth, buttonHeight, 10);
        this.ctx.fill();

        // Nút chính
        this.ctx.fillStyle = '#FFD700';
        this.ctx.strokeStyle = '#FFA500';
        this.ctx.lineWidth = 3;
        this.roundRect(this.ctx, x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 10);
        this.ctx.fill();
        this.ctx.stroke();

        // Chữ
        this.ctx.font = 'bold 22px Courier New';
        this.ctx.fillStyle = '#333';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'transparent';
        this.ctx.fillText(text, x, y);
    }

    /**
     * Vẽ hình chữ nhật bo góc
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} x
     * @param {number} y
     * @param {number} w
     * @param {number} h
     * @param {number} r - Radius
     */
    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    /**
     * Game Over
     */
    gameOver() {
        this.state = Game.STATE.GAME_OVER;

        // Phát âm thanh va chạm và game over
        SFX.hit();
        SFX.gameOver();

        // Lưu high score
        this.score.saveHighScore();
    }

    /**
     * Reset game về trạng thái ban đầu
     */
    reset() {
        this.bird.reset(this.height / 2);
        this.pipeManager.reset();
        // Ground x1, x2 tự reset qua Ground class khi update
        this.score.reset();
        this.accumulator = 0;
    }
}

if (typeof window !== 'undefined' && !window.Game) {
    window.Game = Game;
}
