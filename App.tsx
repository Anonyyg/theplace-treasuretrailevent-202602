
import React, { useState, useEffect, useCallback } from 'react';
import { Player, Leader, Task, Validation } from './types';
import { TASKS, WISE_OLD_MAN_URL, RANK_COLORS, EVENT_DETAILS } from './constants';
import TreasureMap from './components/TreasureMap';
import LeaderPanel from './components/LeaderPanel';

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentLeader, setCurrentLeader] = useState<Leader | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'admin' | 'rules'>('map');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncUrl, setSyncUrl] = useState<string>(localStorage.getItem('osrs_sheet_sync_url') || '');

  // Load initial local data
  useEffect(() => {
    const savedPlayers = localStorage.getItem('osrs_treasure_trail_players');
    if (savedPlayers) {
      try {
        setPlayers(JSON.parse(savedPlayers));
      } catch (e) {
        console.error("Failed to load players", e);
      }
    }

    const savedLeader = sessionStorage.getItem('osrs_treasure_trail_leader');
    if (savedLeader) {
      try {
        setCurrentLeader(JSON.parse(savedLeader));
      } catch (e) {
        console.error("Failed to load leader", e);
      }
    }
  }, []);

  // Sync with Spreadsheet: Pull
  const pullFromSheet = useCallback(async (url: string) => {
    if (!url) return;
    setIsSyncing(true);
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (Array.isArray(data)) {
        setPlayers(data);
        localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(data));
      }
    } catch (error) {
      console.error("Sheet Pull Error:", error);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Sync with Spreadsheet: Push
  const pushToSheet = useCallback(async (url: string, data: Player[]) => {
    if (!url || data.length === 0) return;
    setIsSyncing(true);
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors', // Apps Script requires no-cors for simple posts
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error("Sheet Push Error:", error);
    } finally {
      // Small delay to prevent flickering UI
      setTimeout(() => setIsSyncing(false), 800);
    }
  }, []);

  // Initial pull on mount if URL exists
  useEffect(() => {
    if (syncUrl) {
      pullFromSheet(syncUrl);
    }
  }, [syncUrl, pullFromSheet]);

  const handleAddPlayer = (rsn: string) => {
    const exists = players.find(p => p.rsn.toLowerCase() === rsn.toLowerCase());
    if (exists) {
      alert("Player already exists!");
      return;
    }

    const newPlayer: Player = {
      id: crypto.randomUUID(),
      rsn,
      currentTaskId: 0,
      validations: {
        0: { leaderName: "System", timestamp: Date.now(), dateTime: new Date().toISOString() }
      },
      isFinished: false,
      color: RANK_COLORS[5].value
    };

    const updatedPlayers = [...players, newPlayer];
    setPlayers(updatedPlayers);
    localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(updatedPlayers));
    if (syncUrl) pushToSheet(syncUrl, updatedPlayers);
  };

  const handleValidate = (playerId: string, taskId: number, leaderName: string, dateTime: string, screenshotUrl: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        const newValidations = {
          ...p.validations,
          [taskId]: { leaderName, timestamp: Date.now(), dateTime, screenshotUrl }
        };
        const isFinished = taskId === TASKS.length - 1;
        return { ...p, currentTaskId: taskId, validations: newValidations, isFinished };
      }
      return p;
    });
    setPlayers(updatedPlayers);
    localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(updatedPlayers));
    if (syncUrl) pushToSheet(syncUrl, updatedPlayers);
  };

  const handleSetTask = (playerId: string, taskId: number) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { ...p, currentTaskId: taskId, isFinished: taskId === TASKS.length - 1 };
      }
      return p;
    });
    setPlayers(updatedPlayers);
    localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(updatedPlayers));
    if (syncUrl) pushToSheet(syncUrl, updatedPlayers);
  };

  const handleSetColor = (playerId: string, color: string) => {
    const updatedPlayers = players.map(p => p.id === playerId ? { ...p, color } : p);
    setPlayers(updatedPlayers);
    localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(updatedPlayers));
    if (syncUrl) pushToSheet(syncUrl, updatedPlayers);
  };

  const handleDeletePlayer = (playerId: string) => {
    const updatedPlayers = players.filter(p => p.id !== playerId);
    setPlayers(updatedPlayers);
    localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(updatedPlayers));
    if (syncUrl) pushToSheet(syncUrl, updatedPlayers);
  };

  const handleSetSyncUrl = (url: string) => {
    setSyncUrl(url);
    localStorage.setItem('osrs_sheet_sync_url', url);
    if (url) pullFromSheet(url);
  };

  const handleImportData = (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data)) {
        setPlayers(data);
        localStorage.setItem('osrs_treasure_trail_players', JSON.stringify(data));
        if (syncUrl) pushToSheet(syncUrl, data);
        alert("Local data updated!");
      }
    } catch (e) {
      alert("Invalid JSON format!");
    }
  };

  const handleLeaderLogin = (leader: Leader) => {
    setCurrentLeader(leader);
    sessionStorage.setItem('osrs_treasure_trail_leader', JSON.stringify(leader));
  };

  const handleLeaderLogout = () => {
    setCurrentLeader(null);
    sessionStorage.removeItem('osrs_treasure_trail_leader');
  };

  const sortedPlayers = [...players].sort((a, b) => {
    if (b.currentTaskId !== a.currentTaskId) return b.currentTaskId - a.currentTaskId;
    const aTime = a.validations[a.currentTaskId]?.timestamp || 0;
    const bTime = b.validations[b.currentTaskId]?.timestamp || 0;
    return aTime - bTime;
  });

  const goldLane = sortedPlayers.slice(0, 1);
  const silverLane = sortedPlayers.slice(1, 2);
  const bronzeLane = sortedPlayers.slice(2, 3);
  const restLane = sortedPlayers.slice(3);

  return (
    <div className="min-h-screen pb-12 bg-[#0d0d0d] selection:bg-[#ff981a] selection:text-black">
      {isSyncing && (
        <div className="fixed top-4 right-4 z-[100] flex items-center gap-2 bg-black/80 border border-[#ff981a] px-4 py-2 rounded-full shadow-[0_0_15px_rgba(255,152,26,0.5)] animate-in fade-in duration-300">
          <div className="w-3 h-3 border-2 border-[#ff981a] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-[10px] text-[#ff981a] font-bold uppercase tracking-widest">Sheet Syncing</span>
        </div>
      )}

      <header className="osrs-panel border-b-4 border-[#3d352b] py-6 px-8 shadow-2xl mb-6 bg-gradient-to-b from-[#4b4437] to-[#3d352b]">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h1 className="osrs-title text-4xl md:text-6xl font-bold tracking-widest uppercase">The Place</h1>
            <h2 className="text-[#ff981a] text-xl md:text-2xl font-bold mt-1 tracking-wider uppercase opacity-80">Treasure Trail Tracker</h2>
          </div>
          <div className="flex flex-col items-center md:items-end gap-3">
            <a href={WISE_OLD_MAN_URL} target="_blank" rel="noopener noreferrer" className="bg-[#2c5f2d] hover:bg-[#3d8c40] text-white font-bold py-3 px-8 rounded border-2 border-white/10 shadow-xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 group">
              <img src="https://wiseoldman.net/favicon.ico" className="w-5 h-5 group-hover:rotate-12 transition-transform" alt="WOM" />
              Event Competition
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 space-y-8">
        <div className="flex bg-[#1a1a1a] rounded-xl overflow-hidden shadow-lg border-2 border-[#3d352b]">
          <button onClick={() => setActiveTab('map')} className={`flex-1 py-4 px-6 font-bold transition-all border-r border-[#3d352b] ${activeTab === 'map' ? 'bg-[#ff981a] text-black shadow-inner' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>RACE BOARD</button>
          <button onClick={() => setActiveTab('list')} className={`flex-1 py-4 px-6 font-bold transition-all border-r border-[#3d352b] ${activeTab === 'list' ? 'bg-[#ff981a] text-black shadow-inner' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>LEADERBOARD</button>
          <button onClick={() => setActiveTab('rules')} className={`flex-1 py-4 px-6 font-bold transition-all border-r border-[#3d352b] ${activeTab === 'rules' ? 'bg-[#ff981a] text-black shadow-inner' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>EVENT DETAILS</button>
          <button onClick={() => setActiveTab('admin')} className={`flex-1 py-4 px-6 font-bold transition-all ${activeTab === 'admin' ? 'bg-[#ff981a] text-black shadow-inner' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>COMMAND CENTER</button>
        </div>

        {activeTab === 'map' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <TreasureMap players={players} />

            <div className="osrs-panel p-10 rounded-xl border-2 border-[#5d5447] bg-black/60 relative overflow-visible shadow-2xl">
              <h3 className="osrs-title text-3xl mb-12 border-b border-[#3d352b] pb-4 text-center">Visual Race Track</h3>
              <div className="space-y-12 pb-12">
                <div className="relative h-20">
                   <div className="absolute inset-0 bg-yellow-900/10 rounded-lg border-y border-yellow-500/20"></div>
                   <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-yellow-500 font-bold text-xs uppercase tracking-tighter">Gold Lane</div>
                   <div className="absolute top-1/2 left-0 w-full h-0.5 bg-yellow-500/10 -translate-y-1/2"></div>
                   {goldLane.map(p => (
                     <div key={p.id} className="absolute top-1/2 transition-all duration-1000 group z-40" style={{ left: `${(p.currentTaskId / (TASKS.length - 1)) * 100}%`, transform: `translate(-50%, -50%)` }}>
                        <div className="w-12 h-12 rounded-full border-2 border-yellow-400 flex items-center justify-center text-xs font-bold text-white shadow-[0_0_20px_rgba(251,191,36,0.6)] cursor-help animate-in zoom-in" style={{ backgroundColor: p.color }}>
                          {p.rsn.charAt(0).toUpperCase()}
                        </div>
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-[9px] text-yellow-400 px-3 py-1 rounded border border-yellow-400/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-[100]">{p.rsn}</div>
                     </div>
                   ))}
                </div>
                <div className="relative h-20">
                   <div className="absolute inset-0 bg-gray-800/10 rounded-lg border-y border-gray-400/20"></div>
                   <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs uppercase tracking-tighter">Silver Lane</div>
                   <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2"></div>
                   {silverLane.map(p => (
                     <div key={p.id} className="absolute top-1/2 transition-all duration-1000 group z-30" style={{ left: `${(p.currentTaskId / (TASKS.length - 1)) * 100}%`, transform: `translate(-50%, -50%)` }}>
                        <div className="w-12 h-12 rounded-full border-2 border-gray-300 flex items-center justify-center text-xs font-bold text-white shadow-[0_0_15px_rgba(200,200,200,0.4)] cursor-help" style={{ backgroundColor: p.color }}>
                          {p.rsn.charAt(0).toUpperCase()}
                        </div>
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-[9px] text-gray-300 px-3 py-1 rounded border border-white/20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-[100]">{p.rsn}</div>
                     </div>
                   ))}
                </div>
                <div className="relative h-20">
                   <div className="absolute inset-0 bg-orange-950/10 rounded-lg border-y border-orange-500/20"></div>
                   <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-orange-600 font-bold text-xs uppercase tracking-tighter">Bronze Lane</div>
                   <div className="absolute top-1/2 left-0 w-full h-0.5 bg-orange-500/5 -translate-y-1/2"></div>
                   {[...bronzeLane, ...restLane].map((p, idx) => (
                     <div key={p.id} className="absolute top-1/2 transition-all duration-1000 group" style={{ left: `${(p.currentTaskId / (TASKS.length - 1)) * 100}%`, transform: `translate(-50%, -50%)`, zIndex: 20 - idx }}>
                        <div className="w-10 h-10 rounded-full border-2 border-orange-700 flex items-center justify-center text-[10px] font-bold text-white shadow-xl cursor-help opacity-90 group-hover:opacity-100" style={{ backgroundColor: p.color }}>
                          {p.rsn.charAt(0).toUpperCase()}
                        </div>
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-[9px] text-orange-400 px-3 py-1 rounded border border-orange-400/20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-[100]">{p.rsn}</div>
                     </div>
                   ))}
                </div>
              </div>
              <div className="flex justify-between px-2 text-[10px] text-gray-600 font-bold uppercase tracking-widest border-t border-[#1a1a1a] pt-4">
                 <span>Start</span>
                 <span>Midpoint</span>
                 <span>Finish</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="osrs-panel p-6 rounded-xl border border-yellow-500/20 bg-yellow-950/5 text-center transition-transform hover:scale-105">
                  <div className="text-yellow-500 text-xs font-bold uppercase mb-2">1st Reward</div>
                  <div className="text-2xl font-bold text-white">{EVENT_DETAILS.prizes.first}</div>
               </div>
               <div className="osrs-panel p-6 rounded-xl border border-gray-400/20 bg-gray-900/5 text-center transition-transform hover:scale-105">
                  <div className="text-gray-400 text-xs font-bold uppercase mb-2">2nd Reward</div>
                  <div className="text-2xl font-bold text-white">{EVENT_DETAILS.prizes.second}</div>
               </div>
               <div className="osrs-panel p-6 rounded-xl border border-orange-500/20 bg-orange-950/5 text-center transition-transform hover:scale-105">
                  <div className="text-orange-500 text-xs font-bold uppercase mb-2">3rd Reward</div>
                  <div className="text-2xl font-bold text-white">{EVENT_DETAILS.prizes.third}</div>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div className="animate-in fade-in duration-500 space-y-10 py-6">
            <h2 className="osrs-title text-4xl text-center">Hall of Trailblazers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sortedPlayers.length === 0 ? (
                <div className="col-span-full py-20 text-center text-gray-600 font-serif italic">The board is currently empty. Waiting for the first verified completion.</div>
              ) : sortedPlayers.map((player, idx) => (
                <div key={player.id} className="osrs-panel p-6 border-2 border-[#5d5447] relative group hover:border-[#ff981a]/50 transition-all overflow-hidden rounded-xl bg-[#1a1a1a]/40 shadow-2xl">
                  <div className="absolute top-0 right-0 bg-black/60 px-5 py-2 text-[#ff981a] font-bold text-xl rounded-bl-xl border-l border-b border-[#3d352b]">#{idx + 1}</div>
                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-16 h-16 rounded-xl border-2 border-black flex items-center justify-center text-3xl font-bold text-white shadow-inner" style={{ backgroundColor: player.color }}>
                      {player.rsn.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">{player.rsn}</h3>
                      <div className="text-xs text-[#ff981a] font-bold uppercase tracking-widest">{TASKS[player.currentTaskId].name}</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="w-full bg-black/60 h-3 rounded-full overflow-hidden border border-white/5">
                      <div className="h-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,152,26,0.3)]" style={{ width: `${(player.currentTaskId / (TASKS.length - 1)) * 100}%`, backgroundColor: player.color }} />
                    </div>
                    <div className="space-y-2">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-[#3d352b] pb-1">Verified Milestones</div>
                      {[...Object.entries(player.validations)].reverse().slice(0, 3).map(([tid, v]) => (
                        <div key={tid} className="text-[11px] bg-black/40 p-3 rounded-lg flex justify-between items-center border border-white/5">
                          <div>
                            <span className="text-[#ff981a] font-bold mr-2">T{tid}</span>
                            <span className="text-gray-300 italic">Verified by <span className="text-white font-bold">{(v as Validation).leaderName}</span></span>
                          </div>
                          {(v as Validation).screenshotUrl && (
                            <a href={(v as Validation).screenshotUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center bg-[#3d352b] rounded hover:bg-[#ff981a] text-white hover:text-black transition-all">📸</a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="animate-in fade-in duration-500 max-w-4xl mx-auto space-y-10 py-10">
            <h2 className="osrs-title text-5xl text-center">Event Protocol & Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="osrs-panel p-8 rounded-xl border-2 border-[#5d5447] shadow-xl">
                <h3 className="text-[#ff981a] font-bold text-xl mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest">Core Rules</h3>
                <ul className="space-y-4">
                  {EVENT_DETAILS.rules.map((rule, idx) => (
                    <li key={idx} className="flex gap-3 text-sm text-gray-300 leading-relaxed">
                      <span className="text-[#ff981a] font-bold">#{idx + 1}</span>
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-8">
                <div className="osrs-panel p-8 rounded-xl border-2 border-[#5d5447] shadow-xl">
                  <h3 className="text-[#ff981a] font-bold text-xl mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest">Prize Pool</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-yellow-500 font-bold uppercase text-[10px] tracking-widest">1st Place</span>
                      <span className="text-white font-bold">{EVENT_DETAILS.prizes.first}</span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">2nd Place</span>
                      <span className="text-white font-bold">{EVENT_DETAILS.prizes.second}</span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-orange-600 font-bold uppercase text-[10px] tracking-widest">3rd Place</span>
                      <span className="text-white font-bold">{EVENT_DETAILS.prizes.third}</span>
                    </div>
                  </div>
                </div>
                <div className="osrs-panel p-8 rounded-xl border-2 border-[#5d5447] bg-[#1a1a1a]/40">
                  <h3 className="text-[#ff981a] font-bold text-lg mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest text-center">Important Dates</h3>
                  <div className="space-y-2 text-center text-sm">
                    <div className="text-gray-400">Launch: <span className="text-white font-bold">{EVENT_DETAILS.startDate}</span></div>
                    <div className="text-gray-400">Conclusion: <span className="text-white font-bold">{EVENT_DETAILS.endDate}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="max-w-6xl mx-auto py-12">
            <LeaderPanel 
              currentLeader={currentLeader} 
              players={players} 
              onValidate={handleValidate} 
              onSetTask={handleSetTask} 
              onSetColor={handleSetColor} 
              onDeletePlayer={handleDeletePlayer}
              onLogin={handleLeaderLogin} 
              onLogout={handleLeaderLogout} 
              onAddPlayer={handleAddPlayer} 
              onImport={handleImportData}
              syncUrl={syncUrl}
              onSetSyncUrl={handleSetSyncUrl}
              onPush={() => pushToSheet(syncUrl, players)}
              onPull={() => pullFromSheet(syncUrl)}
            />
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 mt-24 text-center border-t border-[#3d352b] pt-12">
         <div className="osrs-title text-6xl select-none tracking-[0.2em] uppercase transition-all hover:tracking-[0.3em] duration-700">The Place</div>
      </footer>
    </div>
  );
};

export default App;
