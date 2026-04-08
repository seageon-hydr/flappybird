# Flappy Bird - Game HTML5 Canvas

Game Flappy Bird cổ điển được xây dựng với HTML5 Canvas và JavaScript thuần. Người chơi điều khiển chú chim bay qua các cặp ống nước bằng cách nhấn phím Space hoặc click chuột.

## Chơi Game

### Cách chơi
1. **Mở file `index.html`** trong trình duyệt (Chrome, Firefox, Safari, Edge)
2. **Nhấn Space hoặc Click chuột** để bắt đầu
3. **Nhấn Space / Click liên tục** để chim vỗ cánh bay lên
4. Tránh va chạm với các ống và mặt đất
5. Cố gắng đạt điểm số cao nhất!

### Điều khiển
- **Phím Space** - Chim vỗ cánh / Bắt đầu game / Chơi lại
- **Click chuột** - Tương tự phím Space
- **Touch (mobile)** - Chạm màn hình để vỗ cánh

## Cấu trúc dự án

```
flappy-bird/
├── index.html           # File HTML chính với canvas
├── css/
│   └── style.css        # CSS căn giữa canvas và style body
├── js/
│   ├── Bird.js          # Lớp Bird - chim với physics và animation
│   ├── Pipe.js          # Lớp Pipe - cặp ống nước
│   ├── PipeManager.js   # Quản lý sinh ống và kiểm tra va chạm
│   ├── Ground.js        # Mặt đất cuộn liên tục
│   ├── Score.js         # Quản lý điểm và lưu high score
│   ├── Collision.js     # Hàm kiểm tra va chạm AABB
│   ├── Input.js         # Xử lý input bàn phím/chuột/touch
│   ├── Game.js          # Lớp chính - điều phối game loop
│   └── main.js          # Entry point khởi động game
├── assets/
│   ├── images/          # Thư mục ảnh (có thể thêm sprite sau)
│   └── sounds/          # Thư mục âm thanh (tùy chọn)
└── README.md            # Tài liệu dự án
```

## Kiến trúc kỹ thuật

### Lớp `Game` (Game.js)
- Quản lý **game loop** với fixed timestep (60 FPS)
- Điều phối các thành phần: Bird, PipeManager, Ground, Score
- Quản lý **trạng thái** game: MENU, PLAYING, GAME_OVER
- Xử lý **va chạm** và logic game over

### Lớp `Bird` (Bird.js)
- **Vật lý**: gravity (trọng lực) và lift (lực vỗ cánh)
- **Animation**: 3 frame vỗ cánh (có thể mở rộng với sprite)
- **Rotation**: nghiêng theo vận tốc (lên thì nghiêng lên, rơi thì nghiêng xuống)
- **Bounding box** nhỏ hơn sprite để gameplay thoải mái hơn

### Lớp `Pipe` (Pipe.js) và `PipeManager` (PipeManager.js)
- Mỗi **Pipe** là một cặp ống (trên/dưới) với **khoảng trống** ngẫu nhiên
- `PipeManager` sinh ống mới khi khoảng cách đủ, xóa ống ra khỏi màn hình
- Tốc độ ống có thể điều chỉnh

### Lớp `Ground` (Ground.js)
- Mặt đất cuộn vô hạn bằng **hai hình ảnh** nối tiếp nhau
- Tạo cảm giác chuyển động liên tục

### Lớp `Score` (Score.js)
- Lưu điểm hiện tại và **high score** vào `localStorage`
- Hiển thị điểm trong lúc chơi và trên màn hình game over

### Module `Input` (Input.js)
- Lắng nghe sự kiện: **Space**, **Click**, **Touch**
- Ngăn hành vi mặc định của phím Space (scroll trang)

### Module `Collision` (Collision.js)
- **AABB (Axis-Aligned Bounding Box)** collision detection
- Kiểm tra chim vs ống, chim vs đất, chim ra khỏi màn hình

## Tùy chỉnh Game

### Thay đổi độ khó
Sửa các giá trị trong `Game.init()`:

```javascript
// Bird physics
this.bird = new Bird(
    x, y, null,
    {
        gravity: 0.5,  // Trọng lực (càng lớn càng rơi nhanh)
        lift: -8,      // Lực vỗ cánh (âm càng lớn bay càng cao)
        width: 34,
        height: 24
    }
);

// Pipe settings
this.pipeManager = new PipeManager(
    {
        pipeWidth: 52,      // Chiều rộng ống
        gapHeight: 150,     // Khoảng trống giữa ống (càng lớn càng dễ)
        pipeSpeed: 2,       // Tốc độ ống (càng nhanh càng khó)
        spawnInterval: 180, // Khoảng cách giữa các cặp ống
        gapRangeMin: 150,   // Vị trí tối thiểu của gap
        gapRangeMax: 350    // Vị trí tối đa của gap
    },
    null
);

// Ground
this.ground = new Ground(
    {
        speed: 2,          // Tốc độ cuộn mặt đất
        groundHeight: 80   // Chiều cao mặt đất
    },
    null
);
```

### Thêm Sprite
1. Thêm ảnh vào `assets/images/`
2. Trong `main.js` hoặc `Game.init()`:
```javascript
const birdSprites = [
    new Image(),
    new Image(),
    new Image()
];
// Load ảnh...

const game = new Game('gameCanvas');
game.init({
    birdSprites: birdSprites,
    pipeSprites: { top: ..., bottom: ... },
    groundSprite: ...
});
```

## Định dạng code

- **ES6+** với `class` syntax
- **'use strict'** mode
- JSDoc comments
- Code theo module pattern (gán vào `window` object)
- Không dùng external library

## Browser Support

Game hoạt động trên mọi trình duyệt hiện đại hỗ trợ:
- HTML5 Canvas
- ES6 JavaScript
- `localStorage` API

## Tính năng đã hoàn thành

- ✅ Bird với gravity, lift, rotation, animation
- ✅ Pipes với spawn ngẫu nhiên, di chuyển, xóa khi offscreen
- ✅ Va chạm AABB với ống và mặt đất
- ✅ Điểm số + High score lưu vào localStorage
- ✅ Màn hình Menu (Play button, high score)
- ✅ Màn hình Game Over (score card, Play Again button)
- ✅ Mặt đất cuộn vô hạn
- ✅ Background gradient + decor mây
- ✅ Input: Keyboard, Mouse, Touch
- ✅ **Âm thanh** SFX (flap, point, hit, game over) với Web Audio API

## Lấy điểm cao

**Mẹo chơi:**
- Giữ chim ở độ cao trung bình
- Chuẩn bị sẵn tinh thần khi thấy ống phía trước
- Đừng vỗ cánh quá nhiều - nhịp nhàng là quan trọng
- Ngắm vào khoảng trống giữa hai ống thay vì tập trung vào ống

## License

Dự án này được tạo ra cho mục đích học tập và demo kỹ thuật lập trình game.
