/**
 * Mathematical utilities for Ulam Spiral generation and number theory
 */

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  
  const sqrt = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= sqrt; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function getPrimeFactors(n: number): { prime: number; exponent: number }[] {
  if (n < 2) return [];
  
  const factors: { prime: number; exponent: number }[] = [];
  let num = n;
  
  // Factor out 2s
  let count = 0;
  while (num % 2 === 0) {
    num /= 2;
    count++;
  }
  if (count > 0) factors.push({ prime: 2, exponent: count });
  
  // Factor out odd numbers
  for (let i = 3; i * i <= num; i += 2) {
    count = 0;
    while (num % i === 0) {
      num /= i;
      count++;
    }
    if (count > 0) factors.push({ prime: i, exponent: count });
  }
  
  // If remainder is a prime > 2
  if (num > 2) factors.push({ prime: num, exponent: 1 });
  
  return factors;
}

export function getAllFactors(n: number): number[] {
  if (n < 1) return [];
  const factors: number[] = [];
  const sqrt = Math.floor(Math.sqrt(n));
  
  for (let i = 1; i <= sqrt; i++) {
    if (n % i === 0) {
      factors.push(i);
      if (i !== n / i) factors.push(n / i);
    }
  }
  
  return factors.sort((a, b) => a - b);
}

export function getDivisorCount(n: number): number {
  if (n < 1) return 0;
  const primeFactors = getPrimeFactors(n);
  return primeFactors.reduce((acc, { exponent }) => acc * (exponent + 1), 1);
}

export function getSumOfDivisors(n: number): number {
  if (n < 1) return 0;
  const primeFactors = getPrimeFactors(n);
  return primeFactors.reduce((acc, { prime, exponent }) => {
    return acc * ((Math.pow(prime, exponent + 1) - 1) / (prime - 1));
  }, 1);
}

export function getEulerTotient(n: number): number {
  if (n < 1) return 0;
  if (n === 1) return 1;
  
  const primeFactors = getPrimeFactors(n);
  let result = n;
  
  for (const { prime } of primeFactors) {
    result -= result / prime;
  }
  
  return result;
}

export function isPerfectSquare(n: number): boolean {
  if (n < 0) return false;
  const sqrt = Math.floor(Math.sqrt(n));
  return sqrt * sqrt === n;
}

export function isTriangular(n: number): boolean {
  if (n < 0) return false;
  // n is triangular if 8n + 1 is a perfect square
  return isPerfectSquare(8 * n + 1);
}

export function isFibonacci(n: number): boolean {
  if (n < 0) return false;
  // n is Fibonacci if 5n² + 4 or 5n² - 4 is a perfect square
  return isPerfectSquare(5 * n * n + 4) || isPerfectSquare(5 * n * n - 4);
}

export function isMersenne(n: number): boolean {
  if (n < 3) return false;
  // A Mersenne prime is of the form 2^p - 1 where p is prime
  const p = Math.log2(n + 1);
  return Number.isInteger(p) && isPrime(p);
}

export function getDigitSum(n: number): number {
  return Math.abs(n).toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
}

export function getDigitalRoot(n: number): number {
  if (n === 0) return 0;
  return 1 + ((n - 1) % 9);
}

export function toRomanNumeral(n: number): string {
  if (n <= 0 || n > 3999) return '';
  
  const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const numerals = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  
  let result = '';
  let num = n;
  
  for (let i = 0; i < values.length; i++) {
    while (num >= values[i]) {
      result += numerals[i];
      num -= values[i];
    }
  }
  
  return result;
}

/**
 * Generate Ulam Spiral coordinates using a coordinate-free algorithm
 * Returns array of { x, y, value, index } from center outward
 */
