/**
 * Type definitions for Ulam Spiral Explorer
 */

export interface SpiralCoordinate {
  x: number;
  y: number;
  value: number;
  index: number; // Position in the spiral sequence (0-based from center)
}

export interface CellData {
  x: number;
  y: number;
  value: number;
  isPrime: boolean;
  sequenceIndex: number;
  factors?: number[];
}

export interface SpiralGrid {
  cells: CellData[][];
  size: number;
  center: number;
  maxValue: number;
}

export type SpiralType = 'ulam' | 'sacks';

export interface SacksSpiralConfig {
  scalingFactor: number;      // Controls spiral tightness (default: 3.5)
  angleMultiplier: number;    // Controls rotation speed (default: 1 = classic Sacks)
  rotationOffset: number;     // Rotation offset in radians (default: 0)
}

export interface SpiralConfig {
  spiralType: SpiralType;
  gridSize: number; // Odd number for Ulam (e.g., 11, 21, 51, 101), max value for Sacks
  startNumber: number;
  visualizationMode: VisualizationMode;
  showSpiralPath: boolean;
  highlightSequence: HighlightSequenceType;
  spiralDirection: 'clockwise' | 'counterclockwise';
  // Sacks-specific config
  sacksConfig: SacksSpiralConfig;
}

export type VisualizationMode = 
  | 'primes-only' 
  | 'all-numbers' 
  | 'prime-density' 
  | 'spiral-path'
  | 'composite-patterns';

export type HighlightSequenceType = 
  | 'none' 
  | 'perfect-squares' 
  | 'euler-polynomial' 
  | 'triangular-numbers' 
  | 'fibonacci'
  | 'carmichael'
  | 'mersenne'
  | 'twin-primes';

export interface NumberInsight {
  value: number;
  coordinates: { x: number; y: number };
  sequenceIndex: number;
  isPrime: boolean;
  factors: number[];
  primeFactors: { prime: number; exponent: number }[];
  divisorCount: number;
  sumOfDivisors: number;
  eulerTotient: number;
  isPerfectSquare: boolean;
  isTriangular: boolean;
  isFibonacci: boolean;
  isMersenne: boolean;
  digitSum: number;
  digitalRoot: number;
  binaryRepresentation: string;
  hexRepresentation: string;
  romanNumeral?: string;
}

export interface PrimeStats {
  totalPrimes: number;
  primeDensity: number;
  maxValue: number;
  gridSize: number;
}

export interface TooltipData {
  cell: CellData | null;
  position: { x: number; y: number } | null;
  visible: boolean;
}