import React, { useState, useEffect, useRef } from 'react';
import { Message, Speaker, Scenario } from '../types';
import { generateSpeech, decodeAudio, transcribeAudio } from '../services/geminiService';

interface Props {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  scenario: Scenario;
  onExit: () => void;
}

const ChatInterface: React.FC<Props> = ({ messages, onSendMessage, isLoading, scenario, onExit }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Audio Recording Setup
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Determine supported mimeType
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        // Cleanup stream tracks
        stream.getTracks().forEach(track => track.stop());

        if (audioBlob.size === 0) return;

        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64String = (reader.result as string).split(',')[1];
            const text = await transcribeAudio(base64String, mimeType);
            if (text) {
              setInputText((prev) => {
                const prefix = prev.trim() ? prev.trim() + ' ' : '';
                return prefix + text;
              });
            }
            setIsTranscribing(false);
          };
        } catch (error) {
          console.error("Transcription failed:", error);
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isTranscribing]);

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const playAudio = async (text: string, id: string) => {
    try {
      setPlayingAudioId(id);
      const base64 = await generateSpeech(text);
      const audioUrl = decodeAudio(base64);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => setPlayingAudioId(null);
      audio.onerror = () => setPlayingAudioId(null);
      
      await audio.play();
    } catch (e) {
      console.error("Failed to play audio", e);
      setPlayingAudioId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="p-4 border-b border-hotel-light flex justify-between items-center bg-hotel-navy text-white shadow-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-hotel-gold flex items-center justify-center text-xl">
            {scenario.icon}
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg leading-tight">{scenario.title}</h2>
            <p className="text-xs text-hotel-light opacity-80">{scenario.title_jp}</p>
          </div>
        </div>
        <button 
          onClick={onExit}
          className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition"
        >
          Exit
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-hotel-cream/20">
        <div className="text-center text-sm text-gray-500 my-4 bg-white/80 p-2 rounded-lg inline-block mx-auto shadow-sm">
           Roleplay Started: <strong>{scenario.title}</strong><br/>
           <span className="text-xs">{scenario.description}</span>
        </div>

        {messages.map((msg) => {
          const isUser = msg.speaker === Speaker.USER;
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] md:max-w-[70%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                
                {/* Bubble */}
                <div 
                  className={`p-4 rounded-2xl shadow-sm text-sm md:text-base ${
                    isUser 
                      ? 'bg-hotel-navy text-white rounded-tr-none' 
                      : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  {/* AI Translations (Only for AI messages) */}
                  {!isUser && (
                     <div className="mt-3 pt-3 border-t border-gray-100 space-y-1">
                        <p className="text-xs text-gray-500 flex gap-2">
                           <span className="text-hotel-gold font-bold w-4">JP</span> 
                           {msg.translation_jp}
                        </p>
                        <p className="text-xs text-gray-500 flex gap-2">
                           <span className="text-red-300 font-bold w-4">CN</span> 
                           {msg.translation_cn}
                        </p>
                     </div>
                  )}
                </div>

                {/* Actions (Audio / Feedback Score) */}
                <div className="flex items-center gap-2 mt-1 px-1">
                  {!isUser && (
                    <button 
                        onClick={() => playAudio(msg.text, msg.id)}
                        disabled={playingAudioId === msg.id}
                        className="text-gray-400 hover:text-hotel-gold transition disabled:opacity-50"
                        title="Listen to pronunciation"
                    >
                       {playingAudioId === msg.id ? (
                           <span className="animate-pulse">🔊 Playing...</span>
                       ) : (
                           <span>🔊 Listen</span>
                       )}
                    </button>
                  )}
                  {isUser && msg.feedback && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        msg.feedback.score >= 8 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                        Score: {msg.feedback.score}
                    </span>
                  )}
                </div>

              </div>
            </div>
          );
        })}
        
        {isTranscribing && (
          <div className="flex justify-end">
             <div className="bg-hotel-light/50 text-gray-500 text-xs p-2 rounded-lg rounded-tr-none italic animate-pulse">
                🎤 Transcribing audio...
             </div>
          </div>
        )}

        {isLoading && !isTranscribing && (
          <div className="flex justify-start">
             <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-200 shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-hotel-gold rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-hotel-gold rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-hotel-gold rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-hotel-light">
        <div className="flex items-end gap-2 max-w-4xl mx-auto">
          <button
            onClick={toggleRecording}
            disabled={isTranscribing || isLoading}
            className={`p-3 rounded-full transition-all relative ${
                isRecording 
                ? 'bg-red-500 text-white' 
                : 'bg-hotel-light text-hotel-gray hover:bg-gray-300 disabled:opacity-50'
            }`}
            title={isRecording ? "Stop Recording" : "Start Recording"}
          >
            {isRecording && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full animate-ping"></span>
            )}
            🎤
          </button>
          <div className="flex-1 bg-hotel-cream rounded-2xl border border-transparent focus-within:border-hotel-gold transition-colors p-2">
             <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isRecording ? "Listening..." : "Type your response... (e.g., 'May I have your passport, please?')"}
                disabled={isRecording}
                className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 text-gray-700 placeholder-gray-400 p-1 disabled:opacity-50"
                rows={1}
                style={{ minHeight: '44px' }}
             />
          </div>
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading || isRecording || isTranscribing}
            className="bg-hotel-navy hover:bg-opacity-90 text-white p-3 rounded-full shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
            Tip: Try to use polite "Keigo" or formal English.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;