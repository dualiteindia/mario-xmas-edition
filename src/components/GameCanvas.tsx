import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../game/constants';
import { Play, RotateCcw, Maximize, Minimize, Trophy, Coins, Heart } from 'lucide-react';

export const GameCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [stats, setStats] = useState({ score: 0, coins: 0, highScore: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(canvasRef.current);
      engineRef.current.onGameOver = (score, coins, highScore) => {
          setStats({ score, coins, highScore });
          setGameState('gameover');
          if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
              setIsFullscreen(false);
          }
      };
    }
    
    // Fullscreen change listener
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    
    return () => {
        engineRef.current?.stop();
        document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  const toggleFullscreen = async () => {
      if (!containerRef.current) return;
      
      if (!document.fullscreenElement) {
          try {
              await containerRef.current.requestFullscreen();
          } catch (err) {
              console.error(err);
          }
      } else {
          document.exitFullscreen();
      }
  };

  const startGame = () => {
    if (engineRef.current) {
        if (gameState === 'gameover') {
             // Re-initialize engine for fresh start
             engineRef.current = new GameEngine(canvasRef.current!);
             engineRef.current.onGameOver = (score, coins, highScore) => {
                setStats({ score, coins, highScore });
                setGameState('gameover');
                if (document.fullscreenElement) document.exitFullscreen();
             };
        }
        engineRef.current.start();
        setGameState('playing');
        canvasRef.current?.focus();
    }
  };

  return (
    <div 
        ref={containerRef}
        className={`relative group mx-auto bg-black border-8 border-white shadow-[12px_12px_0_0_rgba(0,0,0,0.4)] ${isFullscreen ? 'flex items-center justify-center' : ''}`}
        style={{ width: isFullscreen ? '100%' : 'fit-content' }}
    >
      <canvas
        ref={canvasRef}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        className="block cursor-none bg-[#5c94fc]"
        style={{ 
            imageRendering: 'pixelated', 
            width: isFullscreen ? '100vh' : '100%',
            height: isFullscreen ? '100vh' : 'auto',
            aspectRatio: `${SCREEN_WIDTH}/${SCREEN_HEIGHT}`,
            maxWidth: '100%'
        }}
        tabIndex={0}
      />
      
      {/* Fullscreen Toggle Button (Visible on hover or when paused) */}
      <button 
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2 rounded border-2 border-white z-50 transition-opacity opacity-0 group-hover:opacity-100"
        title="Toggle Fullscreen"
      >
        {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
      </button>

      {/* --- MAIN MENU --- */}
      {gameState === 'menu' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-40">
          <div className="nes-container text-center max-w-md animate-fade-in">
            <h2 className="text-[#E70012] text-xl mb-6 pixel-text-shadow">MERRY CHRISTMAS!</h2>
            
            <div className="text-white text-[10px] space-y-4 mb-8 leading-loose">
              <p>BOWSER STOLE THE PRESENTS!</p>
              <p>HELP SANTA MARIO GET THEM BACK.</p>
              
              <div className="flex justify-center gap-8 mt-6 text-[#fbbf24]">
                <div className="flex flex-col items-center">
                    <span className="mb-2">MOVE</span>
                    <div className="flex gap-1">
                        <div className="w-6 h-6 border border-white flex items-center justify-center">←</div>
                        <div className="w-6 h-6 border border-white flex items-center justify-center">→</div>
                    </div>
                </div>
                <div className="flex flex-col items-center">
                    <span className="mb-2">JUMP</span>
                    <div className="w-16 h-6 border border-white flex items-center justify-center text-[8px]">SPACE</div>
                </div>
              </div>
            </div>

            <button 
              onClick={startGame}
              className="nes-btn nes-btn-success w-full flex items-center justify-center gap-3"
            >
              <Play size={16} /> START GAME
            </button>
          </div>
        </div>
      )}

      {/* --- GAME OVER SCREEN --- */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50">
          <div className="nes-container text-center min-w-[320px] border-[#E70012]">
            <h2 className="text-3xl text-white mb-8 pixel-text-shadow">GAME OVER</h2>
            
            <div className="space-y-4 mb-8">
                {/* Score Row */}
                <div className="flex justify-between items-center text-white text-xs border-b-2 border-gray-800 pb-2">
                    <span className="text-gray-400">SCORE</span>
                    <span className="text-[#fbbf24]">{stats.score.toString().padStart(6, '0')}</span>
                </div>
                
                {/* Coins Row */}
                <div className="flex justify-between items-center text-white text-xs border-b-2 border-gray-800 pb-2">
                    <span className="text-gray-400">COINS</span>
                    <div className="flex items-center gap-2">
                        <Coins size={12} className="text-[#fbbf24]" />
                        <span>{stats.coins}</span>
                    </div>
                </div>

                {/* High Score Row */}
                <div className="flex justify-between items-center text-[#00ff00] text-xs pt-2">
                    <div className="flex items-center gap-2">
                        <Trophy size={12} />
                        <span>BEST</span>
                    </div>
                    <span>{stats.highScore.toString().padStart(6, '0')}</span>
                </div>
            </div>

            <button 
              onClick={startGame}
              className="nes-btn nes-btn-primary w-full flex items-center justify-center gap-3"
            >
              <RotateCcw size={16} /> TRY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
