
import React from 'react';
import { GameSession } from '../types';
import { Play, Users, ChevronLeft } from 'lucide-react';

interface HostRoomProps {
  session: GameSession;
  onStart: () => void;
  onBack: () => void;
}

const HostRoom: React.FC<HostRoomProps> = ({ session, onStart, onBack }) => {
  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Top Header */}
      <div className="h-20 bg-gray-900 text-white flex items-center justify-between px-8">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full flex items-center gap-2">
          <ChevronLeft size={24} /> <span className="font-bold">Exit</span>
        </button>
        
        <div className="text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Join at code</p>
          <h2 className="text-4xl font-black font-mono tracking-tighter text-blue-400">{session.roomId}</h2>
        </div>

        <button 
          onClick={onStart}
          className="px-8 py-3 bg-green-500 text-white font-black text-xl rounded-full hover:bg-green-600 transition flex items-center gap-2 shadow-lg"
        >
          <Play size={24} fill="currentColor" /> START
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Stats */}
        <div className="w-1/3 p-8 border-r bg-gray-50 overflow-y-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-500 text-white rounded-lg"><Users size={24} /></div>
            <h3 className="text-2xl font-black text-gray-800 uppercase tracking-tighter">Players</h3>
          </div>
          
          <div className="space-y-3">
            {session.players.length === 0 ? (
              <div className="p-8 text-center text-gray-400 italic">Waiting for someone to join...</div>
            ) : (
              session.players.map(p => (
                <div key={p.id} className="p-4 bg-white border rounded-xl flex items-center justify-between shadow-sm">
                  <span className="font-bold text-lg">{p.name}</span>
                  {p.isBot && <span className="text-xs bg-gray-200 px-2 py-1 rounded">BOT</span>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Preview */}
        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[120px] font-black text-gray-100 uppercase pointer-events-none select-none">
            {session.players.length}
          </div>
          <div className="relative z-10 text-center space-y-4">
            <h1 className="text-6xl font-black text-gray-800 italic uppercase">Cave Party</h1>
            <p className="text-2xl text-gray-500 font-medium">Ready for {session.quiz.name}?</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostRoom;
