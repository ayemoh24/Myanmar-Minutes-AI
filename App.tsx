import React, { useState } from 'react';
import { AppState, MeetingData } from './types';
import RecordingView from './components/RecordingView';
import ResultView from './components/ResultView';
import { generateMeetingMinutes } from './services/geminiService';
import { Bot, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [meetingData, setMeetingData] = useState<MeetingData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecordingComplete = async (blob: Blob) => {
    setAppState(AppState.PROCESSING);
    setError(null);
    try {
      const data = await generateMeetingMinutes(blob);
      setMeetingData(data);
      setAppState(AppState.COMPLETED);
    } catch (err) {
      console.error(err);
      setError("Sorry, we couldn't process the audio. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setMeetingData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-600 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tight">Myanmar Minutes AI</h1>
          </div>
          <div className="text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start py-12 px-4">
        
        {appState === AppState.IDLE && (
          <div className="text-center mb-12 max-w-2xl animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-4 rounded-2xl shadow-sm inline-block mb-6">
              <Bot className="w-12 h-12 text-emerald-600" />
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 font-myanmar leading-tight">
              အစည်းအဝေးမှတ်တမ်းများကို <br/> <span className="text-emerald-600">အလိုအလျောက်</span> ပြုစုပါ
            </h1>
            <p className="text-lg text-slate-600 font-myanmar">
              မြန်မာဘာသာစကားဖြင့် ပြောကြားသော အစည်းအဝေးများကို အသံဖမ်းယူပြီး စာသားနှင့် အနှစ်ချုပ်မှတ်တမ်းများ ချက်ချင်းရယူလိုက်ပါ။
            </p>
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="w-full max-w-md bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-center text-red-700 animate-in shake">
            <p>{error}</p>
            <button 
              onClick={handleReset}
              className="mt-3 text-sm font-semibold underline hover:text-red-800"
            >
              Try Again
            </button>
          </div>
        )}

        {(appState === AppState.IDLE || appState === AppState.RECORDING || appState === AppState.PROCESSING) && (
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <RecordingView 
              onRecordingComplete={handleRecordingComplete} 
              isProcessing={appState === AppState.PROCESSING} 
            />
          </div>
        )}

        {appState === AppState.COMPLETED && meetingData && (
          <ResultView 
            data={meetingData} 
            onReset={handleReset} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Myanmar Minutes AI</p>
      </footer>
    </div>
  );
};

export default App;
