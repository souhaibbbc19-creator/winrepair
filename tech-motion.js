(() => {
  "use strict";

  const canvas = document.createElement("canvas");
  canvas.className = "bg-grid";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SPACING = 30;
  const RADIUS = 170;
  const pointer = { x: 0, y: 0, active: false };
  let width = 0;
  let height = 0;
  let dots = [];
  let time = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    dots = [];
    for (let y = SPACING / 2; y < height; y += SPACING) {
      for (let x = SPACING / 2; x < width; x += SPACING) {
        dots.push({ x, y });
      }
    }
  }

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  });

  document.documentElement.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Without a cursor (phones, or when the mouse leaves the window), a soft light drifts on its own.
    const target = pointer.active
      ? pointer
      : {
          x: width / 2 + Math.cos(time * 0.7) * width * 0.3,
          y: height / 2 + Math.sin(time * 0.9) * height * 0.3
        };

    const glow = ctx.createRadialGradient(target.x, target.y, 0, target.x, target.y, RADIUS * 1.8);
    glow.addColorStop(0, "rgba(255, 48, 72, 0.18)");
    glow.addColorStop(1, "rgba(255, 48, 72, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    for (const dot of dots) {
      const dx = dot.x - target.x;
      const dy = dot.y - target.y;
      const dist = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - dist / RADIUS);
      const wave = Math.sin(dot.x * 0.02 + time) * Math.cos(dot.y * 0.02 + time * 0.8);

      // Dots near the pointer move slightly away from it.
      const push = near * 7;
      const x = dot.x + (dist > 0 ? (dx / dist) * push : 0);
      const y = dot.y + (dist > 0 ? (dy / dist) * push : 0);

      const size = 1 + near * 2.4 + wave * 0.25;
      const alpha = 0.14 + near * 0.8 + (wave + 1) * 0.03;

      ctx.beginPath();
      ctx.fillStyle = near > 0.05
        ? `rgba(255, 48, 72, ${alpha})`
        : `rgba(164, 165, 173, ${alpha * 0.5})`;
      ctx.arc(x, y, Math.max(0.5, size), 0, Math.PI * 2);
      ctx.fill();
    }

    time += 0.015;
  }

  function loop() {
    draw();
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) {
    draw();
  } else {
    loop();
  }
})();
