import React, { useState, useEffect, useCallback } from 'react';
import { GameState, HexTile, TerrainType, JournalEntry } from './types';
import { generateGrid, INITIAL_AETHERIUM, MAP_RADIUS, PUZZLE_COST } from './constants';
import HexMap from './components/HexMap';
import ResonatorPuzzle from './components/ResonatorPuzzle';
import { generateLore, generateLocationDetails } from './services/geminiService';
import { Scroll, Map as MapIcon, Gem, PenTool, Info } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    aetherium: INITIAL_AETHERIUM,
    artifacts: 0,
    tiles: [],
    selectedTileId: null,
    isPuzzleActive: false,
    puzzleTargetTileId: null,
    journalEntries: [],
  });

  const [introPlayed, setIntroPlayed] = useState(false);
  const [loadingLore, setLoadingLore] = useState(false);

  // Initialize Game
  useEffect(() => {
    const coords = generateGrid(MAP_RADIUS);
    const initialTiles: HexTile[] = coords.map((c, i) => {
      // Simple deterministic terrain generation for demo
      const dist = Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(c.s));
      let type = TerrainType.PLAINS;
      if (dist === 0) type = TerrainType.CITY; // Start at a city
      else if (dist === MAP_RADIUS) type = Math.random() > 0.7 ? TerrainType.WATER : TerrainType.MOUNTAIN;
      else if (Math.random() > 0.8) type = TerrainType.CITY;
      
      return {
        id: `hex-${c.q}-${c.r}`,
        coord: c,
        type: type,
        isRevealed: dist === 0, // Only center is revealed
        name: dist === 0 ? "Haven Prime" : "Unknown",
        description: dist === 0 ? " The last bastion of the Cartographers Guild." : "Shrouded in mist.",
      };
    });

    setState(prev => ({ ...prev, tiles: initialTiles }));
    
    // Generate Intro Lore
    const fetchIntro = async () => {
       const introText = await generateLore("Write a short, 2 sentence intro for 'The Clockwork Cartographer' welcoming the player to the Guild.");
       addJournalEntry("Welcome, Cartographer", introText);
       setIntroPlayed(true);
    };
    fetchIntro();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addJournalEntry = (title: string, text: string) => {
    setState(prev => ({
      ...prev,
      journalEntries: [{
        id: Date.now().toString(),
        title,
        text,
        timestamp: Date.now()
      }, ...prev.journalEntries]
    }));
  };

  const handleTileClick = (tileId: string) => {
    const tile = state.tiles.find(t => t.id === tileId);
    if (!tile) return;

    setState(prev => ({ ...prev, selectedTileId: tileId }));

    // If clicking a Fog tile adjacent to a revealed tile, offer to scan
    if (!tile.isRevealed) {
      const revealedNeighbors = state.tiles.filter(t => t.isRevealed).some(t => {
        // Check adjacency (distance 1 in hex grid)
        const dq = t.coord.q - tile.coord.q;
        const dr = t.coord.r - tile.coord.r;
        const ds = t.coord.s - tile.coord.s;
        return (Math.abs(dq) + Math.abs(dr) + Math.abs(ds)) / 2 === 1;
      });

      if (revealedNeighbors) {
        // Only allow if adjacent
      } else {
         // Too far
      }
    }
  };

  const startPuzzle = () => {
    if (state.aetherium < PUZZLE_COST) {
      alert("Insufficient Aetherium for Resonator activation.");
      return;
    }
    setState(prev => ({
      ...prev,
      isPuzzleActive: true,
      puzzleTargetTileId: prev.selectedTileId
    }));
  };

  const onPuzzleSolved = async () => {
    const targetId = state.puzzleTargetTileId;
    if (!targetId) return;

    // Deduct cost, Reveal tile
    const targetTile = state.tiles.find(t => t.id === targetId);
    
    // Generate Lore for discovery
    setLoadingLore(true);
    let loreName = "Unknown Sector";
    let loreDesc = "Analysis complete.";
    
    if (targetTile) {
        const details = await generateLocationDetails(targetTile.type);
        loreName = details.name || targetTile.type;
        loreDesc = details.description || "Data corrupted.";
    }
    setLoadingLore(false);

    setState(prev => {
      const newTiles = prev.tiles.map(t => {
        if (t.id === targetId) {
          return { ...t, isRevealed: true, name: loreName, description: loreDesc };
        }
        return t;
      });

      // Add reward
      const reward = Math.floor(Math.random() * 20) + 15; // 15-35 aetherium back

      return {
        ...prev,
        aetherium: prev.aetherium - PUZZLE_COST + reward,
        isPuzzleActive: false,
        puzzleTargetTileId: null,
        tiles: newTiles,
      };
    });

    addJournalEntry(`Mapped: ${loreName}`, loreDesc);
  };

  const selectedTile = state.tiles.find(t => t.id === state.selectedTileId);
  const canScan = selectedTile && !selectedTile.isRevealed && state.tiles.some(t => t.isRevealed && 
    ((Math.abs(t.coord.q - selectedTile.coord.q) + Math.abs(t.coord.r - selectedTile.coord.r) + Math.abs(t.coord.s - selectedTile.coord.s)) / 2 === 1)
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 text-parchment font-sans overflow-hidden">
      
      {/* Top Bar */}
      <header className="h-16 bg-deep-leather border-b-4 border-bronze flex items-center justify-between px-6 shadow-lg z-10">
        <div className="flex items-center gap-3">
            <MapIcon className="text-bronze animate-pulse-slow" size={28} />
            <h1 className="text-2xl font-serif tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-bronze to-brass drop-shadow-md">
                The Clockwork Cartographer
            </h1>
        </div>
        <div className="flex items-center gap-6 font-mono text-sm">
            <div className="flex items-center gap-2 text-aether-blue bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
                <Gem size={16} />
                <span>{state.aetherium} Aetherium</span>
            </div>
             <div className="flex items-center gap-2 text-amber-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
                <PenTool size={16} />
                <span>{state.artifacts} Artifacts</span>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex relative">
        
        {/* Map Area */}
        <div className="flex-1 relative bg-neutral-900">
            <HexMap 
                tiles={state.tiles} 
                onTileClick={handleTileClick} 
                selectedTileId={state.selectedTileId} 
            />
            
            {/* Context Action overlay */}
            {selectedTile && (
                <div className="absolute bottom-8 left-8 bg-deep-leather/90 border border-bronze p-4 rounded-lg shadow-xl backdrop-blur-sm max-w-sm">
                    <h3 className="font-serif text-xl text-bronze mb-1">
                        {selectedTile.isRevealed ? selectedTile.name : "Uncharted Territory"}
                    </h3>
                    <p className="text-sm text-slate-400 mb-4 italic">
                         {selectedTile.isRevealed ? selectedTile.description : "Coordinates locked. Aetheric signature detected."}
                    </p>
                    
                    {canScan && (
                        <button 
                            onClick={startPuzzle}
                            className="w-full bg-gradient-to-r from-bronze to-amber-700 hover:from-amber-500 hover:to-amber-800 text-white font-bold py-2 px-4 rounded border border-amber-400 shadow-[0_0_15px_rgba(205,127,50,0.5)] transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2"
                        >
                            <Gem size={16} className="text-cyan-200" />
                            Initialize Resonator (-{PUZZLE_COST})
                        </button>
                    )}
                     {!canScan && !selectedTile.isRevealed && (
                        <div className="text-xs text-red-400 font-mono border border-red-900 bg-red-900/20 p-2 rounded">
                            Range Exceeded. Move closer to scan.
                        </div>
                    )}
                </div>
            )}

             {/* Loading Overlay */}
            {loadingLore && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-40 backdrop-blur-sm">
                    <div className="flex flex-col items-center animate-pulse">
                        <div className="w-12 h-12 border-4 border-bronze border-t-transparent rounded-full animate-spin mb-4"></div>
                        <span className="font-serif text-xl text-bronze">Processing Aetheric Data...</span>
                    </div>
                </div>
            )}
        </div>

        {/* Sidebar / Journal */}
        <div className="w-80 bg-deep-leather border-l border-slate-700 flex flex-col shadow-2xl z-10">
            <div className="p-4 bg-slate-800 border-b border-slate-700">
                <h2 className="font-serif text-lg text-parchment flex items-center gap-2">
                    <Scroll size={18} /> Cartographer's Log
                </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {state.journalEntries.length === 0 && (
                    <div className="text-slate-500 text-center italic mt-10">
                        No entries recorded.
                    </div>
                )}
                {state.journalEntries.map(entry => (
                    <div key={entry.id} className="bg-slate-800/50 p-3 rounded border border-slate-700">
                        <div className="flex justify-between items-baseline mb-1">
                             <span className="font-bold text-bronze text-sm">{entry.title}</span>
                             <span className="text-[10px] text-slate-500 font-mono">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-serif">
                            {entry.text}
                        </p>
                    </div>
                ))}
            </div>
            
            {/* Help / Concept Info */}
            <div className="p-4 border-t border-slate-700 bg-slate-900/80">
                 <div className="text-[10px] text-slate-500 flex items-start gap-2">
                    <Info size={14} className="shrink-0 mt-0.5" />
                    <p>
                        Use the Resonator to expand the known world. Connect Gears, Conduits, and Lenses without overlapping frequencies to dissipate the fog.
                    </p>
                 </div>
            </div>
        </div>

      </div>

      {/* Modal Layer */}
      {state.isPuzzleActive && (
        <ResonatorPuzzle 
            onSolve={onPuzzleSolved} 
            onCancel={() => setState(prev => ({ ...prev, isPuzzleActive: false }))} 
        />
      )}

    </div>
  );
};

export default App;
