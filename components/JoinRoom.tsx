
import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

interface JoinRoomProps {
  onEnter: (id: string) => void;
  onBack: () => void;
}

const JoinRoom: React.FC<JoinRoomProps> = ({ onEnter, onBack }) => {
  const [roomId, setRoomId] = useState('');

  return (
    <div className="w-full h-full flex items-center justify-center bg-red-500 px-4">
      <button onClick={onBack} className="absolute top-6 left-6 text-white hover:opacity-80">
        <ChevronLeft size={32} />
      </button>
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl text-center space-y-6">
        <h2 className="text-3xl font-black uppercase text-red-500 italic">Enter Room ID</h2>
        <input 
          autoFocus
          value={roomId}
          onChange={e => setRoomId(e.target.value.toUpperCase())}
          className="w-full text-center text-5xl font-mono font-bold tracking-widest p-4 border-b-4 border-red-500 focus:outline-none"
          placeholder="000000"
          maxLength={10}
        />
        <button 
          onClick={() => roomId && onEnter(roomId)}
          className="w-full py-4 bg-red-500 text-white font-bold text-xl rounded-xl hover:bg-red-600 transition shadow-lg active:scale-95"
        >
          JOIN PARTY
        </button>
      </div>
    </div>
  );
};

export default JoinRoom;
