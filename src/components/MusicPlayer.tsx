import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { Track } from '../types';

interface MusicPlayerProps {
  tracks: Track[];
  onTrackChange: (track: Track) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ tracks, onTrackChange }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [volume, setVolume] = useState(0.7);
  
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    onTrackChange(currentTrack);
  }, [currentTrackIndex, onTrackChange, currentTrack]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log('Audio play failed', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setProgress(0);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleNext);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleNext);
    };
  }, []);

  return (
    <div className="w-full h-full flex items-center justify-between gap-12">
      {/* Track Info Section */}
      <div className="flex items-center gap-5 w-1/3 min-w-0">
        <motion.div 
          key={currentTrack.id}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-bold shadow-lg shadow-black/20 overflow-hidden group"
        >
          <img 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div 
             className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity" 
             style={{ backgroundColor: currentTrack.accentColor }} 
          />
          <span className="absolute text-xs tracking-tighter mix-blend-overlay uppercase">{currentTrack.title.substring(0, 2)}</span>
        </motion.div>

        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTrack.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-0.5"
            >
              <h3 className="text-sm font-bold text-white whitespace-nowrap truncate tracking-tight">{currentTrack.title}</h3>
              <p className="text-[11px] text-white/40 font-mono tracking-widest uppercase truncate">{currentTrack.artist}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Primary Controls & Progress */}
      <div className="flex flex-col items-center gap-3 w-1/3 flex-shrink-0">
        <div className="flex items-center gap-8">
          <button 
            onClick={handlePrev}
            className="text-white/40 hover:text-white transition-colors active:scale-90"
          >
            <SkipBack className="w-6 h-6" />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-white text-slate-950 flex items-center justify-center hover:scale-105 transition-transform shadow-xl shadow-white/20 active:scale-95"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
          </button>

          <button 
            onClick={handleNext}
            className="text-white/40 hover:text-white transition-colors active:scale-90"
          >
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center gap-3 w-full">
          <span className="text-[10px] text-white/30 font-mono tracking-tighter">
            {Math.floor(audioRef.current?.currentTime || 0).toString().padStart(2, '0')}:{(Math.floor((audioRef.current?.currentTime || 0) % 60)).toString().padStart(2, '0')}
          </span>
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              className="h-full bg-gradient-to-r from-cyan-400 to-pink-500"
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', damping: 20 }}
            />
          </div>
          <span className="text-[10px] text-white/30 font-mono tracking-tighter">
            {Math.floor(audioRef.current?.duration || 0).toString().padStart(2, '0')}:{(Math.floor((audioRef.current?.duration || 0) % 60)).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Secondary Controls (Volume) */}
      <div className="w-1/3 flex justify-end items-center gap-6 group">
        <div className="flex items-center gap-3">
          <Volume2 className="h-5 w-5 text-white/40 group-hover:text-cyan-400 transition-colors" />
          <div className="w-24 h-1 bg-white/10 rounded-full relative overflow-hidden group-hover:bg-white/20 cursor-pointer">
             <input 
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
             />
            <div 
              className="h-full bg-white/60 transition-all duration-300"
              style={{ width: `${volume * 100}%` }}
            />
          </div>
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.audioUrl}
        onEnded={handleNext}
      />
    </div>
  );
};
