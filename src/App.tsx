"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { SpiralCanvas } from "@/components/SpiralCanvas";
import { ControlPanel } from "@/components/ControlPanel";
import { NumberInsightDialog } from "@/components/NumberInsightDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { SpiralConfig, CellData, NumberInsight } from "@/types";
import {
  isPrime,
  getAllFactors,
  getPrimeFactors,
  getDivisorCount,
  getSumOfDivisors,
  getEulerTotient,
  isPerfectSquare,
  isTriangular,
  isFibonacci,
  isMersenne,
  getDigitSum,
  getDigitalRoot,
  toRomanNumeral,
} from "@/lib/math";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  GitBranch,
  ExternalLink,
} from "lucide-react";

const DEFAULT_SACKS_CONFIG = {
  scalingFactor: 3.5,
  angleMultiplier: 1,
  rotationOffset: 0,
};

const DEFAULT_CONFIG: SpiralConfig = {
  spiralType: 'ulam',
  gridSize: 51,
  startNumber: 1,
  visualizationMode: 'all-numbers',
  showSpiralPath: false,
  highlightSequence: 'none',
  spiralDirection: 'counterclockwise',
  sacksConfig: DEFAULT_SACKS_CONFIG,
};

export function App() {
  const [config, setConfig] = useState<SpiralConfig>(DEFAULT_CONFIG);
  const [darkMode, setDarkMode] = useState(true);
  const [selectedCell, setSelectedCell] = useState<CellData | null>(null);
  const [insightDialogOpen, setInsightDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showInfo, setShowInfo] = useState(false);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Compute stats
  const stats = useMemo(() => {
    // We'll compute this from the grid in SpiralCanvas, but for now estimate
    const maxValue = config.startNumber + config.gridSize * config.gridSize - 1;
    let primeCount = 0;
    for (let i = config.startNumber; i <= maxValue; i++) {
      if (isPrime(i)) primeCount++;
    }
    return {
      totalPrimes: primeCount,
      primeDensity: primeCount / (config.gridSize * config.gridSize),
      maxValue,
    };
  }, [config.gridSize, config.startNumber]);

  const handleConfigChange = useCallback((partialConfig: Partial<SpiralConfig>) => {
    setConfig(prev => ({ ...prev, ...partialConfig }));
  }, []);

  const handleReset = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
  }, []);

  const handleCellClick = useCallback((cell: CellData) => {
    setSelectedCell(cell);
    setInsightDialogOpen(true);
  }, []);

  const handleCellHover = useCallback((cell: CellData | null) => {
    // Handled by canvas tooltip
  }, []);

  // Generate number insight for selected cell
  const insight = useMemo((): NumberInsight | null => {
    if (!selectedCell) return null;
    
    const value = selectedCell.value;
    const factors = getAllFactors(value);
    const primeFactors = getPrimeFactors(value);
    
    return {
      value,
      coordinates: selectedCell,
      sequenceIndex: selectedCell.sequenceIndex,
      isPrime: selectedCell.isPrime,
      factors,
      primeFactors,
      divisorCount: getDivisorCount(value),
      sumOfDivisors: getSumOfDivisors(value),
      eulerTotient: getEulerTotient(value),
      isPerfectSquare: isPerfectSquare(value),
      isTriangular: isTriangular(value),
      isFibonacci: isFibonacci(value),
      isMersenne: isMersenne(value),
      digitSum: getDigitSum(value),
      digitalRoot: getDigitalRoot(value),
      binaryRepresentation: value.toString(2),
      hexRepresentation: value.toString(16),
      romanNumeral: toRomanNumeral(value),
    };
  }, [selectedCell]);

  return (
    <div className={cn("flex h-screen w-full bg-background", darkMode ? 'dark' : 'light')}>
      {/* Sidebar Toggle Button (Mobile) */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-card border shadow"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open controls"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Sidebar / Control Panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-80 transform transition-transform duration-300 lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col bg-card border-r">
          <ControlPanel
            config={config}
            onConfigChange={handleConfigChange}
            stats={stats}
            onReset={handleReset}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
          />
        </div>
        
        {/* Mobile sidebar overlay */}
        {!sidebarOpen && (
          <div 
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between border-b p-4 lg:px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Ulam Spiral Explorer
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-primary/10 text-primary border border-primary/20">
              {config.gridSize}×{config.gridSize} • Start: {config.startNumber}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setShowInfo(true)} className="h-8 w-8">
              <Info className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="h-8 w-8 lg:hidden">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Spiral Canvas Area */}
        <div className="flex-1 flex items-center justify-center p-4 lg:p-6 overflow-auto">
          <Card className="w-full max-w-[900px] h-[calc(100vh-120px)] lg:h-[calc(100vh-140px)] overflow-hidden">
            <CardContent className="p-0 h-full">
              <SpiralCanvas
                config={config}
                onCellClick={handleCellClick}
                onCellHover={handleCellHover}
              />
            </CardContent>
          </Card>
        </div>

        {/* Bottom Info Bar */}
        <footer className="border-t p-3 lg:p-4 bg-muted/30">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <span>Visualization: <span className="font-medium text-foreground">{config.visualizationMode.replace('-', ' ')}</span></span>
              <Separator orientation="vertical" className="h-4" />
              <span>Direction: <span className="font-medium text-foreground">{config.spiralDirection}</span></span>
              <Separator orientation="vertical" className="h-4" />
              <span>Primes: <span className="font-medium text-primary">{stats.totalPrimes.toLocaleString()}</span></span>
              <Separator orientation="vertical" className="h-4" />
              <span>Density: <span className="font-medium text-primary">{(stats.primeDensity * 100).toFixed(2)}%</span></span>
            </div>
            <div className="flex items-center gap-4">
              <a href="https://en.wikipedia.org/wiki/Ulam_spiral" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
                <ExternalLink className="h-3 w-3" />
                Wikipedia
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
                <GitBranch className="h-3 w-3" />
                GitHub
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Number Insight Dialog */}
      <NumberInsightDialog
        insight={insight}
        open={insightDialogOpen}
        onOpenChange={setInsightDialogOpen}
      />

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowInfo(false)}>
          <div className="w-full max-w-2xl max-h-[80vh] overflow-auto rounded-lg bg-card p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">About Ulam Spiral Explorer</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowInfo(false)}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="space-y-6 text-sm">
              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-2"><Info className="h-4 w-4" />What is the Ulam Spiral?</h3>
                <p className="text-muted-foreground">
                  The Ulam Spiral (or prime spiral) is a graphical depiction of the prime numbers, devised by mathematician 
                  Stanislaw Ulam in 1963. It constructs a distinct spiral pattern of numbers, revealing an unexpected and 
                  intriguing non-random structure where prime numbers tend to line up along diagonal lines.
                </p>
              </section>

              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-2">How it works</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li>Numbers are arranged in a square spiral starting from the center</li>
                  <li>Prime numbers are highlighted, revealing diagonal patterns</li>
                  <li>These diagonals correspond to quadratic polynomials that generate many primes</li>
                  <li>Euler's famous polynomial n² + n + 41 produces primes for n = 0 to 39</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-2">Controls</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li><strong>Grid Size:</strong> Adjust the spiral dimensions (11×11 to 101×101)</li>
                  <li><strong>Start Number:</strong> Change the center value (default: 1)</li>
                  <li><strong>Visualization Mode:</strong> Switch between different views</li>
                  <li><strong>Spiral Path:</strong> Toggle connecting lines</li>
                  <li><strong>Highlight Sequences:</strong> Mark special number sequences</li>
                  <li><strong>Click cells:</strong> Open detailed mathematical analysis</li>
                  <li><strong>Hover cells:</strong> See quick tooltips with factors</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-2">Visualization Modes</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li><strong>Primes Only:</strong> Shows only prime numbers</li>
                  <li><strong>All Numbers:</strong> All numbers with primes highlighted in purple</li>
                  <li><strong>Prime Density:</strong> Heatmap based on prime distribution</li>
                  <li><strong>Spiral Path:</strong> Emphasizes the spiral connecting line</li>
                  <li><strong>Composite Patterns:</strong> Shows factor count patterns</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold mb-2 flex items-center gap-2">Highlight Sequences</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  <li><strong>Perfect Squares:</strong> 1, 4, 9, 16, 25...</li>
                  <li><strong>Euler's n²+n+41:</strong> Famous prime-generating polynomial</li>
                  <li><strong>Triangular Numbers:</strong> 1, 3, 6, 10, 15...</li>
                  <li><strong>Fibonacci Numbers:</strong> 1, 1, 2, 3, 5, 8, 13...</li>
                  <li><strong>Carmichael Numbers:</strong> Pseudoprimes (561, 1105, 1729...)</li>
                  <li><strong>Mersenne Primes:</strong> Primes of form 2ᵖ-1</li>
                  <li><strong>Twin Primes:</strong> Prime pairs with distance 2</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}