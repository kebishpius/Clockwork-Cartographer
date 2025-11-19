import React, { useState, useEffect } from 'react';
import { ComponentType, PuzzleCell } from '../types';
import { COMPONENT_CONFIG } from '../constants';
import { RotateCw, Zap, Search, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

interface ResonatorPuzzleProps {
  onSolve: () => void;
  onCancel: () => void;
}

const GRID_SIZE = 4;

const ResonatorPuzzle: React.FC<ResonatorPuzzleProps> = ({ onSolve, onCancel }) => {
  const [grid, setGrid] = useState<PuzzleCell[]>([]);
  const [selectedTool, setSelectedTool] = useState<ComponentType>(ComponentType.GEAR);
  const [message, setMessage] = useState<string>("Configure the Resonator to clear the fog.");
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    // Initialize 4x4 grid
    const newGrid: PuzzleCell[] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        newGrid.push({
          id: r * GRID_SIZE + c,
          row: r,
          col: c,
          content: ComponentType.EMPTY,
          isLocked: false, // Could lock random cells for higher difficulty
        });
      }
    }
    // Preset a few locked cells to make it a real puzzle
    newGrid[0].content = ComponentType.GEAR;
    newGrid[0].isLocked = true;
    newGrid[15].content = ComponentType.CONDUIT;
    newGrid[15].isLocked = true;
    
    setGrid(newGrid);
  }, []);

  const handleCellClick = (id: number) => {
    const cell = grid.find(c => c.id === id);
    if (cell && !cell.isLocked) {
      setGrid(prev => prev.map(c => c.id === id ? { ...c, content: selectedTool } : c));
      setError(false);
      setMessage("Component placed.");
    }
  };

  const validatePuzzle = () => {
    let isValid = true;
    let errorMsg = "";
    let counts = {
      [ComponentType.GEAR]: 0,
      [ComponentType.CONDUIT]: 0,
      [ComponentType.LENS]: 0,
      [ComponentType.EMPTY]: 0
    };

    // Rule 1: Adjacency - No same types touching orthogonally
    for (const cell of grid) {
      if (cell.content === ComponentType.EMPTY) continue;
      counts[cell.content]++;

      const neighbors = [
        grid.find(c => c.row === cell.row - 1 && c.col === cell.col), // Top
        grid.find(c => c.row === cell.row + 1 && c.col === cell.col), // Bottom
        grid.find(c => c.row === cell.row && c.col === cell.col - 1), // Left
        grid.find(c => c.row === cell.row && c.col === cell.col + 1), // Right
      ];

      for (const n of neighbors) {
        if (n && n.content === cell.content) {
          isValid = false;
          errorMsg = `Interference detected! Two ${COMPONENT_CONFIG[cell.content].name}s are too close.`;
          break;
        }
      }
      if (!isValid) break;
    }

    // Rule 2: Must not be empty (basic rule for this demo)
    if (isValid && counts[ComponentType.EMPTY] > 8) { // Allow some empty space, but not too much
        isValid = false;
        errorMsg = "Resonance too low. Place more components.";
    }
    
    // Rule 3: Minimal Diversity
    if (isValid) {
        if (counts[ComponentType.GEAR] < 2 || counts[ComponentType.CONDUIT] < 2 || counts[ComponentType.LENS] < 2) {
            isValid = false;
            errorMsg = "System unbalanced. Requires at least 2 of each component type.";
        }
    }

    if (isValid) {
      setMessage("Resonance Stable! Map Data Decrypted.");
      setTimeout(onSolve, 1000);
    } else {
      setError(true);
      setMessage(errorMsg);
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-deep-leather border-2 border-bronze p-6 max-w-4xl w-full rounded-lg shadow-2xl flex flex-col md:flex-row gap-8">
        
        {/* Left Panel: Controls & Info */}
        <div className="flex-1 flex flex-col space-y-6">
            <div>
                <h2 className="text-2xl font-serif text-bronze mb-2">Aetheric Resonator</h2>
                <p className="text-sm text-parchment font-mono border-b border-slate-700 pb-4">
                    Sequence: Mk.IV <br/>
                    Objective: Stabilize Field Harmonic
                </p>
            </div>

            <div className="bg-slate-900/50 p-4 rounded border border-slate-700">
                <h3 className="text-aether-blue font-bold mb-2 flex items-center gap-2">
                    <HelpCircle size={16} /> Constraints
                </h3>
                <ul className="text-sm text-slate-300 space-y-2 list-disc list-inside font-serif">
                    <li>No two identical components may touch (Side-by-Side).</li>
                    <li>Must use at least 2 of each type.</li>
                    <li>Fill enough slots to generate power.</li>
                </ul>
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="text-brass uppercase text-xs tracking-widest font-bold">Tool Selection</h3>
                {[ComponentType.GEAR, ComponentType.CONDUIT, ComponentType.LENS, ComponentType.EMPTY].map(type => (
                    <button
                        key={type}
                        onClick={() => setSelectedTool(type)}
                        className={`flex items-center gap-3 p-3 rounded border transition-all
                            ${selectedTool === type ? 'bg-slate-800 border-aether-blue' : 'bg-transparent border-slate-700 hover:bg-slate-800'}
                        `}
                    >
                        <span className="text-xl">{COMPONENT_CONFIG[type].icon}</span>
                        <div className="text-left">
                            <div className={`font-bold text-sm ${COMPONENT_CONFIG[type].color}`}>{COMPONENT_CONFIG[type].name}</div>
                            {type !== ComponentType.EMPTY && <div className="text-[10px] text-slate-500 leading-tight">{COMPONENT_CONFIG[type].description}</div>}
                        </div>
                    </button>
                ))}
            </div>
        </div>

        {/* Right Panel: The Grid */}
        <div className="flex-1 flex flex-col items-center">
             <div className="grid grid-cols-4 gap-2 bg-slate-900 p-4 rounded-lg border-4 border-bronze shadow-[0_0_20px_rgba(205,127,50,0.2)]">
                {grid.map(cell => (
                    <div
                        key={cell.id}
                        onClick={() => handleCellClick(cell.id)}
                        className={`
                            w-16 h-16 md:w-20 md:h-20 flex items-center justify-center text-3xl
                            cursor-pointer transition-all duration-200
                            border-2 rounded
                            ${cell.isLocked ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-125'}
                            ${COMPONENT_CONFIG[cell.content].bgColor}
                            ${COMPONENT_CONFIG[cell.content].borderColor}
                        `}
                    >
                        {COMPONENT_CONFIG[cell.content].icon}
                        {cell.isLocked && <span className="absolute text-[8px] top-1 right-1 text-slate-400">LOCKED</span>}
                    </div>
                ))}
             </div>

             <div className={`mt-6 p-3 w-full text-center rounded border ${error ? 'bg-red-900/30 border-red-500 text-red-200' : 'bg-slate-800 border-slate-600 text-aether-blue'}`}>
                <span className="font-mono text-sm">{message}</span>
             </div>

             <div className="flex gap-4 mt-6 w-full">
                 <button 
                    onClick={onCancel}
                    className="flex-1 py-3 border border-slate-600 text-slate-400 hover:bg-slate-800 rounded font-serif uppercase tracking-widest text-sm"
                 >
                    Abort
                 </button>
                 <button 
                    onClick={validatePuzzle}
                    className="flex-1 py-3 bg-bronze hover:bg-amber-600 text-deep-leather font-bold rounded shadow-lg font-serif uppercase tracking-widest text-sm flex items-center justify-center gap-2"
                 >
                    Activate <Zap size={16} />
                 </button>
             </div>
        </div>

      </div>
    </div>
  );
};

export default ResonatorPuzzle;
