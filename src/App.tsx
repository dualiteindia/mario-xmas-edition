import React from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Snowflake, Gift } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-[#5C94FC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Retro Background Pattern (CSS Grid lines) */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(#fff 2px, transparent 2px), linear-gradient(90deg, #fff 2px, transparent 2px)',
             backgroundSize: '40px 40px'
           }}>
      </div>

      {/* Decorative Floor */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#b91c1c] border-t-8 border-[#fbbf24] pattern-bricks"></div>

      {/* Floating Decor */}
      <div className="absolute top-10 left-10 text-white opacity-40 animate-bounce delay-700"><Snowflake size={48} /></div>
      <div className="absolute top-20 right-20 text-white opacity-40 animate-bounce"><Snowflake size={64} /></div>
      <div className="absolute bottom-32 left-20 text-white opacity-60 animate-pulse"><Gift size={50} /></div>

      <header className="mb-8 text-center z-10 relative">
        <div className="inline-block bg-[#b91c1c] border-4 border-white p-4 shadow-[8px_8px_0_0_rgba(0,0,0,0.5)] transform -rotate-1">
          <h1 className="text-2xl md:text-4xl text-white pixel-text-shadow leading-tight">
            SUPER MARIO <br/>
            <span className="text-[#00ff00]">CHRISTMAS</span>
          </h1>
        </div>
        <div className="mt-4 flex justify-center gap-4 text-[10px] text-white pixel-text-shadow">
          <span className="bg-black/40 px-2 py-1 rounded">WORLD 1-1</span>
          <span className="bg-black/40 px-2 py-1 rounded">TIME ∞</span>
        </div>
      </header>

      <main className="z-10 w-full max-w-[840px]">
        <GameCanvas />
      </main>

      <footer className="mt-12 text-white text-[10px] text-center z-10 opacity-80 pixel-text-shadow">
        <p className="mb-2">© 1985-2025 NINTENDO FAN TRIBUTE</p>
        <p>MADE WITH HTML5 CANVAS & REACT</p>
      </footer>
    </div>
  );
}

export default App;