export function generateUlamSpiral(
  gridSize: number,
  startNumber: number = 1,
  direction: 'clockwise' | 'counterclockwise' = 'counterclockwise'
): SpiralCoordinate[] {
  if (gridSize % 2 === 0) gridSize++; // Ensure odd
  
  const center = Math.floor(gridSize / 2);
  const maxCells = gridSize * gridSize;
  const coordinates: SpiralCoordinate[] = [];
  
  // Direction vectors: right, up, left, down (counter-clockwise)
  // For clockwise: right, down, left, up
  const directions = direction === 'counterclockwise'
    ? [[1, 0], [0, -1], [-1, 0], [0, 1]]
    : [[1, 0], [0, 1], [-1, 0], [0, -1]];
  
  let x = center;
  let y = center;
  let currentValue = startNumber;
  let stepLength = 1;
  let directionIndex = 0;
  let stepsInCurrentDirection = 0;
  let turnsSinceLengthIncrease = 0;
  
  coordinates.push({ x, y, value: currentValue, index: 0 });
  
  for (let i = 1; i < maxCells; i++) {
    // Move one step in current direction
    const [dx, dy] = directions[directionIndex];
    x += dx;
    y += dy;
    currentValue++;
    stepsInCurrentDirection++;
    
    coordinates.push({ x, y, value: currentValue, index: i });
    
    // Check if we need to turn
    if (stepsInCurrentDirection === stepLength) {
      stepsInCurrentDirection = 0;
      directionIndex = (directionIndex + 1) % 4;
      turnsSinceLengthIncrease++;
      
      // Increase step length every two turns
      if (turnsSinceLengthIncrease === 2) {
        stepLength++;
        turnsSinceLengthIncrease = 0;
      }
    }
  }
  
  return coordinates;
}

export interface SpiralCoordinate {
  x: number;
  y: number;
  value: number;
  index: number;
}

/**
 * Convert spiral coordinates to a 2D grid for rendering
 */
export function coordinatesToGrid(
  coordinates: SpiralCoordinate[],
  gridSize: number
): { cells: number[][]; maxValue: number } {
  const center = Math.floor(gridSize / 2);
  const grid: number[][] = Array(gridSize).fill(null).map(() => Array(gridSize).fill(0));
  let maxValue = 0;
  
  for (const coord of coordinates) {
    const gridX = coord.x;
    const gridY = coord.y;
    
    if (gridX >= 0 && gridX < gridSize && gridY >= 0 && gridY < gridSize) {
      grid[gridY][gridX] = coord.value;
      maxValue = Math.max(maxValue, coord.value);
    }
  }
  
  return { cells: grid, maxValue };
}

/**
 * Generate spiral path lines for visualization
 */
export function generateSpiralPath(
  coordinates: SpiralCoordinate[],
  gridSize: number,
  cellSize: number
): { x1: number; y1: number; x2: number; y2: number }[] {
  const center = Math.floor(gridSize / 2);
  const offset = cellSize / 2;
  const path: { x1: number; y1: number; x2: number; y2: number }[] = [];
  
  // Sort by index to get the spiral order
  const sorted = [...coordinates].sort((a, b) => a.index - b.index);
  
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];
    
    const x1 = (current.x - center) * cellSize + offset;
    const y1 = (center - current.y) * cellSize + offset; // Flip Y for screen coordinates
    const x2 = (next.x - center) * cellSize + offset;
    const y2 = (center - next.y) * cellSize + offset;
    
    path.push({ x1, y1, x2, y2 });
  }
  
  return path;
}

/**
 * Detect diagonal lines of primes (Ulam spiral phenomenon)
 */
export function detectPrimeDiagonals(
  grid: number[][],
  primes: Set<number>
): { start: { x: number; y: number }; end: { x: number; y: number }; length: number; direction: string }[] {
  const size = grid.length;
  const diagonals: { start: { x: number; y: number }; end: { x: number; y: number }; length: number; direction: string }[] = [];
  
  // Check four diagonal directions
  const directions = [
    { dx: 1, dy: 1, name: '↘' },
    { dx: 1, dy: -1, name: '↗' },
    { dx: -1, dy: 1, name: '↙' },
    { dx: -1, dy: -1, name: '↖' },
  ];
  
  const minLength = 3;
  
  for (const dir of directions) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let length = 0;
        let cx = x;
        let cy = y;
        
        while (cx >= 0 && cx < size && cy >= 0 && cy < size) {
          const value = grid[cy][cx];
          if (value > 0 && primes.has(value)) {
            length++;
          } else {
            if (length >= minLength) {
              diagonals.push({
                start: { x: x, y: y },
                end: { x: cx - dir.dx, y: cy - dir.dy },
                length,
                direction: dir.name,
              });
            }
            length = 0;
          }
          cx += dir.dx;
          cy += dir.dy;
        }
        
        if (length >= minLength) {
          diagonals.push({
            start: { x: x, y: y },
            end: { x: cx - dir.dx, y: cy - dir.dy },
            length,
            direction: dir.name,
          });
        }
      }
    }
  }
  
  return diagonals.sort((a, b) => b.length - a.length);
}

