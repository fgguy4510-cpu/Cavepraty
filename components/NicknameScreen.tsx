
import React, { useState } from 'react';

interface NicknameScreenProps {
  onConfirm: (name: string) => void;
}

const NicknameScreen: React.FC<NicknameScreenProps> = ({ onConfirm }) => {
  const [name, setName] = useState('');

  return (
    <div className="w-full h-full flex items-center justify-center bg-blue-500 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl text-center space-y-6">
        <h2 className="text-3xl font-black uppercase text-blue-500 italic">Your Nickname</h2>
        <input 
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full text-center text-4xl font-bold p-4 border-b-4 border-blue-500 focus:outline-none"
          placeholder="Anonymous"
          maxLength={12}
        />
        <button 
          onClick={() => name && onConfirm(name)}
          className="w-full py-4 bg-blue-500 text-white font-bold text-xl rounded-xl hover:bg-blue-600 transition shadow-lg active:scale-95"
        >
          LET'S GO
        </button>
      </div>
    </div>
  );
};

export default NicknameScreen;
