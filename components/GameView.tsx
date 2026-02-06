
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameSession, Player, QuizFrame } from '../types';

interface GameViewProps {
  session: GameSession;
  player: Player;
  onFinish: (stats: Partial<Player>) => void;
}

type SpeedGear = '1st' | '2nd' | '3rd';

const GameView: React.FC<GameViewProps> = ({ session, player, onFinish }) => {
  const [currentSegment, setCurrentSegment] = useState(0); 
  const [isMoving, setIsMoving] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);
  const [correctInCurrentNode, setCorrectInCurrentNode] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [activeQuizFrame, setActiveQuizFrame] = useState<QuizFrame | null>(null);

  // RACE MODE STATE
  const [raceTeam, setRaceTeam] = useState<number | null>(null);
  const [racePositions, setRacePositions] = useState([0, 0, 0, 0]);
  const [raceTimeLeft, setRaceTimeLeft] = useState(15);
  const [raceActive, setRaceActive] = useState(false);
  const [speedGear, setSpeedGear] = useState<SpeedGear>('2nd');
  const [isSpeeder, setIsSpeeder] = useState(false);

  // POP MODE STATE
  const [popHovered, setPopHovered] = useState<number | null>(null);
  const [partyActive, setPartyActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerPosRef = useRef(0);
  const totalSegments = 15;

  const getPathPoints = useCallback((width: number, height: number) => {
    const points: { x: number; y: number }[] = [];
    const paddingX = width * 0.15;
    const paddingY = 80;
    const stepH = (height - 2 * paddingY) / totalSegments;

    for (let i = 0; i <= totalSegments; i++) {
      const y = height - paddingY - i * stepH;
      const x = i % 2 === 0 ? paddingX : width - paddingX;
      points.push({ x, y });
    }
    return points;
  }, [totalSegments]);

  const getRandomFrame = useCallback(() => {
    const frames = session.quiz.frames;
    if (!frames || frames.length === 0) return { id: 'err', type: 'NORMAL', question: 'Error: No frames found.', answers: ['OK', 'OK', 'OK', 'OK'], correctAnswer: 0 } as QuizFrame;
    return frames[Math.floor(Math.random() * frames.length)];
  }, [session.quiz.frames]);

  useEffect(() => {
    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const points = getPathPoints(canvas.width, canvas.height);

      // Path
      ctx.beginPath();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 24;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();

      // Nodes
      points.forEach((p, i) => {
        if (i === 0 || i === points.length - 1) return;
        ctx.beginPath();
        ctx.fillStyle = '#22c55e';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#22c55e';
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 5;
        ctx.stroke();
      });

      // Player
      const p1 = points[currentSegment];
      const p2 = points[Math.min(currentSegment + 1, points.length - 1)];
      const px = p1.x + (p2.x - p1.x) * playerPosRef.current;
      const py = p1.y + (p2.y - p1.y) * playerPosRef.current;

      ctx.beginPath();
      ctx.fillStyle = '#ef4444';
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ef4444';
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 4;
      ctx.stroke();

      if (isMoving) {
        playerPosRef.current += 0.007;
        if (playerPosRef.current >= 1) {
          playerPosRef.current = 0;
          const nextSeg = currentSegment + 1;
          setCurrentSegment(nextSeg);
          if (nextSeg < totalSegments) {
            setIsMoving(false);
            setCorrectInCurrentNode(0);
            const frame = getRandomFrame();
            setActiveQuizFrame(frame);
            if (frame.type === 'RACE') {
              setRaceActive(false); setRaceTeam(null); setRacePositions([0, 0, 0, 0]); setRaceTimeLeft(15); setSpeedGear('2nd');
            }
            if (frame.type === 'POP') setPartyActive(false);
            setShowQuiz(true);
          } else {
            setIsMoving(false);
            onFinish({ correctCount: totalCorrect, wrongCount: totalWrong, score: totalCorrect * 100 });
          }
        }
      }
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [currentSegment, isMoving, getPathPoints, totalCorrect, totalWrong, onFinish, getRandomFrame]);

  // RACE TIMER LOGIC
  useEffect(() => {
    let timer: number;
    if (raceActive && raceTimeLeft > 0) {
      timer = window.setInterval(() => {
        setRaceTimeLeft(t => t - 1);
        
        // Random Speeder Event
        if (Math.random() > 0.85) {
          setIsSpeeder(true);
          setTimeout(() => setIsSpeeder(false), 2000);
        }

        setRacePositions(prev => prev.map((pos, i) => {
          let tickSpeed = 0;
          if (i === raceTeam) {
            const baseGear = speedGear === '1st' ? 1.5 : speedGear === '2nd' ? 3.5 : 6.0;
            const boost = isSpeeder ? 5.0 : 0;
            tickSpeed = baseGear + boost + (Math.random() * 2);
          } else {
            // Bots
            const botRand = Math.random();
            if (botRand > 0.9) tickSpeed = 8.5;
            else if (botRand > 0.5) tickSpeed = 4.5;
            else tickSpeed = 2.0;
          }
          return Math.min(100, pos + tickSpeed);
        }));
      }, 1000);
    } else if (raceActive && raceTimeLeft === 0) {
      setTimeout(() => { setShowQuiz(false); setIsMoving(true); setRaceActive(false); }, 2000);
    }
    return () => clearInterval(timer);
  }, [raceActive, raceTimeLeft, raceTeam, speedGear, isSpeeder]);

  // FIX: Added missing startRace function to handle initializing the race mode
  const startRace = (teamIndex: number) => {
    setRaceTeam(teamIndex);
    setRaceActive(true);
    setRacePositions([0, 0, 0, 0]);
    setRaceTimeLeft(15);
  };

  const handleAnswer = (idx: number) => {
    if (!activeQuizFrame) return;
    if (idx === activeQuizFrame.correctAnswer) {
      setTotalCorrect(t => t + 1);
      if (activeQuizFrame.type === 'NORMAL' || activeQuizFrame.type === 'TRUE_FALSE') {
        const newCount = correctInCurrentNode + 1;
        if (newCount >= 2) { setShowQuiz(false); setIsMoving(true); } else { setCorrectInCurrentNode(newCount); setActiveQuizFrame(getRandomFrame()); }
      } else if (activeQuizFrame.type === 'RACE') {
        setRacePositions(p => { 
          const next = [...p]; 
          if (raceTeam !== null) next[raceTeam] = Math.min(100, next[raceTeam] + 20); 
          return next; 
        });
        setActiveQuizFrame(getRandomFrame());
      }
    } else {
      setTotalWrong(w => w + 1);
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      if (activeQuizFrame.type === 'RACE') {
        setRacePositions(p => { 
          const next = [...p]; 
          if (raceTeam !== null) next[raceTeam] = Math.min(100, next[raceTeam] + 4); 
          return next; 
        });
        setActiveQuizFrame(getRandomFrame());
      }
    }
  };

  const handlePopClick = (idx: number) => {
    if (idx === activeQuizFrame?.correctAnswer) {
      setTotalCorrect(t => t + 1); setPartyActive(true);
      setTimeout(() => { setShowQuiz(false); setIsMoving(true); setPartyActive(false); }, 2500);
    } else {
      setTotalWrong(w => w + 1); setShaking(true); setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
      <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight} className="w-full h-full" />

      <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/90 px-8 py-3 rounded-full text-white font-black uppercase italic tracking-widest text-xl shadow-[0_0_30px_rgba(255,255,255,0.1)] border border-white/10">
        Depth: {currentSegment + 1} / {totalSegments}
      </div>

      {showQuiz && activeQuizFrame && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          
          {partyActive && (
            <div className="absolute inset-0 z-[110] pointer-events-none overflow-hidden">
               {Array.from({length: 60}).map((_, i) => (
                 <div key={i} className="absolute w-3 h-6 rounded-full animate-confetti"
                   style={{ left: `${Math.random() * 100}%`, backgroundColor: ['#ef4444', '#facc15', '#3b82f6', '#22c55e'][i % 4], animationDelay: `${Math.random() * 2}s`, animationDuration: `${1 + Math.random() * 2}s` }} />
               ))}
               <div className="absolute inset-0 flex items-center justify-center"><h1 className="text-white text-8xl font-black italic uppercase animate-bounce drop-shadow-[0_0_40px_rgba(255,255,255,0.8)]">PARTY!</h1></div>
            </div>
          )}

          <div className={`max-w-4xl w-full bg-slate-900 border-4 border-slate-800 rounded-[40px] p-10 shadow-3xl transform transition-transform ${shaking ? 'animate-shake' : ''}`}>
            
            {activeQuizFrame.type === 'RACE' && (
              <div className="space-y-6">
                <div className="flex justify-between items-end border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-3xl font-black uppercase italic text-blue-400 tracking-tighter">Race Mode</h2>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Shift gears & answer to sprint!</p>
                  </div>
                  {raceActive && (
                    <div className="text-right">
                       {isSpeeder && <span className="block text-amber-400 font-black italic animate-pulse text-sm">!!! SPEEDER ACTIVE !!!</span>}
                       <div className="text-6xl font-black text-rose-500 tabular-nums">{raceTimeLeft}s</div>
                    </div>
                  )}
                </div>

                {!raceActive ? (
                  <div className="py-12 flex flex-col items-center gap-8">
                    <p className="text-2xl font-black uppercase italic text-white">Select Your Team Ball</p>
                    <div className="flex gap-6">
                      {['bg-red-500', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'].map((c, i) => (
                        <button key={i} onClick={() => startRace(i)} className={`w-24 h-24 rounded-full ${c} border-4 border-white shadow-2xl hover:scale-110 transition active:scale-95 flex items-center justify-center font-black text-3xl text-white`}>{i+1}</button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* GEARS */}
                    <div className="flex justify-center gap-4 bg-slate-800 p-2 rounded-2xl">
                       {(['1st', '2nd', '3rd'] as SpeedGear[]).map(gear => (
                         <button key={gear} onClick={() => setSpeedGear(gear)} className={`flex-1 py-3 px-6 rounded-xl font-black text-xs uppercase tracking-widest transition ${speedGear === gear ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}>
                           {gear} GEAR
                         </button>
                       ))}
                    </div>

                    <div className="space-y-2 bg-slate-950 p-4 rounded-3xl border border-slate-800">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="relative h-8 bg-black/40 rounded-full">
                          <div className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full shadow-lg border border-white transition-all duration-1000 ease-linear ${i === 0 ? 'bg-red-500' : i === 1 ? 'bg-yellow-400' : i === 2 ? 'bg-blue-500' : i === 3 ? 'bg-green-500' : 'bg-green-500'} ${isSpeeder && i === raceTeam ? 'shadow-[0_0_20px_#facc15]' : ''}`} style={{ left: `${racePositions[i]}%` }}>
                             {raceTeam === i && <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase text-blue-400">YOU</div>}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-8 bg-slate-800 rounded-[32px] text-white space-y-4">
                      <h3 className="text-2xl font-black text-center italic">{activeQuizFrame.question}</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {activeQuizFrame.answers.map((ans, i) => (
                          <button key={i} onClick={() => handleAnswer(i)} className={`p-4 rounded-xl text-white font-black text-sm uppercase italic shadow-lg transition active:scale-95 ${['bg-red-500', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'][i]} hover:brightness-110`}>{ans}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeQuizFrame.type === 'POP' && (
              <div className="space-y-8 flex flex-col items-center">
                <h2 className="text-4xl font-black uppercase italic text-purple-400 tracking-tighter">Pop Party!</h2>
                <div className="relative w-72 h-72">
                   <div className="absolute inset-0 rounded-full border-8 border-slate-700 overflow-hidden animate-spin-slow">
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} className={`absolute w-1/2 h-1/2 origin-bottom-right transition-colors ${['bg-red-500', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'][i]} ${popHovered === i ? 'brightness-125' : 'brightness-75'}`} style={{ transform: `rotate(${i * 90}deg)` }}></div>
                      ))}
                   </div>
                   <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-24 h-24 bg-white rounded-full shadow-2xl flex items-center justify-center text-3xl">🎯</div>
                   </div>
                   {activeQuizFrame.answers.map((ans, i) => (
                     <div key={i} onClick={() => handlePopClick(i)} onMouseEnter={() => setPopHovered(i)} onMouseLeave={() => setPopHovered(null)} className="absolute z-20 cursor-pointer px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg font-black text-xs uppercase italic hover:bg-white hover:text-black transition" style={{ top: `${50 + 40 * Math.sin((i * 90 + 45) * Math.PI / 180)}%`, left: `${50 + 40 * Math.cos((i * 90 + 45) * Math.PI / 180)}%`, transform: 'translate(-50%, -50%)' }}>{ans}</div>
                   ))}
                </div>
                <div className="text-2xl font-black italic text-center text-white">{activeQuizFrame.question}</div>
              </div>
            )}

            {(activeQuizFrame.type === 'NORMAL' || activeQuizFrame.type === 'TRUE_FALSE') && (
              <div className="space-y-8">
                <div className="text-center space-y-4">
                  <div className="flex justify-center gap-2">
                    <div className={`w-8 h-2 rounded-full transition-all ${correctInCurrentNode >= 1 ? 'bg-green-500' : 'bg-slate-700'}`}></div>
                    <div className={`w-8 h-2 rounded-full transition-all ${correctInCurrentNode >= 2 ? 'bg-green-500' : 'bg-slate-700'}`}></div>
                  </div>
                  <h2 className="text-4xl font-black text-white italic uppercase">{activeQuizFrame.question}</h2>
                </div>
                <div className={`grid gap-4 ${activeQuizFrame.type === 'TRUE_FALSE' ? 'grid-cols-2' : 'grid-cols-2'}`}>
                  {activeQuizFrame.answers.map((ans, i) => {
                    if (activeQuizFrame.type === 'TRUE_FALSE' && i > 1) return null;
                    return (
                      <button key={i} onClick={() => handleAnswer(i)} className={`relative group p-8 rounded-3xl overflow-hidden shadow-xl transition-all hover:scale-102 active:scale-95 flex items-center justify-center ${['bg-red-500', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'][i]} border-2 border-white/20`}>
                        <span className="relative z-10 text-white font-black text-2xl uppercase italic text-center">{ans || (i === 0 ? 'TRUE' : 'FALSE')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {shaking && <div className="text-center mt-6"><p className="text-red-500 font-black uppercase text-xl animate-bounce italic">WRONG! TRY AGAIN</p></div>}
          </div>
        </div>
      )}

      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-15px); } 40% { transform: translateX(15px); } 60% { transform: translateX(-15px); } 80% { transform: translateX(15px); } }
        .animate-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes confetti { 0% { transform: translateY(-50px) rotate(0); opacity: 1; } 100% { transform: translateY(1000px) rotate(1080deg); opacity: 0; } }
        .animate-confetti { animation: confetti 2.5s ease-out forwards; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 15s linear infinite; }
      `}</style>
    </div>
  );
};

export default GameView;
