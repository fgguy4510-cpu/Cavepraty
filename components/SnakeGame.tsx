
import React, { useEffect, useRef, useState } from 'react';

const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    
    let snake = [{ x: 10, y: 10 }];
    let food = { x: 5, y: 5 };
    let dx = 1;
    let dy = 0;
    let interval = 100;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' && dy !== 1) { dx = 0; dy = -1; }
      if (e.key === 'ArrowDown' && dy !== -1) { dx = 0; dy = 1; }
      if (e.key === 'ArrowLeft' && dx !== 1) { dx = -1; dy = 0; }
      if (e.key === 'ArrowRight' && dx !== -1) { dx = 1; dy = 0; }
    };

    window.addEventListener('keydown', handleKey);

    const gameLoop = () => {
      const head = { x: snake[0].x + dx, y: snake[0].y + dy };

      // Wall collision
      if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        setGameOver(true);
        return;
      }

      // Self collision
      if (snake.some(s => s.x === head.x && s.y === head.y)) {
        setGameOver(true);
        return;
      }

      snake.unshift(head);

      // Food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10);
        food = {
          x: Math.floor(Math.random() * tileCount),
          y: Math.floor(Math.random() * tileCount)
        };
      } else {
        snake.pop();
      }

      // Draw
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#10b981';
      snake.forEach((s, i) => {
        ctx.fillRect(s.x * gridSize, s.y * gridSize, gridSize - 2, gridSize - 2);
      });

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

      if (!gameOver) setTimeout(gameLoop, interval);
    };

    gameLoop();

    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [gameOver]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-between w-full mb-2">
        <span className="font-bold text-green-600">Score: {score}</span>
        {gameOver && <span className="font-black text-red-500 uppercase animate-pulse">Game Over!</span>}
      </div>
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={400} 
        className="border-4 border-gray-200 rounded-lg bg-gray-50 touch-none"
      />
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div></div>
        <button onPointerDown={() => window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowUp'}))} className="p-4 bg-gray-200 rounded">UP</button>
        <div></div>
        <button onPointerDown={() => window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft'}))} className="p-4 bg-gray-200 rounded">L</button>
        <button onPointerDown={() => window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown'}))} className="p-4 bg-gray-200 rounded">DN</button>
        <button onPointerDown={() => window.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight'}))} className="p-4 bg-gray-200 rounded">R</button>
      </div>
    </div>
  );
};

export default SnakeGame;
