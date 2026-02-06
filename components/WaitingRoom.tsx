
import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import SnakeGame from './SnakeGame';

interface WaitingRoomProps {
  roomId: string;
  onBack: () => void;
}

const WaitingRoom: React.FC<WaitingRoomProps> = ({ roomId, onBack }) => {
  const [showSnake, setShowSnake] = useState(false);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 p-6 relative">
      <button onClick={onBack} className="absolute top-6 left-6 p-2 bg-white rounded-full shadow border">
        <ChevronLeft size={24} />
      </button>

      <div className="bg-white p-12 rounded-3xl shadow-xl text-center max-w-lg w-full space-y-8">
        <div className="space-y-2">
          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Room ID</p>
          <h1 className="text-6xl font-black font-mono text-gray-800">{roomId}</h1>
        </div>

        <div className="py-8 space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-2xl font-bold text-gray-600 animate-pulse italic">
            Please wait for host start.
          </p>
        </div>

        <button 
          onClick={() => setShowSnake(true)}
          className="w-full py-4 bg-green-500 text-white font-black text-xl rounded-2xl hover:bg-green-600 transition shadow-lg flex items-center justify-center gap-3"
        >
          🐍 PLAY SNAKE WHILE WAITING
        </button>
      </div>

      {showSnake && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-4 w-full max-w-xl relative">
            <button 
              onClick={() => setShowSnake(false)}
              className="absolute -top-4 -right-4 bg-red-500 text-white p-2 rounded-full shadow-lg font-bold"
            >
              CLOSE
            </button>
            <SnakeGame />
          </div>
        </div>
      )}
    </div>
  );
};

export default WaitingRoom;
