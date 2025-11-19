import { ComponentType, HexCoordinate, TerrainType } from './types';

export const MAP_RADIUS = 3;
export const INITIAL_AETHERIUM = 50;
export const PUZZLE_COST = 10;

export const COMPONENT_CONFIG = {
  [ComponentType.GEAR]: {
    name: 'Kinetic Gear',
    color: 'text-red-500',
    bgColor: 'bg-red-900/50',
    borderColor: 'border-red-500',
    icon: '⚙️',
    description: 'Transfers rotational force. Cannot touch other Gears directly to avoid jamming.',
  },
  [ComponentType.CONDUIT]: {
    name: 'Aether Conduit',
    color: 'text-blue-400',
    bgColor: 'bg-blue-900/50',
    borderColor: 'border-blue-400',
    icon: '⚡',
    description: 'Channels raw Aetherium. Must form a chain.',
  },
  [ComponentType.LENS]: {
    name: 'Focusing Lens',
    color: 'text-green-400',
    bgColor: 'bg-green-900/50',
    borderColor: 'border-green-400',
    icon: '🔍',
    description: 'Refines energy. Needs clear line of sight (not implemented in basic proto).',
  },
  [ComponentType.EMPTY]: {
    name: 'Empty Socket',
    color: 'text-gray-600',
    bgColor: 'bg-gray-900/50',
    borderColor: 'border-gray-700',
    icon: '',
    description: '',
  },
};

// Helper to generate initial hex grid
export const generateGrid = (radius: number): HexCoordinate[] => {
  const hexes: HexCoordinate[] = [];
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    for (let r = r1; r <= r2; r++) {
      hexes.push({ q, r, s: -q - r });
    }
  }
  return hexes;
};

export const hexToPixel = (hex: HexCoordinate, size: number) => {
  const x = size * (Math.sqrt(3) * hex.q + (Math.sqrt(3) / 2) * hex.r);
  const y = size * ((3 / 2) * hex.r);
  return { x, y };
};

export const SYSTEM_INSTRUCTION = `
You are the chronicler of "The Clockwork Cartographer", a steampunk game set in 1890s.
The world is covered in Aetheric Fog.
When asked for a description, provide atmospheric, Victorian-era sci-fi text.
Keep it brief but flavorful (max 2-3 sentences for terrain).
`;
