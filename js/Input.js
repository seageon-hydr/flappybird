/**
 * Input.js - Module xử lý sự kiện input
 * Lắng nghe sự kiện bàn phím (Space) và chuột/touch.
 */
'use strict';

const Input = {
    /**
     * Khởi tạo input handler
     * @param {Object} callbacks - Các callback functions
     * @param {Function} callbacks.onFlap - Gọi khi chim vỗ cánh
     * @param {Function} callbacks.onRestart - Gọi khi restart game
     */
    init(callbacks) {
        this.onFlap = callbacks.onFlap;
        this.onRestart = callbacks.onRestart;

        this.bindEvents();
    },

    /**
     * Gắn các sự kiện
     */
    bindEvents() {
        // Keyboard - Space
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault(); // Ngăn scroll trang
                this.handleAction('flap');
            }
        });

        // Mouse click
        document.addEventListener('click', (e) => {
            // Không gọi preventDefault vì có thể muốn click vào nút
            this.handleAction('flap');
        });

        // Touch (mobile)
        document.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleAction('flap');
        }, { passive: false });
    },

    /**
     * Xử lý hành động input
     * @param {string} action - 'flap' hoặc 'restart'
     */
    handleAction(action) {
        if (action === 'flap' && this.onFlap) {
            this.onFlap();
        }
        // Note: trong game hiện tại, flap và restart dùng chung một input
        // Game class sẽ quyết định hành động dựa trên trạng thái
    },

    /**
     * Gỡ bỏ event listeners (nếu cần cleanup)
     */
    destroy() {
        // Có thể implement cleanup nếu cần
    }
};

if (typeof window !== 'undefined' && !window.Input) {
    window.Input = Input;
}
