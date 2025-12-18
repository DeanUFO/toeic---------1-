import React, { useEffect, useState } from 'react';
import { RootItem, GeneratedContent, QuizQuestion, ItemType, FrequencyLevel } from '../types';
import { generateWordContent, generateQuizQuestion, getApiKeyDebugInfo } from '../services/geminiService';
import { ArrowLeft, Book, RefreshCw, CheckCircle, XCircle, HelpCircle, GraduationCap, Bot, Sparkles, ExternalLink, AlertTriangle, Key, Volume2 } from 'lucide-react';

interface WordDetailProps {
  item: RootItem;
  onBack: () => void;
}

const TYPE_LABELS: Record<string, string> = {
  [ItemType.PREFIX]: '字首',
  [ItemType.SUFFIX]: '字尾',
  [ItemType.ROOT]: '字根',
};

const FREQ_LABELS: Record<string, string> = {
  [FrequencyLevel.HIGH]: '高頻',
  [FrequencyLevel.MID]: '中頻',
};

type Tab = 'learn' | 'quiz';

export const WordDetail: React.FC<WordDetailProps> = ({ item, onBack }) => {
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<React.ReactNode | null>(null);
  
  const [activeTab, setActiveTab] = useState<Tab>('learn');

  // Quiz State
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState<boolean>(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await generateWordContent(item.key, item.type, item.meaning);
        if (isMounted) {
          setContent(result);
        }
      } catch (err: any) {
        if (isMounted) {
          console.error("Full error object:", err);
          
          const debugInfo = getApiKeyDebugInfo();

          if (err.message === "MISSING_API_KEY") {
            setError(
              <div className="text-left">
                <p className="font-bold mb-2 text-lg text-red-700">缺少 API Key 設定</p>
                <div className="bg-slate-100 p-3 rounded text-sm text-slate-700 mb-4 border border-slate-300 font-mono">
                  <div className="flex items-center gap-2 mb-1 text-slate-500 font-bold uppercase text-xs">
                    <Key size={12} />
                    Debug Info
                  </div>
                  <div>讀取到的 Key 長度: <strong className="text-red-600">{debugInfo.length}</strong> 字元</div>
                  <div>狀態: <strong>{debugInfo.exists ? '已設定 (但可能包含空白)' : '完全未讀取到'}</strong></div>
                </div>
                
                <p className="text-sm font-semibold mb-1">請檢查最常見的錯誤：</p>
                <ol className="list-decimal list-inside text-sm text-slate-700 space-y-2">
                  <li>
                    <strong>位置錯誤：</strong>請確認 Secret 是加在 <br/>
                    <code className="bg-slate-100 px-1 rounded">Settings &gt; Secrets &gt; Actions &gt; Repository secrets</code><br/>
                    <span className="text-red-600 font-bold">不要</span> 加在 "Environment secrets" 下。
                  </li>
                  <li>
                    <strong>名稱錯誤：</strong>Secret 名稱必須完全等於 <code>API_KEY</code>。
                  </li>
                  <li>
                    <strong>未重新建置：</strong>設定 Key 後，必須去 Actions 頁面手動 <strong>Re-run all jobs</strong>，否則舊的網頁檔不會更新。
                  </li>
                </ol>
              </div>
            );
          } else {
            // Generic error - likely API rejection (400/403/429)
            setError(
              <div className="text-left w-full">
                <p className="font-bold mb-2 text-lg">無法載入 AI 內容</p>
                <div className="bg-amber-50 p-3 rounded text-sm font-mono text-slate-700 mb-4 border border-amber-200 break-all">
                  {err.message || err.toString()}
                </div>
                <div className="text-xs text-slate-500 mb-2">
                  Key 長度: {debugInfo.length} | 前綴: {debugInfo.preview}
                </div>
                <p className="text-sm text-slate-600">可能原因：</p>
                <ul className="list-disc list-inside text-sm text-slate-600 mt-2 space-y-1">
                  <li><strong>Invalid API Key</strong>: Key 複製錯誤。</li>
                  <li><strong>Quota Exceeded</strong>: 超過免費額度。</li>
                  <li><strong>Network Error</strong>: 網路連線不穩。</li>
                </ul>
              </div>
            );
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => { isMounted = false; };
  }, [item]);

  const handleStartQuiz = async () => {
    setActiveTab('quiz');
    setLoadingQuiz(true);
    setQuizQuestion(null);
    setSelectedAnswer(null);
    setShowExplanation(false);
    
    try {
      const q = await generateQuizQuestion(item.key, item.type);
      setQuizQuestion(q);
    } catch (e: any) {
      if (e.message === "MISSING_API_KEY") {
        setError("請先設定 API Key 才能使用測驗功能。");
      } else {
        setError("產生題目失敗: " + (e.message || "未知錯誤"));
      }
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    setShowExplanation(true);
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US'; // English (US)
      utterance.rate = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const generateSearchQuery = () => {
     return `請詳細解釋 TOEIC ${TYPE_LABELS[item.type]} "${item.key}" (${item.meaning}) 的用法、字源故事以及 10 個相關的高頻單字與例句`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4 animate-in fade-in duration-500">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">正在諮詢 Gemini 老師...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white border border-red-200 rounded-xl shadow-sm flex flex-col items-center text-center">
        <AlertTriangle className="text-red-500 mb-4" size={48} />
        <div className="text-slate-800 mb-6 w-full">{error}</div>
        <button 
          onClick={onBack} 
          className="px-6 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
        >
          返回列表
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <button 
        onClick={onBack}
        className="group flex items-center text-slate-500 hover:text-indigo-600 font-medium mb-6 transition-colors"
      >
        <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
        返回列表
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-8 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase backdrop-blur-sm">
              {TYPE_LABELS[item.type] || item.type}
            </span>
            <span className="text-indigo-100 font-mono text-sm">{FREQ_LABELS[item.frequency] || item.frequency}</span>
          </div>
          <h2 className="text-4xl font-bold mb-2">{item.key}</h2>
          <p className="text-xl text-indigo-100 font-light italic">"{item.meaning}"</p>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide mb-3">AI 解析</h3>
          <p className="text-slate-700 leading-relaxed text-lg mb-6">{content?.rootExplanation}</p>
          
          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
             <span className="text-sm font-medium text-slate-500 flex items-center gap-2">
                <ExternalLink size={16} />
                深入研究:
             </span>
             <a
                  href={`https://chatgpt.com/?q=${encodeURIComponent(generateSearchQuery())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors shadow-sm"
                >
                  <Bot size={16} />
                  詢問 ChatGPT
                </a>
                
                <a
                  href="https://gemini.google.com/app"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                      navigator.clipboard.writeText(generateSearchQuery());
                  }}
                  title="點擊開啟並複製查詢詞到剪貼簿"
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors shadow-sm"
                >
                  <Sparkles size={16} />
                  詢問 Gemini
                </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('learn')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all ${activeTab === 'learn' ? 'bg-white shadow-md text-indigo-600 ring-2 ring-indigo-50' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
        >
          <Book size={20} />
          單字學習
        </button>
        <button 
          onClick={handleStartQuiz}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all ${activeTab === 'quiz' ? 'bg-white shadow-md text-amber-600 ring-2 ring-amber-50' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
        >
          <GraduationCap size={20} />
          模擬測驗
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {/* TAB 1: LEARNING */}
        {activeTab === 'learn' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            {content?.words.map((word, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <h4 className="text-2xl font-bold text-slate-800">{word.word}</h4>
                    <button
                      onClick={() => handleSpeak(word.word)}
                      className="text-slate-400 hover:text-indigo-600 transition-colors p-1 rounded-full hover:bg-indigo-50"
                      title="聆聽發音"
                    >
                      <Volume2 size={20} />
                    </button>
                    <span className="text-sm italic text-slate-500 font-serif">{word.partOfSpeech}</span>
                  </div>
                  <span className="text-indigo-600 font-medium">{word.chineseTranslation}</span>
                </div>
                
                <p className="text-slate-600 mb-4">{word.definition}</p>
                
                <div className="bg-slate-50 rounded-lg p-4 border-l-4 border-indigo-400 mb-4 flex gap-3 items-start">
                  <p className="text-slate-700 italic flex-1">"{word.exampleSentence}"</p>
                  <button
                    onClick={() => handleSpeak(word.exampleSentence)}
                    className="text-slate-400 hover:text-indigo-600 transition-colors self-start mt-0.5 shrink-0"
                    title="朗讀例句"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                {/* Individual Word Search Links */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2 items-center justify-end">
                  <span className="text-xs text-slate-400 font-medium mr-1">單字查詢:</span>
                  <a
                    href={`https://chatgpt.com/?q=${encodeURIComponent("請詳細解釋 TOEIC 單字: " + word.word + " 的意思、用法及例句")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    <Bot size={14} />
                    ChatGPT
                  </a>
                  
                  <a
                    href="https://gemini.google.com/app"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                        navigator.clipboard.writeText(`請詳細解釋 TOEIC 單字: ${word.word} 的意思、用法及例句`);
                    }}
                    title="點擊開啟並複製查詢詞到剪貼簿"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    <Sparkles size={14} />
                    Gemini
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: QUIZ */}
        {activeTab === 'quiz' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 h-full animate-in fade-in slide-in-from-bottom-2">
            {loadingQuiz ? (
              <div className="flex flex-col items-center justify-center h-full py-12">
                 <RefreshCw className="animate-spin text-amber-500 mb-4" size={32} />
                 <p className="text-slate-500">正在為您產生題目...</p>
              </div>
            ) : quizQuestion ? (
              <div>
                <div className="mb-6">
                   <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold mb-3">TOEIC Part 5 題型</span>
                   <p className="text-xl font-medium text-slate-800 leading-relaxed">{quizQuestion.question}</p>
                </div>

                <div className="space-y-3 mb-8">
                  {quizQuestion.options.map((option, idx) => {
                    let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center ";
                    if (selectedAnswer === null) {
                      btnClass += "border-slate-200 hover:border-amber-400 hover:bg-amber-50 cursor-pointer";
                    } else {
                      if (idx === quizQuestion.correctAnswerIndex) {
                        btnClass += "border-green-500 bg-green-50 text-green-800";
                      } else if (idx === selectedAnswer && idx !== quizQuestion.correctAnswerIndex) {
                        btnClass += "border-red-400 bg-red-50 text-red-800";
                      } else {
                        btnClass += "border-slate-100 text-slate-400 opacity-50";
                      }
                    }

                    return (
                      <button 
                        key={idx} 
                        onClick={() => handleAnswer(idx)}
                        disabled={selectedAnswer !== null}
                        className={btnClass}
                      >
                        <span className="font-semibold">{String.fromCharCode(65 + idx)}. {option}</span>
                        {selectedAnswer !== null && idx === quizQuestion.correctAnswerIndex && <CheckCircle size={20} className="text-green-600"/>}
                        {selectedAnswer !== null && idx === selectedAnswer && idx !== quizQuestion.correctAnswerIndex && <XCircle size={20} className="text-red-500"/>}
                      </button>
                    );
                  })}
                </div>

                {showExplanation && (
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 mb-2 text-blue-800 font-bold">
                      <HelpCircle size={18} />
                      <span>解析</span>
                    </div>
                    <p className="text-blue-900">{quizQuestion.explanation}</p>
                    
                    <button 
                      onClick={handleStartQuiz} 
                      className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors w-full sm:w-auto"
                    >
                      下一題
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-red-500">無法載入測驗。</p>
                <button onClick={handleStartQuiz} className="mt-4 text-indigo-600 underline">重試</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};