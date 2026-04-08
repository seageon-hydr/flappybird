/**
 * Collision.js - Module kiểm tra va chạm
 * Cung cấp các hàm kiểm tra va chạm AABB.
 */
'use strict';

const Collision = {
    /**
     * Kiểm tra hai hình chữ nhật có giao nhau không (AABB)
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
    },

    /**
     * Kiểm tra chim va chạm với tất cả ống
     * @param {Object} birdBounds - Bounding box của chim
     * @param {Array<Object>} pipes - Mảng các đối tượng Pipe
     * @returns {boolean} true nếu có va chạm
     */
    birdCollidesWithPipes(birdBounds, pipes) {
        for (const pipe of pipes) {
            const topBounds = pipe.getTopPipeBounds();
            const bottomBounds = pipe.getBottomPipeBounds();

            if (this.rectCollide(birdBounds, topBounds) ||
                this.rectCollide(birdBounds, bottomBounds)) {
                return true;
            }
        }
        return false;
    },

    /**
     * Kiểm tra chim va chạm với mặt đất
     * @param {Object} birdBounds - Bounding box của chim
     * @param {Object} groundBounds - Bounding box mặt đất
     * @returns {boolean}
     */
    birdCollidesWithGround(birdBounds, groundBounds) {
        return this.rectCollide(birdBounds, groundBounds);
    },

    /**
     * Kiểm tra chim bay ra khỏi màn hình phía trên
     * @param {number} birdY - Vị trí y của chim (top)
     * @returns {boolean}
     */
    birdOutOfTop(birdY) {
        return birdY < 0;
    },

    /**
     * Kiểm tra chim chạm đất
     * @param {number} birdY - Vị trí y của chim
     * @param {number} groundY - Vị trí y của mặt đất (top)
     * @returns {boolean}
     */
    birdHitsGround(birdY, groundY) {
        return birdY + 24 >= groundY; // 24 là chiều cao chim
    }
};

if (typeof window !== 'undefined' && !window.Collision) {
    window.Collision = Collision;
}
