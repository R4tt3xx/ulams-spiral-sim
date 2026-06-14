"use client";

import React, { useRef, useEffect, useMemo, useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import {
  generateUlamSpiral,
  coordinatesToGrid,
  generateSpiralPath,
  detectPrimeDiagonals,
  isPrime,
  getAllFactors,
  matchesHighlightSequence,
  generateSacksSpiral,
  generateSacksSpiralAdvanced,
} from "@/lib/math";
import type { SpiralCoordinate, CellData, SpiralGrid, SpiralConfig, HighlightSequenceType, NumberInsight } from "@/types";

interface SpiralCanvasProps {
  config: SpiralConfig;
  onCellClick?: (cell: CellData) => void;
  onCellHover?: (cell: CellData | null, position: { x: number; y: number } | null) => void;
}

export function SpiralCanvas({ config, onCellClick, onCellHover }: SpiralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredCell, setHoveredCell] = useState<CellData | null>(null);
  const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null);
  const [gridSize, setGridSize] = useState(0);

  // Calculate cell size based on canvas dimensions (Ulam only)
  const cellSize = useMemo(() => {
    if (!canvasRef.current) return 10;
    const canvas = canvasRef.current;
    const size = Math.min(canvas.width, canvas.height) / config.gridSize;
    return Math.max(1, Math.floor(size));
  }, [config.gridSize]);

  // Generate spiral coordinates based on type
  const coordinates = useMemo(() => {
    if (config.spiralType === 'sacks') {
      const sacksConfig = config.sacksConfig;
      return generateSacksSpiralAdvanced({
        maxValue: config.gridSize, // For Sacks, gridSize is maxValue
        startNumber: config.startNumber,
        scalingFactor: sacksConfig.scalingFactor,
        angleMultiplier: sacksConfig.angleMultiplier,
        rotationOffset: sacksConfig.rotationOffset,
      });
    }
    return generateUlamSpiral(config.gridSize, config.startNumber, config.spiralDirection);
  }, [config.gridSize, config.startNumber, config.spiralDirection, config.spiralType, config.sacksConfig]);

  // Convert to grid (only for Ulam)
  const { cells: rawGrid, maxValue } = useMemo(() => {
    if (config.spiralType === 'sacks') {
      const maxVal = Math.max(...coordinates.map(c => c.value));
      return { cells: [[]], maxValue: maxVal };
    }
    return coordinatesToGrid(coordinates, config.gridSize);
  }, [coordinates, config.gridSize, config.spiralType]);

  // Build cell data with prime info (Ulam only)
  const grid = useMemo((): CellData[][] => {
    if (config.spiralType === 'sacks') {
      return [[]];
    }

    const center = Math.floor(config.gridSize / 2);
    const coordMap = new Map<string, SpiralCoordinate>();
    coordinates.forEach(c => coordMap.set(`${c.x},${c.y}`, c));

    return rawGrid.map((row, y) =>
      row.map((value, x) => {
        const coord = coordMap.get(`${x},${y}`);
        const isPrimeNum = isPrime(value);
        return {
          x,
          y,
          value,
          isPrime: isPrimeNum,
          sequenceIndex: coord?.index ?? 0,
          factors: isPrimeNum ? undefined : getAllFactors(value),
        };
      })
    );
  }, [rawGrid, coordinates, config.gridSize, config.spiralType]);

  // Prime set for diagonal detection (Ulam only)
  const primeSet = useMemo(() => {
    if (config.spiralType === 'sacks') return new Set<number>();
    const set = new Set<number>();
    grid.forEach(row => row.forEach(cell => {
      if (cell.isPrime) set.add(cell.value);
    }));
    return set;
  }, [grid, config.spiralType]);

  // Detect prime diagonals (Ulam only)
  const diagonals = useMemo(() => {
    if (config.spiralType === 'sacks') return [];
    return detectPrimeDiagonals(rawGrid, primeSet);
  }, [rawGrid, primeSet, config.spiralType]);

  // Spiral path lines (Ulam only)
  const spiralPath = useMemo(() => {
    if (config.spiralType === 'sacks') return [];
    return generateSpiralPath(coordinates, config.gridSize, cellSize);
  }, [coordinates, config.gridSize, cellSize, config.spiralType]);

  // Sacks-specific: compute bounds for rendering
  const sacksBounds = useMemo(() => {
    if (config.spiralType !== 'sacks') return null;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    coordinates.forEach(c => {
      minX = Math.min(minX, c.x);
      maxX = Math.max(maxX, c.x);
      minY = Math.min(minY, c.y);
      maxY = Math.max(maxY, c.y);
    });
    return { minX, maxX, minY, maxY };
  }, [coordinates, config.spiralType]);

  // Sacks spiral rendering function
  const renderSacksSpiral = useCallback((
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    centerX: number,
    centerY: number
  ) => {
    if (!sacksBounds) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background').trim() || '#0f0f1a';
    ctx.fillRect(0, 0, width, height);

    // Calculate scale to fit spiral in canvas with padding
    const spiralWidth = sacksBounds.maxX - sacksBounds.minX;
    const spiralHeight = sacksBounds.maxY - sacksBounds.minY;
    const padding = 30;
    const scaleX = (width - 2 * padding) / spiralWidth;
    const scaleY = (height - 2 * padding) / spiralHeight;
    const scale = Math.min(scaleX, scaleY);

    // Center offset
    const offsetX = centerX - (sacksBounds.minX + sacksBounds.maxX) / 2 * scale;
    const offsetY = centerY - (sacksBounds.minY + sacksBounds.maxY) / 2 * scale;

    // Draw spiral path
    if (config.showSpiralPath) {
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
      ctx.lineWidth = Math.max(1, 2 * scale * 0.1);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.3;

      ctx.beginPath();
      coordinates.forEach((coord, i) => {
        const x = offsetX + coord.x * scale;
        const y = offsetY - coord.y * scale; // Flip Y for screen coordinates

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Draw points
    const pointRadius = Math.max(2, Math.floor(3 * scale * 0.8));
    const fontSize = Math.max(8, Math.floor(10 * scale * 0.6));
    ctx.font = `${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    coordinates.forEach(coord => {
      const x = offsetX + coord.x * scale;
      const y = offsetY - coord.y * scale; // Flip Y for screen coordinates
      const value = coord.value;
      const isPrimeNum = isPrime(value);

      // Determine color based on visualization mode
      let bgColor = '';
      let textColor = getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim() || '#ffffff';
      let showNumber = true;

      const isHighlighted = config.highlightSequence !== 'none' &&
        matchesHighlightSequence(value, config.highlightSequence, coord.index);

      switch (config.visualizationMode) {
        case 'primes-only':
          if (isPrimeNum) {
            bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
            textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
          } else {
            showNumber = false;
            bgColor = 'transparent';
          }
          break;

        case 'all-numbers':
          if (isPrimeNum) {
            bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
            textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
          } else {
            bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
          }
          break;

        case 'prime-density':
        case 'spiral-path':
          if (isPrimeNum) {
            const intensity = Math.min(1, 0.3 + (value / maxValue) * 0.7);
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
            bgColor = primaryColor.replace('hsl(', 'hsla(').replace(')', `, ${intensity})`);
            textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
          } else {
            bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
          }
          break;

        case 'composite-patterns':
          if (isPrimeNum) {
            bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
            textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
          } else {
            const factors = getAllFactors(value);
            if (factors.length > 2) {
              const factorIntensity = Math.min(1, factors.length / 12);
              bgColor = `hsla(0, 0%, ${20 + factorIntensity * 40}%, 1)`;
            } else {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
            }
          }
          break;
      }

      // Highlight override
      if (isHighlighted) {
        bgColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f97316';
        textColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-foreground').trim() || '#ffffff';
      }

      // Draw point
      if (bgColor !== 'transparent') {
        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.arc(x, y, pointRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw number if point is large enough
      if (showNumber && pointRadius * 1.5 > fontSize) {
        ctx.fillStyle = textColor;
        ctx.fillText(value.toString(), x, y);
      }

      // Draw highlight ring
      if (isHighlighted) {
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f97316';
        ctx.lineWidth = Math.max(1, pointRadius * 0.3);
        ctx.beginPath();
        ctx.arc(x, y, pointRadius * 1.3, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Draw center marker
    const centerCoord = coordinates[0];
    const centerXPos = offsetX + centerCoord.x * scale;
    const centerYPos = offsetY - centerCoord.y * scale;
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--destructive').trim() || '#ef4444';
    ctx.lineWidth = Math.max(2, pointRadius * 0.6);
    ctx.beginPath();
    ctx.arc(centerXPos, centerYPos, pointRadius * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }, [config, coordinates, sacksBounds, maxValue]);

  // Render function
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Sacks spiral rendering
    if (config.spiralType === 'sacks') {
      renderSacksSpiral(ctx, width, height, centerX, centerY);
      return;
    }

    // Ulam spiral rendering
    const offsetX = centerX - (config.gridSize * cellSize) / 2;
    const offsetY = centerY - (config.gridSize * cellSize) / 2;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background').trim() || '#0f0f1a';
    ctx.fillRect(0, 0, width, height);

    // Draw spiral path lines
    if (config.showSpiralPath) {
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
      ctx.lineWidth = Math.max(1, cellSize * 0.08);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.3;

      ctx.beginPath();
      spiralPath.forEach((segment, i) => {
        const x1 = offsetX + segment.x1;
        const y1 = offsetY + segment.y1;
        const x2 = offsetX + segment.x2;
        const y2 = offsetY + segment.y2;

        if (i === 0) {
          ctx.moveTo(x1, y1);
        }
        ctx.lineTo(x2, y2);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Draw prime diagonals
    if (config.visualizationMode === 'prime-density') {
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
      ctx.lineWidth = Math.max(1, cellSize * 0.15);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.4;

      diagonals.slice(0, 20).forEach(diag => {
        if (diag.length < 4) return;

        const startX = offsetX + (diag.start.x - Math.floor(config.gridSize / 2)) * cellSize + cellSize / 2;
        const startY = offsetY + (Math.floor(config.gridSize / 2) - diag.start.y) * cellSize + cellSize / 2;
        const endX = offsetX + (diag.end.x - Math.floor(config.gridSize / 2)) * cellSize + cellSize / 2;
        const endY = offsetY + (Math.floor(config.gridSize / 2) - diag.end.y) * cellSize + cellSize / 2;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }

    // Draw cells
    const fontSize = Math.max(8, Math.floor(cellSize * 0.35));
    ctx.font = `${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    grid.forEach((row, y) => {
      row.forEach((cell, x) => {
        const cellX = offsetX + x * cellSize;
        const cellY = offsetY + y * cellSize;
        const cellCenterX = cellX + cellSize / 2;
        const cellCenterY = cellY + cellSize / 2;
        const padding = Math.max(1, Math.floor(cellSize * 0.08));
        const drawSize = cellSize - padding * 2;

        // Determine cell color based on visualization mode
        let bgColor = '';
        let textColor = getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim() || '#ffffff';
        let showNumber = true;

        const isHighlighted = config.highlightSequence !== 'none' &&
          matchesHighlightSequence(cell.value, config.highlightSequence, cell.sequenceIndex);
        const isHovered = hoveredCell?.value === cell.value;

        switch (config.visualizationMode) {
          case 'primes-only':
            if (cell.isPrime) {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
              textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
            } else {
              showNumber = false;
              bgColor = 'transparent';
            }
            break;

          case 'all-numbers':
            if (cell.isPrime) {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
              textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
            } else {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
            }
            break;

          case 'prime-density':
          case 'spiral-path':
            if (cell.isPrime) {
              const intensity = Math.min(1, 0.3 + (cell.value / maxValue) * 0.7);
              const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
              bgColor = primaryColor.replace('hsl(', 'hsla(').replace(')', `, ${intensity})`);
              textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
            } else {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
            }
            break;

          case 'composite-patterns':
            if (cell.isPrime) {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
              textColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-foreground').trim() || '#ffffff';
            } else if (cell.factors && cell.factors.length > 2) {
              const factorIntensity = Math.min(1, cell.factors.length / 12);
              bgColor = `hsla(0, 0%, ${20 + factorIntensity * 40}%, 1)`;
            } else {
              bgColor = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#27272a';
            }
            break;
        }

        // Highlight override
        if (isHighlighted) {
          bgColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f97316';
          textColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-foreground').trim() || '#ffffff';
        }

        // Hover highlight
        if (isHovered) {
          ctx.shadowColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#a855f7';
          ctx.shadowBlur = Math.max(4, cellSize * 0.5);
        }

        // Draw cell background
        if (bgColor !== 'transparent') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(cellX + padding, cellY + padding, drawSize, drawSize);
        }

        ctx.shadowBlur = 0;

        // Draw number
        if (showNumber && drawSize > fontSize) {
          ctx.fillStyle = textColor;
          ctx.fillText(cell.value.toString(), cellCenterX, cellCenterY);
        }

        // Draw highlight ring for special sequences
        if (isHighlighted && !isHovered) {
          ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#f97316';
          ctx.lineWidth = Math.max(1, cellSize * 0.1);
          ctx.strokeRect(cellX + padding, cellY + padding, drawSize, drawSize);
        }
      });
    });

    // Draw center marker (value 1 or startNumber)
    const centerIdx = Math.floor(config.gridSize / 2);
    const centerCell = grid[centerIdx][centerIdx];
    const centerXPos = offsetX + centerIdx * cellSize + cellSize / 2;
    const centerYPos = offsetY + centerIdx * cellSize + cellSize / 2;
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--destructive').trim() || '#ef4444';
    ctx.lineWidth = Math.max(2, cellSize * 0.15);
    ctx.beginPath();
    ctx.arc(centerXPos, centerYPos, cellSize * 0.35, 0, Math.PI * 2);
    ctx.stroke();
  }, [
    config,
    grid,
    rawGrid,
    maxValue,
    cellSize,
    coordinates,
    spiralPath,
    diagonals,
    hoveredCell,
    sacksBounds,
    renderSacksSpiral
  ]);

  // Resize handler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);

      // High DPI support
      const dpr = window.devicePixelRatio || 1;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      setGridSize(size);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Render on changes
  useEffect(() => {
    render();
  }, [render]);

  // Helper functions for Sacks hover
  const pointRadiusForHover = useCallback((scale: number) => {
    return Math.max(8, Math.floor(5 * scale * 0.8)); // Slightly larger hit area
  }, []);

  const createSacksCellData = useCallback((coord: SpiralCoordinate): CellData => {
    const isPrimeNum = isPrime(coord.value);
    return {
      x: coord.x,
      y: coord.y,
      value: coord.value,
      isPrime: isPrimeNum,
      sequenceIndex: coord.index,
      factors: isPrimeNum ? undefined : getAllFactors(coord.value),
    };
  }, []);

  // Mouse handling - different for Ulam (grid) vs Sacks (polar coordinates)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const x = (e.clientX - rect.left) * dpr;
    const y = (e.clientY - rect.top) * dpr;

    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const centerX = width / 2;
    const centerY = height / 2;

    if (config.spiralType === 'sacks') {
      // Sacks: find nearest coordinate
      if (!sacksBounds) return;
      const spiralWidth = sacksBounds.maxX - sacksBounds.minX;
      const spiralHeight = sacksBounds.maxY - sacksBounds.minY;
      const padding = 30;
      const scaleX = (width - 2 * padding) / spiralWidth;
      const scaleY = (height - 2 * padding) / spiralHeight;
      const scale = Math.min(scaleX, scaleY);
      const offsetX = centerX - (sacksBounds.minX + sacksBounds.maxX) / 2 * scale;
      const offsetY = centerY - (sacksBounds.minY + sacksBounds.maxY) / 2 * scale;

      // Convert mouse to spiral coordinate space
      const mouseX = (x / dpr - offsetX) / scale;
      const mouseY = -(y / dpr - offsetY) / scale; // Flip Y

      // Find nearest coordinate
      let nearest: SpiralCoordinate | null = null;
      let minDist = Infinity;
      coordinates.forEach(coord => {
        const dx = coord.x - mouseX;
        const dy = coord.y - mouseY;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          nearest = coord;
        }
      });

      if (nearest && minDist < (pointRadiusForHover(scale) * pointRadiusForHover(scale))) {
        const cell = createSacksCellData(nearest);
        setHoveredCell(cell);
        setHoverPosition({ x: e.clientX, y: e.clientY });
        onCellHover?.(cell, { x: e.clientX, y: e.clientY });
      } else {
        setHoveredCell(null);
        setHoverPosition(null);
        onCellHover?.(null, null);
      }
      return;
    }

    // Ulam: grid-based hit testing
    const cellSize = Math.min(width, height) / config.gridSize;
    const offsetX = centerX - (config.gridSize * cellSize) / 2;
    const offsetY = centerY - (config.gridSize * cellSize) / 2;

    const gridX = Math.floor((x / dpr - offsetX) / cellSize);
    const gridY = Math.floor((y / dpr - offsetY) / cellSize);

    if (gridX >= 0 && gridX < config.gridSize && gridY >= 0 && gridY < config.gridSize) {
      const cell = grid[gridY][gridX];
      setHoveredCell(cell);
      setHoverPosition({ x: e.clientX, y: e.clientY });
      onCellHover?.(cell, { x: e.clientX, y: e.clientY });
    } else {
      setHoveredCell(null);
      setHoverPosition(null);
      onCellHover?.(null, null);
    }
  }, [config.gridSize, config.spiralType, grid, coordinates, sacksBounds, onCellHover, pointRadiusForHover, createSacksCellData]);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
    setHoverPosition(null);
    onCellHover?.(null, null);
  }, [onCellHover]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const x = (e.clientX - rect.left) * dpr;
    const y = (e.clientY - rect.top) * dpr;

    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const centerX = width / 2;
    const centerY = height / 2;

    if (config.spiralType === 'sacks') {
      // Sacks: find nearest coordinate
      if (!sacksBounds) return;
      const spiralWidth = sacksBounds.maxX - sacksBounds.minX;
      const spiralHeight = sacksBounds.maxY - sacksBounds.minY;
      const padding = 30;
      const scaleX = (width - 2 * padding) / spiralWidth;
      const scaleY = (height - 2 * padding) / spiralHeight;
      const scale = Math.min(scaleX, scaleY);
      const offsetX = centerX - (sacksBounds.minX + sacksBounds.maxX) / 2 * scale;
      const offsetY = centerY - (sacksBounds.minY + sacksBounds.maxY) / 2 * scale;

      const mouseX = (x / dpr - offsetX) / scale;
      const mouseY = -(y / dpr - offsetY) / scale;

      let nearest: SpiralCoordinate | null = null;
      let minDist = Infinity;
      coordinates.forEach(coord => {
        const dx = coord.x - mouseX;
        const dy = coord.y - mouseY;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          nearest = coord;
        }
      });

      if (nearest && minDist < (pointRadiusForHover(scale) * pointRadiusForHover(scale))) {
        const cell = createSacksCellData(nearest);
        onCellClick?.(cell);
      }
      return;
    }

    // Ulam: grid-based hit testing
    const cellSize = Math.min(width, height) / config.gridSize;
    const offsetX = centerX - (config.gridSize * cellSize) / 2;
    const offsetY = centerY - (config.gridSize * cellSize) / 2;

    const gridX = Math.floor((x / dpr - offsetX) / cellSize);
    const gridY = Math.floor((y / dpr - offsetY) / cellSize);

    if (gridX >= 0 && gridX < config.gridSize && gridY >= 0 && gridY < config.gridSize) {
      const cell = grid[gridY][gridX];
      onCellClick?.(cell);
    }
  }, [config.gridSize, config.spiralType, grid, coordinates, sacksBounds, onCellClick, pointRadiusForHover, createSacksCellData]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        role="img"
        aria-label={config.spiralType === 'sacks' 
          ? `Sacks Spiral visualization, ${config.gridSize} values` 
          : `Ulam Spiral visualization, ${config.gridSize}x${config.gridSize} grid`}
      />
      {hoveredCell && hoverPosition && (
        <div
          className="fixed z-50 pointer-events-none max-w-xs"
          style={{
            left: hoverPosition.x + 16,
            top: hoverPosition.y - 8,
            transform: 'translateY(-100%)',
          }}
        >
          <div className="space-y-1 p-2 rounded-md border bg-popover text-popover-foreground shadow-md text-sm">
            <div className="font-mono text-lg font-semibold">
              {hoveredCell.value}
            </div>
            <div className="text-xs text-muted-foreground">
              Position: ({hoveredCell.x - Math.floor(config.gridSize / 2)}, {Math.floor(config.gridSize / 2) - hoveredCell.y})
            </div>
            <div className="text-xs text-muted-foreground">
              Sequence Index: {hoveredCell.sequenceIndex}
            </div>
            <div className={`text-xs ${hoveredCell.isPrime ? 'text-green-400' : 'text-orange-400'}`}>
              {hoveredCell.isPrime ? '● Prime' : '○ Composite'}
            </div>
            {!hoveredCell.isPrime && hoveredCell.factors && (
              <div className="text-xs text-muted-foreground">
                Factors: {hoveredCell.factors.join(', ')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}