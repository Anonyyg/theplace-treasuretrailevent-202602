
import React, { useState, useRef } from 'react';
import { Leader, Player, Validation, Task } from '../types';
import { TASKS, LEADERS, RANK_COLORS } from '../constants';

interface LeaderPanelProps {
  currentLeader: Leader | null;
  players: Player[];
  onValidate: (playerId: string, taskId: number, leaderName: string, dateTime: string, screenshotUrl: string) => void;
  onSetTask: (playerId: string, taskId: number) => void;
  onSetColor: (playerId: string, color: string) => void;
  onDeletePlayer: (playerId: string) => void;
  onLogin: (leader: Leader) => void;
  onLogout: () => void;
  onAddPlayer: (rsn: string) => void;
  onImport: (json: string) => void;
  syncUrl: string;
  onSetSyncUrl: (url: string) => void;
  onPush: () => void;
  onPull: () => void;
}

const LeaderPanel: React.FC<LeaderPanelProps> = ({ 
  currentLeader, 
  players, 
  onValidate, 
  onSetTask,
  onSetColor,
  onDeletePlayer,
  onLogin, 
  onLogout,
  onAddPlayer,
  onImport,
  syncUrl,
  onSetSyncUrl,
  onPush,
  onPull
}) => {
  const [password, setPassword] = useState('');
  const [newRsn, setNewRsn] = useState('');
  const [loginError, setLoginError] = useState('');
  const [editingUrl, setEditingUrl] = useState(false);
  const [tempUrl, setTempUrl] = useState(syncUrl);
  const [showInstructions, setShowInstructions] = useState(false);
  
  const [validatingPlayerId, setValidatingPlayerId] = useState<string | null>(null);
  const [vDateTime, setVDateTime] = useState(new Date().toISOString().slice(0, 16));
  const [vScreenshot, setVScreenshot] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const leader = LEADERS.find(l => l.password === password);
    if (leader) {
      onLogin(leader);
      setPassword('');
      setLoginError('');
    } else {
      setLoginError('Incorrect password.');
    }
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRsn.trim()) {
      onAddPlayer(newRsn.trim());
      setNewRsn('');
    }
  };

  const handleUrlSave = () => {
    onSetSyncUrl(tempUrl.trim());
    setEditingUrl(false);
  };

  if (!currentLeader) {
    return (
      <div className="osrs-panel p-8 rounded-xl shadow-2xl border-2 border-[#5d5447] max-w-md mx-auto">
        <h3 className="osrs-title text-3xl mb-4 text-center">Leader Authentication</h3>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="Security Password"
            className="bg-[#0d0d0d] border border-[#3d352b] p-3 rounded-lg text-white focus:outline-none focus:border-[#ff981a] shadow-inner"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {loginError && <p className="text-red-500 text-xs font-bold text-center">{loginError}</p>}
          <button type="submit" className="bg-[#ff981a] hover:bg-orange-600 text-black font-bold py-3 px-4 rounded-lg transition-all shadow-lg uppercase tracking-widest text-sm">
            Access Command Center
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="osrs-panel p-6 rounded-xl border-2 border-[#5d5447] flex justify-between items-center bg-gradient-to-r from-[#1a1a1a] to-[#3d352b]">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <div>
            <span className="text-gray-500 text-[10px] uppercase font-bold tracking-widest block">Active Session</span>
            <span className="text-[#ff981a] font-bold text-lg">{currentLeader.name}</span>
          </div>
        </div>
        <button onClick={onLogout} className="text-[10px] bg-red-950/40 hover:bg-red-800 text-red-200 py-2 px-4 rounded-lg border border-red-900/50 transition-all uppercase font-bold">
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="osrs-panel p-6 rounded-xl border-2 border-[#5d5447]">
            <h4 className="text-[#ff981a] font-bold mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest text-sm">Registry</h4>
            <form onSubmit={handleAddPlayer} className="flex gap-2">
              <input
                type="text"
                placeholder="RSN"
                className="flex-1 bg-black border border-[#3d352b] p-2.5 rounded-lg text-white text-xs focus:outline-none focus:border-[#ff981a]"
                value={newRsn}
                onChange={(e) => setNewRsn(e.target.value)}
              />
              <button type="submit" className="bg-[#3d352b] hover:bg-[#4d453b] text-[#ff981a] font-bold py-2 px-6 rounded-lg text-xs border border-[#5d5447]">
                ADD
              </button>
            </form>
          </div>

          <div className="osrs-panel p-6 rounded-xl border-2 border-[#5d5447] bg-[#1a1a1a]">
            <h4 className="text-[#ff981a] font-bold mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest text-sm flex justify-between items-center">
              Google Sheet Sync
              <div className={`w-2 h-2 rounded-full ${syncUrl ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,1)]' : 'bg-red-500'}`}></div>
            </h4>
            
            <div className="space-y-4">
              {!editingUrl && syncUrl ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={onPull} className="bg-[#3d352b] text-white py-2 rounded text-[9px] font-bold hover:bg-[#4d453b] border border-white/5 uppercase">Refresh from Sheet</button>
                    <button onClick={onPush} className="bg-[#2c5f2d] text-white py-2 rounded text-[9px] font-bold hover:bg-green-700 border border-white/5 uppercase">Force Save to Sheet</button>
                  </div>
                  <button onClick={() => setEditingUrl(true)} className="w-full text-[8px] text-gray-500 hover:text-white transition-colors underline">Change Deployment URL</button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input 
                    type="url" 
                    placeholder="Apps Script Web App URL" 
                    className="w-full bg-black border border-[#3d352b] p-2 text-[10px] text-white rounded"
                    value={tempUrl}
                    onChange={(e) => setTempUrl(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button onClick={handleUrlSave} className="flex-1 bg-[#ff981a] text-black py-2 rounded text-[10px] font-bold">CONNECT BRIDGE</button>
                    {editingUrl && <button onClick={() => setEditingUrl(false)} className="flex-1 bg-gray-800 text-white py-2 rounded text-[10px]">CANCEL</button>}
                  </div>
                </div>
              )}

              <div className="border-t border-[#3d352b] pt-4 mt-2">
                <button 
                  onClick={() => setShowInstructions(!showInstructions)} 
                  className="w-full text-[9px] text-[#ff981a] hover:text-white font-bold uppercase tracking-wider text-center"
                >
                  {showInstructions ? "Hide Instructions" : "How to set up Spreadsheet Persistence"}
                </button>
                
                {showInstructions && (
                  <div className="mt-4 text-[9px] text-gray-400 space-y-2 font-serif leading-relaxed animate-in fade-in zoom-in duration-300">
                    <p>1. Create a <b>Google Sheet</b>.</p>
                    <p>2. Open <b>Extensions > Apps Script</b>.</p>
                    <p>3. Paste the provided logic into the editor.</p>
                    <p>4. Click <b>Deploy > New Deployment</b>.</p>
                    <p>5. Choose <b>Web App</b>, Execute as <b>Me</b>, Access <b>Anyone</b>.</p>
                    <p>6. Copy the URL and paste it above.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="osrs-panel p-6 rounded-xl border-2 border-[#5d5447]">
          <h4 className="text-[#ff981a] font-bold mb-4 border-b border-[#3d352b] pb-2 uppercase tracking-widest text-sm">Player Controls</h4>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {players.length === 0 ? (
              <div className="text-center py-12 text-gray-600 italic text-xs">No players registered.</div>
            ) : players.map(player => (
              <div key={player.id} className="bg-black/50 p-4 rounded-xl border border-white/5 space-y-4 group/item">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-[#ff981a] text-lg">{player.rsn}</div>
                    <div className="text-[10px] text-gray-500 uppercase">
                      Current: {TASKS[player.currentTaskId].shortDesc}
                    </div>
                  </div>
                  <button 
                    onClick={() => { if(confirm(`Delete ${player.rsn}?`)) onDeletePlayer(player.id) }}
                    className="text-red-900/50 hover:text-red-500 transition-colors opacity-0 group-hover/item:opacity-100"
                  >
                    🗑️
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select 
                    className="bg-black text-gray-300 text-[10px] p-1.5 rounded border border-[#3d352b]"
                    value={player.color}
                    onChange={(e) => onSetColor(player.id, e.target.value)}
                  >
                    {RANK_COLORS.map(c => (
                      <option key={c.value} value={c.value}>{c.name}</option>
                    ))}
                  </select>
                  <button 
                    onClick={() => { if(player.currentTaskId > 0) onSetTask(player.id, player.currentTaskId - 1) }}
                    className="bg-gray-800 hover:bg-gray-700 text-white text-[10px] py-1.5 px-3 rounded border border-[#3d352b]"
                  >
                    Undo
                  </button>
                  {player.currentTaskId < TASKS.length - 1 && (
                    <button 
                      onClick={() => setValidatingPlayerId(player.id)}
                      className="bg-[#2c5f2d] hover:bg-green-700 text-white text-[10px] py-1.5 px-3 rounded shadow-md font-bold"
                    >
                      Verify Task
                    </button>
                  )}
                </div>

                {validatingPlayerId === player.id && (
                  <div className="p-4 bg-black/80 rounded-lg border border-[#ff981a]/30 space-y-3 animate-in zoom-in duration-200">
                    <div className="text-[10px] font-bold text-[#ff981a]">Confirming: {TASKS[player.currentTaskId + 1].name}</div>
                    <input type="datetime-local" className="w-full bg-[#1a1a1a] text-white text-[10px] p-2 rounded border border-[#3d352b]" value={vDateTime} onChange={e => setVDateTime(e.target.value)} />
                    <input type="url" placeholder="Screenshot Link" className="w-full bg-[#1a1a1a] text-white text-[10px] p-2 rounded border border-[#3d352b]" value={vScreenshot} onChange={e => setVScreenshot(e.target.value)} />
                    <div className="flex gap-2">
                      <button onClick={() => { onValidate(player.id, player.currentTaskId + 1, currentLeader.name, vDateTime, vScreenshot); setValidatingPlayerId(null); }} className="flex-1 bg-green-700 py-2 rounded text-[10px] font-bold">SUBMIT</button>
                      <button onClick={() => setValidatingPlayerId(null)} className="flex-1 bg-gray-800 py-2 rounded text-[10px]">CANCEL</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderPanel;
