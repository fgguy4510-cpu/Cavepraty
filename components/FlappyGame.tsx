
import React, { useEffect, useRef, useState } from 'react';

const FlappyGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let birdY = canvas.height / 2;
    let birdV = 0;
    const gravity = 0.5;
    const lift = -10;

    let pipes: { x: number, top: number, bottom: number }[] = [];
    const pipeWidth = 50;
    const pipeGap = 150;
    let frame = 0;

    const jump = () => {
      if (gameOver) {
        reset();
      } else {
        birdV = lift;
      }
    };

    const reset = () => {
      birdY = canvas.height / 2;
      birdV = 0;
      pipes = [];
      setScore(0);
      setGameOver(false);
    };

    const handleInput = (e: any) => {
        if (e.code === 'Space' || e.type === 'mousedown' || e.type === 'touchstart') {
            jump();
        }
    };

    window.addEventListener('keydown', handleInput);
    canvas.addEventListener('mousedown', handleInput);

    const loop = () => {
      if (gameOver) return;

      frame++;
      birdV += gravity;
      birdY += birdV;

      if (frame % 100 === 0) {
        const h = Math.random() * (canvas.height - pipeGap - 100) + 50;
        pipes.push({ x: canvas.width, top: h, bottom: h + pipeGap });
      }

      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Bird
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(50, birdY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pipes
      ctx.fillStyle = '#22c55e';
      pipes.forEach((p, i) => {
        p.x -= 3;
        ctx.fillRect(p.x, 0, pipeWidth, p.top);
        ctx.fillRect(p.x, p.bottom, pipeWidth, canvas.height - p.bottom);

        // Collision
        if (p.x < 65 && p.x + pipeWidth > 35) {
          if (birdY - 15 < p.top || birdY + 15 > p.bottom) {
            setGameOver(true);
          }
        }

        if (p.x + pipeWidth < 0) {
          pipes.splice(i, 1);
          setScore(s => s + 1);
        }
      });

      if (birdY + 15 > canvas.height || birdY - 15 < 0) {
        setGameOver(true);
      }

      requestAnimationFrame(loop);
    };

    const animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleInput);
      canvas.removeEventListener('mousedown', handleInput);
    };
  }, [gameOver]);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 text-center">
        <p className="text-2xl font-black text-sky-600">Score: {score}</p>
        {gameOver && <p className="text-red-500 font-black animate-pulse">CRASHED! Click to retry</p>}
      </div>
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={500} 
        className="bg-sky-200 border-8 border-white rounded-3xl shadow-lg cursor-pointer touch-none"
      />
      <p className="mt-4 text-gray-400 font-bold text-sm uppercase">Tap or Space to Jump</p>
    </div>
  );
};

export default FlappyGame;
