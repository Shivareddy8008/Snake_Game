import React, { useState, useRef } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Track } from './types';
import { motion } from 'motion/react';
import { Music, Upload, Plus } from 'lucide-react';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Cyber Pulse',
    artist: 'NEON_VOYAGER',
    coverUrl: 'https://picsum.photos/seed/cyberpulse/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    accentColor: '#00f3ff',
  },
  {
    id: '2',
    title: 'Midnight Grid',
    artist: 'SYNTH_LORD',
    coverUrl: 'https://picsum.photos/seed/midnightgrid/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    accentColor: '#bc13fe',
  },
  {
    id: '3',
    title: 'Synth Wave',
    artist: 'RAD_KID_84',
    coverUrl: 'https://picsum.photos/seed/synthwave/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    accentColor: '#ff0055',
  },
];

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(DUMMY_TRACKS);
  const [currentTrack, setCurrentTrack] = useState<Track>(DUMMY_TRACKS[0]);
  const [score, setScore] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const colors = ['#00f3ff', '#bc13fe', '#ff0055', '#39ff14', '#ffff33'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const newTrack: Track = {
        id: Math.random().toString(36).substr(2, 9),
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: "LOCAL_USER",
        coverUrl: `https://picsum.photos/seed/${file.name}/400/400`,
        audioUrl: URL.createObjectURL(file),
        accentColor: randomColor,
      };

      setTracks(prev => [...prev, newTrack]);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white overflow-hidden flex flex-col p-6 gap-6 relative font-sans">
      {/* Background Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-900/20 rounded-full blur-[120px]" />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] rounded-full blur-[100px] transition-colors duration-1000 opacity-20"
          style={{ backgroundColor: currentTrack.accentColor }}
        />
      </div>

      {/* Header - Glass Bar */}
      <header className="relative z-10 glass px-8 py-4 rounded-2xl flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]"></div>
          <h1 className="text-2xl font-bold tracking-tight text-white uppercase italic">
            Neon<span className="text-cyan-400 font-light">Serpent</span>
          </h1>
        </div>

        <div className="flex gap-12">
          <div className="text-center">
            <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] mb-1">SCORE</p>
            <p className="text-xl text-cyan-400 font-mono tracking-tighter">{score.toString().padStart(4, '0')}</p>
          </div>
          <div className="text-center hidden sm:block">
            <p className="text-[10px] text-white/50 uppercase tracking-[0.2em] mb-1">LEVEL</p>
            <p className="text-xl text-pink-400 font-mono tracking-tighter">0{Math.floor(score / 100) + 1}</p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex gap-6 overflow-hidden">
        {/* Left Sidebar - Track List Insight */}
        <aside className="w-[280px] glass rounded-3xl p-6 hidden lg:flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest">Active Resonance</h2>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors group"
              title="Upload Track"
            >
              <Plus className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="audio/*" 
              className="hidden" 
            />
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {tracks.map(track => (
              <div 
                key={track.id}
                className={`flex items-center gap-4 group cursor-pointer transition-all ${currentTrack.id === track.id ? 'opacity-100' : 'opacity-40 hover:opacity-100'}`}
              >
                <div 
                  className="w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center text-black font-bold text-xs"
                  style={{ backgroundColor: track.accentColor }}
                >
                  {track.title.substring(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${currentTrack.id === track.id ? 'text-cyan-400' : 'text-white'}`}>
                    {track.title}
                  </p>
                  <p className="text-[11px] text-white/40 uppercase tracking-wider truncate">{track.artist}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto p-4 bg-white/5 rounded-xl border border-white/5 text-[11px] text-white/50 leading-relaxed italic flex items-center gap-3">
            <Upload className="w-4 h-4 text-cyan-400/50 flex-shrink-0" />
            <span>Drop your frequencies here. WASD to navigate.</span>
          </div>
        </aside>

        {/* Center - Game Stage */}
        <main className="flex-1 glass rounded-3xl relative overflow-hidden flex flex-col items-center justify-center p-4">
          <SnakeGame 
            accentColor={currentTrack.accentColor} 
            onScoreChange={setScore} 
          />
          <div className="absolute top-4 right-6">
            <span className="font-mono text-[10px] text-cyan-400/60 uppercase tracking-widest">Engine v2.0.4-beta</span>
          </div>
        </main>

        {/* Right Sidebar - Metrics & Visualizer */}
        <aside className="w-[280px] glass rounded-3xl p-6 hidden xl:flex flex-col justify-between">
          <div className="space-y-8">
            <div>
              <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">Phase Matrix</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                  <p className="text-[10px] text-white/30 uppercase mb-1">Speed</p>
                  <p className="text-lg text-white font-mono">{(score / 100 + 1).toFixed(1)}x</p>
                </div>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                  <p className="text-[10px] text-white/30 uppercase mb-1">Rank</p>
                  <p className="text-lg text-white font-mono">#{Math.floor(score/50)}</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">Frequency Map</h2>
              <div className="flex items-end gap-1 h-24">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      height: [
                        '20%', 
                        `${Math.random() * 80 + 20}%`, 
                        '40%', 
                        `${Math.random() * 60 + 40}%`, 
                        '20%'
                      ] 
                    }}
                    transition={{ repeat: Infinity, duration: 1 + i * 0.2 }}
                    className="flex-1 rounded-full opacity-60 shadow-[0_0_10px_currentColor]"
                    style={{ backgroundColor: currentTrack.accentColor, color: currentTrack.accentColor }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
             <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 mb-2 font-mono">SYSTEM_LOG</p>
                <p className="text-[9px] text-cyan-400/80 font-mono tracking-tighter uppercase animate-pulse">
                  {score > 0 ? `Score increase detected: ${score}` : 'Waiting for user input...'}
                </p>
             </div>
          </div>
        </aside>
      </div>

      {/* Bottom Bar - Music & Global Controls */}
      <footer className="h-28 glass rounded-3xl px-8 flex items-center justify-between border-t border-white/10 relative z-10">
        <MusicPlayer 
          tracks={tracks} 
          onTrackChange={setCurrentTrack} 
        />
      </footer>
    </div>
  );
}
