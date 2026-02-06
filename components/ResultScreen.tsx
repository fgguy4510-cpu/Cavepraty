
import React, { useState } from 'react';
import { Player } from '../types';
import { Home, Trophy, BarChart2, Gamepad2, PenTool, Bird } from 'lucide-react';
import SnakeGame from './SnakeGame';
import DrawCanvas from './DrawCanvas';
import FlappyGame from './FlappyGame';

interface ResultScreenProps {
  player: Player;
  onHome: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ player, onHome }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'snake' | 'flappy' | 'draw'>('stats');

  return (
    <div className="w-full h-full flex flex-col bg-gray-50 overflow-hidden font-sans">
      {/* Header */}
      <div className="h-20 bg-gray-900 text-white flex items-center justify-between px-8 shadow-xl relative z-10">
        <h1 className="text-3xl font-black italic uppercase tracking-tighter text-blue-400">Cave Party Results</h1>
        <button 
          onClick={onHome}
          className="p-3 bg-red-500 rounded-full hover:bg-red-600 transition shadow-lg flex items-center gap-2 group"
        >
          <Home size={24} />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-black uppercase text-sm">Lobby</span>
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Navigation */}
        <div className="w-24 bg-white border-r flex flex-col items-center py-10 gap-10 shadow-inner">
          <button 
            onClick={() => setActiveTab('stats')}
            title="Stats"
            className={`p-4 rounded-3xl transition-all duration-300 ${activeTab === 'stats' ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] scale-110' : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500'}`}
          >
            <BarChart2 size={32} />
          </button>
          <button 
            onClick={() => setActiveTab('snake')}
            title="Snake"
            className={`p-4 rounded-3xl transition-all duration-300 ${activeTab === 'snake' ? 'bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)] scale-110' : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500'}`}
          >
            <Gamepad2 size={32} />
          </button>
          <button 
            onClick={() => setActiveTab('flappy')}
            title="Jfly Bird"
            className={`p-4 rounded-3xl transition-all duration-300 ${activeTab === 'flappy' ? 'bg-sky-400 text-white shadow-[0_0_20px_rgba(56,189,248,0.4)] scale-110' : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500'}`}
          >
            <Bird size={32} />
          </button>
          <button 
            onClick={() => setActiveTab('draw')}
            title="Draw"
            className={`p-4 rounded-3xl transition-all duration-300 ${activeTab === 'draw' ? 'bg-yellow-500 text-white shadow-[0_0_20px_rgba(234,179,8,0.4)] scale-110' : 'text-gray-300 hover:bg-gray-100 hover:text-gray-500'}`}
          >
            <PenTool size={32} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-12 overflow-y-auto bg-[#f8fafc]">
          {activeTab === 'stats' && (
            <div className="max-w-3xl mx-auto space-y-12 animate-in slide-in-from-bottom duration-500">
              <div className="text-center space-y-4">
                <div className="inline-block p-8 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-[40px] shadow-2xl mb-6 transform rotate-3">
                  <Trophy size={100} className="text-white drop-shadow-lg" />
                </div>
                <h2 className="text-7xl font-black text-gray-900 uppercase italic tracking-tighter">YOU WIN!</h2>
                <p className="text-3xl font-black text-gray-400 uppercase tracking-[0.2em]">Rank #1</p>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="bg-white p-10 rounded-[40px] shadow-xl border-4 border-green-50 text-center space-y-2">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Correct</p>
                  <p className="text-7xl font-black text-green-500 italic">{player.correctCount}</p>
                </div>
                <div className="bg-white p-10 rounded-[40px] shadow-xl border-4 border-red-50 text-center space-y-2">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Mistakes</p>
                  <p className="text-7xl font-black text-red-500 italic">{player.wrongCount}</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-600 to-blue-400 p-12 rounded-[40px] text-white text-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10"><Trophy size={140} /></div>
                <p className="text-xs font-black opacity-80 uppercase tracking-widest mb-4">Final Score</p>
                <p className="text-9xl font-black tracking-tighter">
                  {Math.max(0, (player.correctCount * 100) - (player.wrongCount * 25))}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'snake' && (
            <div className="max-w-2xl mx-auto animate-in zoom-in duration-300">
               <div className="bg-white p-8 rounded-[40px] shadow-2xl border-8 border-green-100">
                  <h3 className="text-3xl font-black mb-8 text-center uppercase italic text-green-600">Snake Minigame</h3>
                  <SnakeGame />
               </div>
            </div>
          )}

          {activeTab === 'flappy' && (
            <div className="max-w-2xl mx-auto animate-in zoom-in duration-300">
               <div className="bg-white p-8 rounded-[40px] shadow-2xl border-8 border-sky-100">
                  <h3 className="text-3xl font-black mb-8 text-center uppercase italic text-sky-500">Jfly Bird</h3>
                  <FlappyGame />
               </div>
            </div>
          )}

          {activeTab === 'draw' && (
            <div className="max-w-4xl mx-auto h-[600px] animate-in zoom-in duration-300">
               <div className="bg-white p-8 rounded-[40px] shadow-2xl border-8 border-yellow-100 h-full flex flex-col">
                  <h3 className="text-3xl font-black mb-8 text-center uppercase italic text-yellow-600">Victory Doodle</h3>
                  <div className="flex-1"><DrawCanvas /></div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;
