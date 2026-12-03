import React, { useState, useEffect } from 'react';
import { Phone, Video, Mic, MicOff, VideoOff, PhoneOff, Volume2 } from 'lucide-react';

interface CallModalProps {
  recipientName: string;
  recipientAvatar: string;
  type: 'audio' | 'video';
  onEndCall: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  recipientName,
  recipientAvatar,
  type,
  onEndCall
}) => {
  const [callState, setCallState] = useState<'ringing' | 'connected'>('ringing');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCallState('connected');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let interval: any;
    if (callState === 'connected') {
      interval = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-between p-8 text-white select-none">
      {/* Top Header */}
      <div className="flex flex-col items-center space-y-2 pt-8">
        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium uppercase tracking-wider text-emerald-400">
          Encrypted WebRTC {type === 'video' ? 'Video' : 'Voice'} Call
        </span>
        <h2 className="text-2xl font-bold">{recipientName}</h2>
        <p className="text-sm text-zinc-400">
          {callState === 'ringing' ? 'Calling...' : formatDuration(seconds)}
        </p>
      </div>

      {/* Main Avatar / Video Area */}
      <div className="my-auto relative flex flex-col items-center justify-center">
        {type === 'video' && callState === 'connected' && !isVideoOff ? (
          <div className="w-80 h-96 sm:w-96 sm:h-[480px] bg-[#18252D] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative flex items-center justify-center">
            <img src={recipientAvatar} alt={recipientName} className="w-full h-full object-cover opacity-80" />
            <div className="absolute bottom-4 right-4 w-28 h-36 bg-black/60 rounded-2xl border border-white/20 overflow-hidden flex items-center justify-center">
              <span className="text-xs text-zinc-300">You (Camera)</span>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-[#25D366] shadow-2xl shadow-[#25D366]/20">
              <img src={recipientAvatar} alt={recipientName} className="w-full h-full object-cover" />
            </div>
            {callState === 'ringing' && (
              <span className="absolute inset-0 rounded-full border-4 border-[#25D366] animate-ping opacity-50" />
            )}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex items-center space-x-6 pb-6">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        {type === 'video' && (
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </button>
        )}

        <button
          onClick={onEndCall}
          className="p-5 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 transition-transform hover:scale-105"
        >
          <PhoneOff className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
};
