import { useEffect, useRef } from "react";

/**
 * A full-bleed canvas that lets the visitor "paint" a colour image back
 * onto a B&W background with the brush cursor. Strokes are accumulated in
 * an offscreen mask; the colour image is drawn through that mask.
 *
 * onProgress(coverage 0..1) is reported a few times a second.
 * onComplete({ x, y }) fires once when coverage passes `threshold`,
 * with the last brush position in % of the canvas (for the flood reveal).
 */
export const PaintCanvas = ({
    src,
    active = true,
    threshold = 0.22,
    brushScale = 0.09, // brush width as a share of the canvas' shorter side
    onProgress,
    onComplete,
    className = "",
}) => {
    const canvasRef = useRef(null);
    const callbacks = useRef({ onProgress, onComplete });
    const activeRef = useRef(active);

    useEffect(() => {
        callbacks.current = { onProgress, onComplete };
        activeRef.current = active;
    }, [onProgress, onComplete, active]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const mask = document.createElement("canvas");
        const mctx = mask.getContext("2d");
        const probe = document.createElement("canvas");
        probe.width = 64;
        probe.height = 36;
        const pctx = probe.getContext("2d", { willReadFrequently: true });

        const img = new Image();
        img.src = src;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let raf = 0;
        let dirty = true;
        // draw only when something changed, instead of looping every frame
        const requestDraw = () => {
            dirty = true;
            if (!raf) raf = requestAnimationFrame(render);
        };
        let paintedSinceCheck = false;
        let finished = false;
        let last = null;
        let lastTime = 0;
        let bristles = [];
        let lastPct = { x: 50, y: 50 };

        const newBristles = () =>
            Array.from({ length: 9 }, () => ({
                o: (Math.random() - 0.5) * 1.5,
                w: 0.04 + Math.random() * 0.12,
                a: 0.35 + Math.random() * 0.6,
            }));

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(1, Math.round(rect.width * dpr));
            const h = Math.max(1, Math.round(rect.height * dpr));
            if (w === mask.width && h === mask.height) return;
            // keep what's already been painted
            const old = document.createElement("canvas");
            old.width = mask.width;
            old.height = mask.height;
            if (mask.width && mask.height) old.getContext("2d").drawImage(mask, 0, 0);
            canvas.width = mask.width = w;
            canvas.height = mask.height = h;
            if (old.width && old.height) mctx.drawImage(old, 0, 0, w, h);
            requestDraw();
        };

        const line = (x0, y0, x1, y1) => {
            mctx.beginPath();
            mctx.moveTo(x0, y0);
            mctx.lineTo(x1, y1);
            mctx.stroke();
        };

        const stroke = (x0, y0, x1, y1) => {
            const size = Math.min(mask.width, mask.height) * brushScale;
            const dx = x1 - x0;
            const dy = y1 - y0;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;

            mctx.lineCap = "round";
            mctx.lineJoin = "round";
            mctx.strokeStyle = "#000";
            mctx.fillStyle = "#000";

            // body of the stroke
            mctx.globalAlpha = 0.95;
            mctx.lineWidth = size;
            line(x0, y0, x1, y1);

            // dry-brush bristles along the edges
            for (const b of bristles) {
                const off = size * b.o;
                mctx.globalAlpha = b.a;
                mctx.lineWidth = size * b.w;
                line(x0 + nx * off, y0 + ny * off, x1 + nx * off, y1 + ny * off);
            }

            // occasional paint spatter
            if (Math.random() < 0.18) {
                const n = 1 + Math.floor(Math.random() * 3);
                for (let i = 0; i < n; i++) {
                    const ang = Math.random() * Math.PI * 2;
                    const dist = size * (0.8 + Math.random() * 1.2);
                    mctx.globalAlpha = 0.5 + Math.random() * 0.5;
                    mctx.beginPath();
                    mctx.arc(
                        x1 + Math.cos(ang) * dist,
                        y1 + Math.sin(ang) * dist,
                        size * (0.03 + Math.random() * 0.07),
                        0,
                        Math.PI * 2
                    );
                    mctx.fill();
                }
            }
            mctx.globalAlpha = 1;
            requestDraw();
            paintedSinceCheck = true;
        };

        const onMove = (e) => {
            if (!activeRef.current || finished) return;
            const rect = canvas.getBoundingClientRect();
            if (
                e.clientX < rect.left || e.clientX > rect.right ||
                e.clientY < rect.top || e.clientY > rect.bottom
            ) {
                last = null;
                return;
            }
            const x = (e.clientX - rect.left) * (mask.width / rect.width);
            const y = (e.clientY - rect.top) * (mask.height / rect.height);
            const now = performance.now();
            if (!last || now - lastTime > 120) {
                bristles = newBristles();
                last = { x, y };
            }
            stroke(last.x, last.y, x, y);
            last = { x, y };
            lastTime = now;
            lastPct = {
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
            };
        };

        const endStroke = () => {
            last = null;
        };

        const render = () => {
            if (dirty && img.complete && img.naturalWidth && canvas.width) {
                dirty = false;
                const cw = canvas.width;
                const ch = canvas.height;
                ctx.globalCompositeOperation = "source-over";
                ctx.clearRect(0, 0, cw, ch);
                ctx.drawImage(mask, 0, 0);
                ctx.globalCompositeOperation = "source-in";
                // object-fit: cover, to line up with the <img> layers
                const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
                const w = img.naturalWidth * s;
                const h = img.naturalHeight * s;
                ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
                ctx.globalCompositeOperation = "source-over";
            }
            raf = 0;
        };

        const check = setInterval(() => {
            if (!paintedSinceCheck || finished || !mask.width) return;
            paintedSinceCheck = false;
            pctx.clearRect(0, 0, probe.width, probe.height);
            pctx.drawImage(mask, 0, 0, probe.width, probe.height);
            const data = pctx.getImageData(0, 0, probe.width, probe.height).data;
            let filled = 0;
            for (let i = 3; i < data.length; i += 4) if (data[i] > 100) filled++;
            const coverage = filled / (probe.width * probe.height);
            callbacks.current.onProgress?.(coverage);
            if (coverage >= threshold) {
                finished = true;
                callbacks.current.onComplete?.(lastPct);
            }
        }, 200);

        img.onload = () => {
            requestDraw();
        };

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", endStroke);
        window.addEventListener("pointerup", endStroke);
        requestDraw();

        return () => {
            cancelAnimationFrame(raf);
            clearInterval(check);
            ro.disconnect();
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", endStroke);
            window.removeEventListener("pointerup", endStroke);
        };
    }, [src, threshold, brushScale]);

    return (
        <canvas
            ref={canvasRef}
            className={`pointer-events-none w-full h-full ${className}`}
            aria-hidden="true"
        />
    );
};
