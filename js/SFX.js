/**
 * SFX.js - Sound Effects Manager
 * Sử dụng Web Audio API để sinh âm thanh swing, point, hit
 * tự động và không cần file âm thanh bên ngoài.
 */
'use strict';

const SFX = (function() {
    let audioCtx = null;

    // Khởi tạo AudioContext (cần user interaction trước)
    function init() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                audioCtx = new AudioContext();
            }
        }
        return audioCtx;
    }

    // Đảm bảo audio context đã resume (cần sau khi user click "Start")
    function resumeIfNeeded() {
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Tính volume theo gain node
    function setVolume(node, vol = 0.3) {
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = vol;
        node.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        return gainNode;
    }

    // —— Âm thanh VỖ CÁNH (flap) ——
    // Tuyến tính + decay nhanh, tạo cảm giác "whoosh"
    function playFlap() {
        const ctx = init();
        if (!ctx) return;
        resumeIfNeeded();

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.08);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.15);
    }

    // —— Âm thanh ĐIỂM (point) ——
    // Hai tần số trùng lập tạo cảm giác "pling"
    function playPoint() {
        const ctx = init();
        if (!ctx) return;
        resumeIfNeeded();

        const now = ctx.currentTime;
        const duration = 0.15;

        // Note 1: C5 ~ 523Hz
        const osc1 = ctx.createOscillator();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(523.25, now);
        osc1.frequency.exponentialRampToValueAtTime(523.25, now + duration);

        // Note 2: E5 ~ 659Hz (harmony)
        const osc2 = ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(659.25, now + 0.02);
        osc2.frequency.exponentialRampToValueAtTime(659.25, now + duration);

        // Gain chung
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + duration);
        osc2.stop(now + duration);
    }

    // —— Âm thanh VA CHẠM (hit) ——
    // White noise + low-pass, short decay
    function playHit() {
        const ctx = init();
        if (!ctx) return;
        resumeIfNeeded();

        const bufferSize = ctx.sampleRate * 0.2; // 0.2s buffer
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1; // White noise
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        // Low-pass filter để âm thanh "ùm" hơn
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 600;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        source.start();
        source.stop(ctx.currentTime + 0.2);
    }

    // —— Âm thanh GAME OVER ——
    function playGameOver() {
        const ctx = init();
        if (!ctx) return;
        resumeIfNeeded();

        const now = ctx.currentTime;

        // Descending tones
        const notes = [392, 349.23, 329.63, 293.66]; // G4, F4, E4, D4
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now + i * 0.1);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.08, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.25);
        });
    }

    // Public API
    return {
        flap: playFlap,
        point: playPoint,
        hit: playHit,
        gameOver: playGameOver,
        init: init,
        resume: resumeIfNeeded
    };
})();
