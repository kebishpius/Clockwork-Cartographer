import React, { useMemo } from 'react';
import { HexTile, TerrainType } from '../types';
import { hexToPixel } from '../constants';
import { CloudFog, Mountain, Tent, Waves, MapPin } from 'lucide-react';

interface HexMapProps {
  tiles: HexTile[];
  onTileClick: (tileId: string) => void;
  selectedTileId: string | null;
}

const HEX_SIZE = 50;

const TerrainIcon = ({ type, className }: { type: TerrainType; className?: string }) => {
  switch (type) {
    case TerrainType.MOUNTAIN: return <Mountain className={className} />;
    case TerrainType.CITY: return <Tent className={className} />; // Represents settlement
    case TerrainType.WATER: return <Waves className={className} />;
    case TerrainType.FOG: return <CloudFog className={className} />;
    default: return <MapPin className={className} />; // Plains
  }
};

const HexMap: React.FC<HexMapProps> = ({ tiles, onTileClick, selectedTileId }) => {
  
  const renderedTiles = useMemo(() => {
    return tiles.map((tile) => {
      const { x, y } = hexToPixel(tile.coord, HEX_SIZE);
      const isSelected = selectedTileId === tile.id;
      
      let fillColor = 'fill-slate-800';
      let strokeColor = 'stroke-slate-700';
      let textColor = 'text-slate-500';

      if (tile.isRevealed) {
        switch (tile.type) {
          case TerrainType.CITY:
            fillColor = 'fill-amber-900';
            strokeColor = 'stroke-amber-500';
            textColor = 'text-amber-400';
            break;
          case TerrainType.MOUNTAIN:
            fillColor = 'fill-stone-800';
            strokeColor = 'stroke-stone-500';
            textColor = 'text-stone-400';
            break;
          case TerrainType.WATER:
            fillColor = 'fill-cyan-900';
            strokeColor = 'stroke-cyan-600';
            textColor = 'text-cyan-400';
            break;
          default: // PLAINS
            fillColor = 'fill-green-900';
            strokeColor = 'stroke-green-700';
            textColor = 'text-green-500';
        }
      } else {
        // FOG
        fillColor = 'fill-slate-900';
        strokeColor = 'stroke-slate-800';
        textColor = 'text-slate-700';
      }

      if (isSelected) {
        strokeColor = 'stroke-aether-blue';
        fillColor = tile.isRevealed ? fillColor : 'fill-slate-800'; // Highlight fog slightly
      }

      return (
        <g
          key={tile.id}
          transform={`translate(${x + 400}, ${y + 300})`} // Center in SVG
          onClick={() => onTileClick(tile.id)}
          className="cursor-pointer transition-all duration-300 hover:opacity-80"
        >
          {/* Hex Polygon */}
          <polygon
            points="-50,0 -25,-43.3 25,-43.3 50,0 25,43.3 -25,43.3"
            className={`${fillColor} ${strokeColor} stroke-2 transition-colors duration-300`}
          />
          
          {/* Content */}
          <foreignObject x="-20" y="-20" width="40" height="40" className="pointer-events-none">
            <div className={`w-full h-full flex items-center justify-center ${textColor}`}>
               <TerrainIcon type={tile.isRevealed ? tile.type : TerrainType.FOG} className="w-6 h-6" />
            </div>
          </foreignObject>
          
          {/* Coordinates debug (optional) */}
          {/* <text x="0" y="30" textAnchor="middle" className="fill-white text-[8px] opacity-30 pointer-events-none">
            {tile.coord.q},{tile.coord.r}
          </text> */}
        </g>
      );
    });
  }, [tiles, selectedTileId]);

  return (
    <div className="w-full h-full overflow-hidden bg-deep-leather relative shadow-inner shadow-black">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/aged-paper.png')] opacity-10 pointer-events-none"></div>
      <svg width="100%" height="100%" viewBox="0 0 800 600" className="touch-pan-x touch-pan-y">
        {renderedTiles}
      </svg>
    </div>
  );
};

export default HexMap;