/**
 * Check if a number matches a highlight sequence
 */
export function matchesHighlightSequence(
  value: number,
  sequenceType: HighlightSequenceType,
  index?: number
): boolean {
  switch (sequenceType) {
    case 'perfect-squares':
      return isPerfectSquare(value);
    case 'euler-polynomial':
      // Euler's n² + n + 41
      if (index !== undefined) {
        return value === index * index + index + 41;
      }
      return false;
    case 'triangular-numbers':
      return isTriangular(value);
    case 'fibonacci':
      return isFibonacci(value);
    case 'carmichael':
      // Simplified: check if composite and passes Fermat test for some bases
      // Actual Carmichael numbers are rare, we'll use known small ones
      const carmichaelNumbers = [561, 1105, 1729, 2465, 2821, 6601, 8911, 10585, 15841, 29341];
      return carmichaelNumbers.includes(value);
    case 'mersenne':
      return isMersenne(value);
    case 'twin-primes':
      return isPrime(value) && (isPrime(value - 2) || isPrime(value + 2));
    default:
      return false;
  }
}

/**
 * Generate Sacks Spiral coordinates (Archimedean spiral)
 * Numbers are placed on an Archimedean spiral: r = sqrt(n), theta = 2π*sqrt(n)
 * Perfect squares align on the positive x-axis (right)
 */
export function generateSacksSpiral(
  maxValue: number,
  startNumber: number = 1,
  scalingFactor: number = 1
): SpiralCoordinate[] {
  const coordinates: SpiralCoordinate[] = [];
  
  for (let i = 0; i < maxValue; i++) {
    const value = startNumber + i;
    const n = value - startNumber + 1; // 1-based index for spiral formula
    
    // Sacks spiral formula: r = sqrt(n), theta = 2π*sqrt(n)
    const r = Math.sqrt(n) * scalingFactor;
    const theta = 2 * Math.PI * Math.sqrt(n);
    
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    
    coordinates.push({ 
      x, 
      y, 
      value, 
      index: i 
    });
  }
  
  return coordinates;
}

/**
 * Generate Sacks Spiral coordinates with custom parameters for exploration
 */
export interface SacksSpiralConfig {
  maxValue: number;
  startNumber: number;
  scalingFactor: number;      // Controls spiral tightness
  angleMultiplier: number;    // Controls rotation speed (default 1 = classic Sacks)
  rotationOffset: number;     // Rotation offset in radians
}

export type HighlightSequenceType = 
  | 'none' 
  | 'perfect-squares' 
  | 'euler-polynomial' 
  | 'triangular-numbers' 
  | 'fibonacci'
  | 'carmichael'
  | 'mersenne'
  | 'twin-primes';

/**
 * Generate Sacks Spiral coordinates with custom parameters for exploration
 */
export interface SacksSpiralConfig {
  maxValue: number;
  startNumber: number;
  scalingFactor: number;      // Controls spiral tightness
  angleMultiplier: number;    // Controls rotation speed (default 1 = classic Sacks)
  rotationOffset: number;     // Rotation offset in radians
}

export function generateSacksSpiralAdvanced(
  config: SacksSpiralConfig
): SpiralCoordinate[] {
  const { maxValue, startNumber, scalingFactor, angleMultiplier = 1, rotationOffset = 0 } = config;
  const coordinates: SpiralCoordinate[] = [];
  
  for (let i = 0; i < maxValue; i++) {
    const value = startNumber + i;
    const n = value - startNumber + 1;
    
    const r = Math.sqrt(n) * scalingFactor;
    const theta = angleMultiplier * 2 * Math.PI * Math.sqrt(n) + rotationOffset;
    
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    
    coordinates.push({ 
      x, 
      y, 
      value, 
      index: i 
    });
  }
  
  return coordinates;
}