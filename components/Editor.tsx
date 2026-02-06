
import React, { useState } from 'react';
import { Quiz, QuizFrame, QuizFrameType } from '../types';
import { Plus, Trash2, CheckCircle2, ChevronLeft, Globe, Lock, HelpCircle, CheckSquare, Zap, Star } from 'lucide-react';

interface EditorProps {
  onPublish: (quiz: Quiz) => void;
  onBack: () => void;
}

const Editor: React.FC<EditorProps> = ({ onPublish, onBack }) => {
  const [quizName, setQuizName] = useState('New Awesome Quiz');
  const [frames, setFrames] = useState<QuizFrame[]>([
    { id: '1', type: 'NORMAL', question: '', answers: ['', '', '', ''], correctAnswer: 0 }
  ]);
  const [activeFrameIndex, setActiveFrameIndex] = useState(0);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [isPublic, setIsPublic] = useState(true);

  const addFrame = (type: QuizFrameType) => {
    let answers = ['', '', '', ''];
    if (type === 'TRUE_FALSE') {
      answers = ['TRUE', 'FALSE', '', ''];
    }
    const newFrame: QuizFrame = {
      id: Date.now().toString(),
      type,
      question: '',
      answers,
      correctAnswer: 0
    };
    setFrames([...frames, newFrame]);
    setActiveFrameIndex(frames.length);
    setShowTypeSelector(false);
  };

  const removeFrame = (index: number) => {
    if (frames.length === 1) return;
    const newFrames = frames.filter((_, i) => i !== index);
    setFrames(newFrames);
    setActiveFrameIndex(Math.max(0, index - 1));
  };

  const updateFrame = (data: Partial<QuizFrame>) => {
    const newFrames = [...frames];
    newFrames[activeFrameIndex] = { ...newFrames[activeFrameIndex], ...data };
    setFrames(newFrames);
  };

  const activeFrame = frames[activeFrameIndex];

  const handleFinalPublish = () => {
    onPublish({ id: Date.now().toString(), name: quizName, frames, isPublic });
  };

  const getTypeIcon = (type: QuizFrameType) => {
    switch(type) {
      case 'TRUE_FALSE': return <CheckSquare size={16} />;
      case 'RACE': return <Zap size={16} />;
      case 'POP': return <Star size={16} />;
      default: return <HelpCircle size={16} />;
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-100 font-sans">
      <div className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition">
            <ChevronLeft size={24} />
          </button>
          <input 
            value={quizName} 
            onChange={e => setQuizName(e.target.value)}
            className="text-xl font-bold bg-transparent border-b-2 border-transparent focus:border-blue-500 outline-none px-2 py-1"
            placeholder="Enter quiz title..."
          />
        </div>
        <button 
          onClick={() => setShowPublishModal(true)}
          className="px-8 py-2 bg-blue-600 text-white font-black rounded-lg hover:bg-blue-700 transition shadow-md uppercase tracking-wider"
        >
          Publish
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: List of Frames */}
        <div className="w-72 bg-white border-r flex flex-col shadow-inner relative">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <span className="font-black text-gray-400 text-xs uppercase tracking-widest">Question List</span>
            <button 
              onClick={() => setShowTypeSelector(!showTypeSelector)} 
              className={`p-1.5 rounded-lg transition ${showTypeSelector ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
            >
              <Plus size={20} />
            </button>
          </div>

          {/* Type Selector Dropdown */}
          {showTypeSelector && (
            <div className="absolute top-14 left-4 right-4 bg-white border-2 border-blue-500 rounded-2xl shadow-2xl z-50 p-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
              <button onClick={() => addFrame('TRUE_FALSE')} className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 rounded-xl transition text-sm font-bold text-gray-700">
                <CheckSquare size={18} className="text-blue-500" /> FALSE OR TRUE
              </button>
              <button onClick={() => addFrame('NORMAL')} className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 rounded-xl transition text-sm font-bold text-gray-700">
                <HelpCircle size={18} className="text-gray-500" /> NORMAL QUIZ
              </button>
              <button onClick={() => addFrame('RACE')} className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 rounded-xl transition text-sm font-bold text-gray-700">
                <Zap size={18} className="text-yellow-500" /> RACE QUIZ
              </button>
              <button onClick={() => addFrame('POP')} className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 rounded-xl transition text-sm font-bold text-gray-700">
                <Star size={18} className="text-purple-500" /> POP QUIZ
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {frames.map((f, i) => (
              <div 
                key={f.id}
                onClick={() => setActiveFrameIndex(i)}
                className={`p-3 cursor-pointer rounded-xl flex items-center gap-3 transition-all ${activeFrameIndex === i ? 'bg-blue-600 text-white shadow-lg scale-[1.02]' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                <div className={`w-6 h-6 flex items-center justify-center rounded-lg text-xs font-black ${activeFrameIndex === i ? 'bg-white text-blue-600' : 'bg-gray-200'}`}>{i + 1}</div>
                <div className="flex-1 flex flex-col min-w-0">
                  <div className="truncate text-sm font-bold">{f.question || 'New Question'}</div>
                  <div className={`text-[10px] uppercase font-black flex items-center gap-1 ${activeFrameIndex === i ? 'text-blue-200' : 'text-gray-400'}`}>
                    {getTypeIcon(f.type)} {f.type.replace('_', ' ')}
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); removeFrame(i); }}
                  className={`hover:text-red-400 ${activeFrameIndex === i ? 'text-blue-200' : 'text-gray-300'}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Main Area: Editor */}
        <div className="flex-1 p-12 overflow-y-auto bg-[#f2f2f2]">
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="bg-white p-8 rounded-3xl shadow-xl border-4 border-white text-center">
              <div className="mb-4">
                 <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{activeFrame.type.replace('_', ' ')}</span>
              </div>
              <textarea 
                value={activeFrame.question}
                onChange={e => updateFrame({ question: e.target.value })}
                placeholder="Start typing your question..."
                className="w-full text-3xl font-black text-center p-6 bg-gray-50 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none resize-none min-h-[160px]"
              />
            </div>

            <div className={`grid gap-6 ${activeFrame.type === 'TRUE_FALSE' ? 'grid-cols-2' : 'grid-cols-2'}`}>
              {[
                { color: 'bg-red-500', label: 'Red' },
                { color: 'bg-yellow-400', label: 'Yellow' },
                { color: 'bg-blue-500', label: 'Blue' },
                { color: 'bg-green-500', label: 'Green' }
              ].map((c, i) => {
                // For TRUE_FALSE, only show first 2
                if (activeFrame.type === 'TRUE_FALSE' && i > 1) return null;

                return (
                  <div key={i} className={`group relative p-6 rounded-2xl border-4 flex items-center gap-4 transition-all duration-300 ${activeFrame.correctAnswer === i ? 'border-green-400 bg-white scale-[1.03] shadow-2xl' : 'bg-white border-white shadow-md'}`}>
                    <button
                      onClick={() => updateFrame({ correctAnswer: i })}
                      className={`w-12 h-12 rounded-full border-4 flex items-center justify-center transition-colors ${activeFrame.correctAnswer === i ? 'bg-green-500 border-green-500 text-white' : 'bg-gray-100 border-gray-200 text-transparent hover:border-green-200'}`}
                    >
                      <CheckCircle2 size={24} />
                    </button>
                    <div className={`w-3 h-16 rounded-full ${c.color} shadow-sm`}></div>
                    <input 
                      value={activeFrame.answers[i]}
                      readOnly={activeFrame.type === 'TRUE_FALSE'}
                      onChange={e => {
                        const newAns = [...activeFrame.answers];
                        newAns[i] = e.target.value;
                        updateFrame({ answers: newAns });
                      }}
                      placeholder={activeFrame.type === 'TRUE_FALSE' ? (i === 0 ? 'TRUE' : 'FALSE') : `Answer ${i + 1} (${c.label})`}
                      className={`flex-1 text-xl font-bold bg-transparent border-b-2 border-transparent focus:border-gray-200 outline-none py-2 ${activeFrame.type === 'TRUE_FALSE' ? 'cursor-default' : ''}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] p-12 max-w-md w-full shadow-2xl space-y-8 animate-in zoom-in duration-300">
            <h2 className="text-4xl font-black text-gray-900 text-center italic uppercase tracking-tighter">Ready to Publish?</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Quiz Name</label>
                <input 
                  value={quizName}
                  onChange={e => setQuizName(e.target.value)}
                  className="w-full text-2xl font-bold p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsPublic(true)}
                  className={`flex-1 p-6 rounded-3xl border-4 flex flex-col items-center gap-2 transition ${isPublic ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white opacity-50'}`}
                >
                  <Globe size={32} className={isPublic ? 'text-blue-500' : 'text-gray-400'} />
                  <span className="font-black text-xs uppercase">Public</span>
                </button>
                <button 
                  onClick={() => setIsPublic(false)}
                  className={`flex-1 p-6 rounded-3xl border-4 flex flex-col items-center gap-2 transition ${!isPublic ? 'border-red-500 bg-red-50' : 'border-gray-100 bg-white opacity-50'}`}
                >
                  <Lock size={32} className={!isPublic ? 'text-red-500' : 'text-gray-400'} />
                  <span className="font-black text-xs uppercase">Private</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={handleFinalPublish}
                className="w-full py-5 bg-blue-600 text-white font-black text-xl rounded-2xl hover:bg-blue-700 transition shadow-xl"
              >
                DONE
              </button>
              <button 
                onClick={() => setShowPublishModal(false)}
                className="w-full py-3 text-gray-400 font-bold hover:text-gray-600 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
