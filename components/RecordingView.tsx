import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

interface RecordingViewProps {
  onRecordingComplete: (blob: Blob) => void;
  isProcessing: boolean;
}

const RecordingView: React.FC<RecordingViewProps> = ({ onRecordingComplete, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onRecordingComplete(blob);
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      const startTime = Date.now();
      timerRef.current = window.setInterval(() => {
        setDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
          <Loader2 className="w-16 h-16 text-emerald-600 animate-spin relative z-10" />
        </div>
        <h3 className="mt-8 text-xl font-bold text-slate-800 font-myanmar">အစည်းအဝေးမှတ်တမ်း ပြုစုနေပါသည်</h3>
        <p className="mt-2 text-slate-500 font-myanmar">ခေတ္တစောင့်ဆိုင်းပေးပါ (Processing audio...)</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8 w-full max-w-md mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2 font-myanmar">အသံဖမ်းယူရန်</h2>
        <p className="text-slate-500 font-myanmar">အောက်ပါခလုတ်ကို နှိပ်၍ အစည်းအဝေးစတင်ပါ</p>
      </div>

      <div className="relative group">
        <div className={`absolute inset-0 bg-emerald-400 rounded-full blur-2xl opacity-20 transition-all duration-300 ${isRecording ? 'scale-150 opacity-40' : 'scale-100'}`}></div>
        
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="relative z-10 w-24 h-24 flex items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <Mic className="w-10 h-10" />
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="relative z-10 w-24 h-24 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-400 text-white shadow-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <Square className="w-8 h-8 fill-current" />
          </button>
        )}
      </div>

      <div className="mt-8 font-mono text-3xl font-medium text-slate-700 tabular-nums">
        {formatTime(duration)}
      </div>

      <div className="mt-4 flex items-center space-x-2">
        {isRecording && (
          <span className="flex items-center text-red-500 text-sm font-medium animate-pulse">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
            Recording in progress...
          </span>
        )}
      </div>
    </div>
  );
};

export default RecordingView;
