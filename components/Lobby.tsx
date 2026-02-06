
import React, { useState } from 'react';
import { Plus, Play, BookOpen, Globe, User, Clock, Search } from 'lucide-react';
import { Quiz } from '../types';

interface LobbyProps {
  onCreate: () => void;
  onJoin: () => void;
  publicQuizzes: Quiz[];
  onStartQuiz: (quiz: Quiz) => void;
}

const Lobby: React.FC<LobbyProps> = ({ onCreate, onJoin, publicQuizzes, onStartQuiz }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredQuizzes = publicQuizzes.filter(q => 
    q.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice().reverse();

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 overflow-hidden text-slate-200">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-5 grayscale" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
      
      {/* Top Header */}
      <header className="h-20 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8 z-20 shadow-xl">
        <div className="flex items-center gap-6">
          <div className="text-2xl font-black italic tracking-tighter flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)]">C</div>
            <span className="text-white uppercase">Cave Party</span>
          </div>
          <div className="hidden md:flex relative items-center">
            <Search className="absolute left-3 text-slate-500" size={16} />
            <input 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search public quizzes..."
              className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 transition-all"
            />
          </div>
        </div>
        
        <div className="flex gap-4">
          <button onClick={onCreate} className="px-6 py-2 bg-blue-600 text-white font-black rounded-full hover:bg-blue-500 transition shadow-lg flex items-center gap-2 uppercase text-xs tracking-widest">
            <Plus size={16} /> Create
          </button>
          <button onClick={onJoin} className="px-6 py-2 bg-rose-600 text-white font-black rounded-full hover:bg-rose-500 transition shadow-lg flex items-center gap-2 uppercase text-xs tracking-widest">
            <Play size={16} fill="currentColor" /> Join
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-10 z-10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="text-blue-500" />
              <h2 className="text-2xl font-black uppercase tracking-tighter italic">Public Feed</h2>
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">{filteredQuizzes.length} Quizzes Found</span>
          </div>

          {filteredQuizzes.length === 0 ? (
            <div className="py-32 text-center bg-slate-900/50 border-4 border-dashed border-slate-800 rounded-[40px] space-y-6">
              <BookOpen size={64} className="mx-auto text-slate-700" />
              <p className="text-2xl font-black text-slate-500 uppercase italic">No matches in the cave...</p>
              <button onClick={onCreate} className="px-8 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition">Create Your Own</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredQuizzes.map((quiz) => (
                <div 
                  key={quiz.id} 
                  className="group bg-slate-900 border border-slate-800 p-8 rounded-[36px] hover:border-blue-500 transition-all cursor-pointer relative overflow-hidden shadow-2xl hover:-translate-y-2"
                  onClick={() => onStartQuiz(quiz)}
                >
                  <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-125 group-hover:text-blue-500 transition duration-700">
                    <BookOpen size={120} />
                  </div>
                  
                  <div className="relative z-10 space-y-6">
                    <div className="space-y-2">
                      <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">{quiz.frames.length} Questions</span>
                      <h3 className="text-3xl font-black text-white leading-tight uppercase italic break-words">{quiz.name}</h3>
                    </div>

                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <div className="flex items-center gap-1"><User size={12} /> Anonymous</div>
                      <div className="flex items-center gap-1"><Clock size={12} /> {quiz.createdAt ? new Date(quiz.createdAt).toLocaleDateString() : 'Classic'}</div>
                    </div>

                    <button className="w-full py-4 bg-slate-800 text-white font-black rounded-2xl group-hover:bg-blue-600 transition-colors uppercase text-xs tracking-[0.2em]">
                      Explore Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="h-12 bg-slate-900/80 border-t border-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-600 uppercase tracking-[0.5em] z-20">
        Cave Party v2.1 • Permanent Public Feed Enabled
      </footer>
    </div>
  );
};

export default Lobby;
