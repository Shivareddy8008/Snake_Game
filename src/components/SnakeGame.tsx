import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Play, Pause } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  accentColor: string;
}

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 60;

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange, accentColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection({ x: 0, y: -1 });
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    onScoreChange(0);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check collision with food
      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreChange(newScore);
        if (newScore > highScore) setHighScore(newScore);
        setFood(generateFood(newSnake));
        setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, score, highScore, onScoreChange, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(prev => !prev); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (!isPaused && !isGameOver) {
      gameLoopRef.current = setInterval(moveSnake, speed);
    } else if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPaused, isGameOver, moveSnake, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear canvas - matches theme's slate-950/80
    ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake with theme neon glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = accentColor;
    ctx.fillStyle = accentColor;
    snake.forEach((segment, index) => {
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      
      ctx.globalAlpha = 1 - (index / snake.length * 0.5);
      // Draw body
      ctx.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
      
      // Draw head features
      if (index === 0) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = 1;
        const eyeSize = cellSize / 6;
        if (direction.x === 1) { // Right
            ctx.fillRect(x + cellSize - 6, y + 4, eyeSize, eyeSize);
            ctx.fillRect(x + cellSize - 6, y + cellSize - 8, eyeSize, eyeSize);
        } else if (direction.x === -1) { // Left
            ctx.fillRect(x + 4, y + 4, eyeSize, eyeSize);
            ctx.fillRect(x + 4, y + cellSize - 8, eyeSize, eyeSize);
        } else if (direction.y === -1) { // Up
            ctx.fillRect(x + 4, y + 4, eyeSize, eyeSize);
            ctx.fillRect(x + cellSize - 8, y + 4, eyeSize, eyeSize);
        } else { // Down
            ctx.fillRect(x + 4, y + cellSize - 6, eyeSize, eyeSize);
            ctx.fillRect(x + cellSize - 8, y + cellSize - 6, eyeSize, eyeSize);
        }
        ctx.fillStyle = accentColor;
        ctx.shadowBlur = 15;
      }
    });
    ctx.globalAlpha = 1;

    // Draw food - theme uses pink-400 equivalent for apple in design code often
    const pulse = Math.sin(Date.now() / 150) * 5 + 15;
    ctx.shadowBlur = pulse;
    ctx.shadowColor = '#f472b6';
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food, accentColor, direction]);

  return (
    <div className="relative group p-4">
      <div className="absolute -inset-0.5 bg-gradient-to-br from-cyan-400/20 to-pink-500/20 rounded-2xl blur-lg transition duration-1000 group-hover:opacity-100 opacity-50"></div>
      <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-400/30 shadow-[0_0_30px_rgba(34,211,238,0.15)] bg-slate-950/90">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-auto cursor-none max-w-[400px] aspect-square"
          onClick={() => isPaused && setIsPaused(false)}
        />

        <AnimatePresence>
          {(isPaused || isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-[#020617]/80 backdrop-blur-md"
            >
              <div className="text-center p-8 space-y-6">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="space-y-2"
                >
                  <h2 className="text-4xl font-bold uppercase tracking-tighter text-white font-display">
                    {isGameOver ? 'Session Terminated' : 'System Standby'}
                  </h2>
                  <p className="text-[10px] font-mono text-cyan-400/60 tracking-[0.3em] uppercase">Frequency Drift Detected</p>
                </motion.div>
                
                {isGameOver ? (
                  <motion.div initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: 0.1 }}>
                    <div className="mb-6 p-4 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-white/40 font-mono text-[10px] uppercase mb-1">Final Resonance</p>
                      <p className="text-2xl font-bold font-mono text-pink-400 tracking-tighter">{score}</p>
                    </div>
                    <button
                      onClick={resetGame}
                      className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-2xl transition-all shadow-lg shadow-cyan-500/20 uppercase tracking-widest text-xs flex items-center justify-center gap-2 group"
                    >
                      <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />
                      Restart Matrix
                    </button>
                  </motion.div>
                ) : (
                  <motion.div initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: 0.1 }}>
                    <p className="text-white/50 mb-8 font-mono text-xs uppercase tracking-widest">[ Press Space to Re-Link ]</p>
                    <button
                      onClick={() => setIsPaused(false)}
                      className="w-full py-4 bg-white hover:bg-cyan-400 text-slate-950 font-bold rounded-2xl transition-all shadow-lg shadow-white/20 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Initiate Pulse
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
