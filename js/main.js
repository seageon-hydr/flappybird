/**
 * main.js - Entry point khởi động game
 * Khởi tạo game khi DOM đã sẵn sàng
 */
'use strict';

// Đảm bảo DOM đã load
(function () {
    // Game configuration
    const config = {
        // Có thể thêm cấu hình tùy chỉnh ở đây
    };

    // Tạo và khởi tạo game
    try {
        const game = new Game('gameCanvas', config);
        game.init();

        // Bắt đầu game loop
        game.start();

        console.log('Flappy Bird đã khởi động!');
    } catch (error) {
        console.error('Lỗi khởi động game:', error.message);
    }
})();
