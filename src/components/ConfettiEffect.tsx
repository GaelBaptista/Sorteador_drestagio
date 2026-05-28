import { useEffect, useRef } from 'react';

interface ConfettiEffectProps {
  active: boolean;
}

export default function ConfettiEffect({ active }: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Confetti particles
    const colors = [
      '#f97316', // Orange 500
      '#fb923c', // Orange 400
      '#ea580c', // Orange 600
      '#facc15', // Yellow 400
      '#38bdf8', // Sky 400
      '#ec4899', // Pink 500
      '#ffffff', // White
    ];

    interface Particle {
      x: number;
      y: number;
      rotation: number;
      rotationSpeed: number;
      size: number;
      color: string;
      speedX: number;
      speedY: number;
      opacity: number;
    }

    const particles: Particle[] = [];
    const count = 120;

    for (let i = 0; i < count; i++) {
      particles.push({
        // Launch from the bottom-middle or various positions
        x: width / 2 + (Math.random() - 0.5) * 100,
        y: height + 20,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        // High upward speed, spread outward
        speedX: (Math.random() - 0.5) * 12,
        speedY: -(Math.random() * 14 + 10),
        opacity: 1,
      });
    }

    // Add extra soft ones falling from above
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * -30 - 10,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (Math.random() - 0.5) * 2,
        speedY: Math.random() * 2 + 2,
        opacity: 0.8,
      });
    }

    // Frame update loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      let alive = false;

      particles.forEach((p) => {
        // Apply physics
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += 0.25; // gravity
        p.speedX *= 0.98; // air resistance
        p.rotation += p.rotationSpeed;

        if (p.speedY > 2 && p.opacity > 0) {
          p.opacity -= 0.008; // start fading when they fall
        }

        if (p.opacity < 0) p.opacity = 0;

        // Only count as alive if they are on screen and have some opacity
        if (p.y <= height && p.opacity > 0) {
          alive = true;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        
        // Draw a nice ribbon particle
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });

      if (alive) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-50 h-full w-full"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
