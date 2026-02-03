
import React from 'react';
import { TASKS, MAP_COORDS, PROMO_IMAGE_URL } from '../constants';
import { Player } from '../types';

interface TreasureMapProps {
  players: Player[];
}

const TreasureMap: React.FC<TreasureMapProps> = ({ players }) => {
  const taskGroups: Record<number, Player[]> = {};
  players.forEach(p => {
    if (!taskGroups[p.currentTaskId]) taskGroups[p.currentTaskId] = [];
    taskGroups[p.currentTaskId].push(p);
  });

  return (
    <div className="relative w-full overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] rounded-2xl border-4 border-[#3d352b] bg-[#1a1a1a]">
      <img 
        src={PROMO_IMAGE_URL} 
        alt="Treasure Trail Promo Board" 
        className="w-full h-auto block"
      />
      
      <div className="absolute top-6 left-6 bg-black/70 backdrop-blur-md p-4 rounded-xl border border-white/10 text-xs hidden md:block shadow-2xl z-20">
        <div className="text-[#ff981a] font-bold mb-1 uppercase tracking-widest text-sm">Real-Time Battle Map</div>
        <div className="text-gray-400 font-serif">Markers indicate current verified tiles for all racers.</div>
      </div>

      {TASKS.map((task) => {
        const coords = MAP_COORDS[task.id];
        if (!coords) return null;
        
        const occupyingPlayers = taskGroups[task.id] || [];
        
        return (
          <div 
            key={task.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group pointer-events-none"
            style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
          >
            <div className={`w-14 h-14 rounded-full border-2 transition-all duration-700
              ${occupyingPlayers.length > 0 
                ? 'bg-yellow-400/10 border-[#ff981a] shadow-[0_0_20px_rgba(255,152,26,0.4)] animate-pulse' 
                : 'bg-transparent border-white/5'}`}>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-wrap justify-center gap-1 pointer-events-auto max-w-[100px]">
              {occupyingPlayers.map(p => (
                <div 
                  key={p.id} 
                  className="w-8 h-8 rounded-full border-2 border-black flex items-center justify-center text-xs font-bold text-white shadow-2xl transition-all hover:scale-150 hover:z-50 cursor-help"
                  style={{ backgroundColor: p.color || '#ff981a', borderColor: p.isFinished ? '#fbbf24' : '#000' }}
                  title={`${p.rsn} - ${task.name}`}
                >
                  {p.rsn.substring(0, 1).toUpperCase()}
                </div>
              ))}
            </div>
            
            <div className="absolute top-16 hidden group-hover:block bg-black/95 text-white p-3 rounded-xl text-xs whitespace-nowrap z-50 border border-[#ff981a] pointer-events-none shadow-2xl">
               <span className="text-[#ff981a] font-bold block mb-1">{task.name}</span>
               <div className="text-gray-400 text-[10px] italic">Players: {occupyingPlayers.length}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TreasureMap;
