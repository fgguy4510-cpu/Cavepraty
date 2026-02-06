
import React, { useState, useEffect } from 'react';
import { AppState, Quiz, GameSession, Player } from './types';
import Lobby from './components/Lobby';
import Editor from './components/Editor';
import JoinRoom from './components/JoinRoom';
import NicknameScreen from './components/NicknameScreen';
import WaitingRoom from './components/WaitingRoom';
import HostRoom from './components/HostRoom';
import GameView from './components/GameView';
import ResultScreen from './components/ResultScreen';

const DEFAULT_QUIZ: Quiz = {
  id: 'default',
  name: 'Cave Explorer Basics',
  isPublic: true,
  frames: [
    { id: '1', type: 'NORMAL', question: 'Which way is up?', answers: ['Up', 'Down', 'Left', 'Right'], correctAnswer: 0 },
    { id: '2', type: 'TRUE_FALSE', question: 'Caves are usually dark.', answers: ['TRUE', 'FALSE', '', ''], correctAnswer: 0 },
    { id: '3', type: 'RACE', question: 'Run fast! Is a bat a bird?', answers: ['Yes', 'No', 'Maybe', 'Flying Mouse'], correctAnswer: 1 },
  ]
};

const App: React.FC = () => {
  const [view, setView] = useState<AppState>(AppState.LOBBY);
  const [publicQuizzes, setPublicQuizzes] = useState<Quiz[]>([]);
  const [session, setSession] = useState<GameSession | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('cave_party_quizzes_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPublicQuizzes(parsed.length > 0 ? parsed : [DEFAULT_QUIZ]);
      } catch (e) {
        setPublicQuizzes([DEFAULT_QUIZ]);
      }
    } else {
      setPublicQuizzes([DEFAULT_QUIZ]);
    }
  }, []);

  const saveQuizzes = (updated: Quiz[]) => {
    setPublicQuizzes(updated);
    localStorage.setItem('cave_party_quizzes_v2', JSON.stringify(updated));
  };

  const generateId = (len: number = 6) => Math.random().toString(36).substring(2, 2 + len).toUpperCase();

  const handleCreateQuiz = () => setView(AppState.EDITOR);
  const handleJoin = () => setView(AppState.JOIN_ROOM);

  const handlePublishQuiz = (quiz: Quiz) => {
    const newQuiz = { ...quiz, createdAt: Date.now(), id: generateId(8) };
    if (newQuiz.isPublic) {
      const updated = [...publicQuizzes, newQuiz];
      saveQuizzes(updated);
    }
    // Automatically make the host a player
    const hostPlayer: Player = {
      id: 'host-' + generateId(4),
      name: 'Host',
      isBot: false,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      progress: 0,
      isFinished: false
    };
    setCurrentPlayer(hostPlayer);
    setSession({
      roomId: generateId(6),
      quiz: newQuiz,
      players: [hostPlayer],
      status: 'waiting'
    });
    setView(AppState.HOSTING);
  };

  const handleEnterRoom = (roomId: string) => {
    const targetQuiz = publicQuizzes.find(q => q.id === roomId) || DEFAULT_QUIZ;
    setSession({
      roomId: roomId || generateId(6),
      quiz: targetQuiz,
      players: [],
      status: 'waiting'
    });
    setView(AppState.NICKNAME);
  };

  const handleSetNickname = (name: string) => {
    const player: Player = {
      id: generateId(5),
      name: name || 'Explorer',
      isBot: false,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      progress: 0,
      isFinished: false
    };
    setCurrentPlayer(player);
    if (session) {
      setSession({ ...session, players: [...session.players, player] });
    }
    setView(AppState.WAITING);
  };

  const handleStartGame = () => {
    if (session) {
      const bots: Player[] = Array.from({ length: 3 }).map((_, i) => ({
        id: `bot-${i}`,
        name: `Bot ${i + 1}`,
        isBot: true,
        score: 0,
        correctCount: 0,
        wrongCount: 0,
        progress: 0,
        isFinished: false
      }));
      setSession({
        ...session,
        players: [...session.players, ...bots],
        status: 'playing'
      });
      setView(AppState.PLAYING);
    }
  };

  const handleGameEnd = (playerStats: Partial<Player>) => {
    if (currentPlayer) {
      setCurrentPlayer({ ...currentPlayer, ...playerStats, isFinished: true });
      setView(AppState.RESULTS);
    }
  };

  return (
    <div className="w-full h-screen font-sans bg-gray-900 text-white">
      {view === AppState.LOBBY && (
        <Lobby 
          onCreate={handleCreateQuiz} 
          onJoin={handleJoin} 
          publicQuizzes={publicQuizzes}
          onStartQuiz={handlePublishQuiz}
        />
      )}
      
      {view === AppState.EDITOR && (
        <Editor onPublish={handlePublishQuiz} onBack={() => setView(AppState.LOBBY)} />
      )}

      {view === AppState.JOIN_ROOM && (
        <JoinRoom onEnter={handleEnterRoom} onBack={() => setView(AppState.LOBBY)} />
      )}

      {view === AppState.NICKNAME && (
        <NicknameScreen onConfirm={handleSetNickname} />
      )}

      {view === AppState.WAITING && (
        <WaitingRoom roomId={session?.roomId || ''} onBack={() => setView(AppState.LOBBY)} />
      )}

      {view === AppState.HOSTING && session && (
        <HostRoom session={session} onStart={handleStartGame} onBack={() => setView(AppState.LOBBY)} />
      )}

      {view === AppState.PLAYING && session && currentPlayer && (
        <GameView 
          session={session} 
          onFinish={handleGameEnd} 
          player={currentPlayer} 
        />
      )}

      {view === AppState.RESULTS && currentPlayer && (
        <ResultScreen 
          player={currentPlayer} 
          onHome={() => setView(AppState.LOBBY)} 
        />
      )}
    </div>
  );
};

export default App;
