"use client";

import React from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  SlidersHorizontal,
  Circle,
  Palette,
  Link,
  Search,
  Target,
  Grid,
  Sun,
  Moon,
  HelpCircle,
  Sparkles,
  SquaresIntersect,
  RotateCcw,
  Expand,
  Minus,
  Plus,
} from "lucide-react";
import type { SpiralConfig, VisualizationMode, HighlightSequenceType, SpiralType, SacksSpiralConfig } from "@/types";

interface ControlPanelProps {
  config: SpiralConfig;
  onConfigChange: (config: Partial<SpiralConfig>) => void;
  stats: {
    totalPrimes: number;
    primeDensity: number;
    maxValue: number;
  };
  onReset: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const VISUALIZATION_MODES: { value: VisualizationMode; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'primes-only', label: 'Primes Only', description: 'Show only prime numbers', icon: <Target className="h-4 w-4" /> },
  { value: 'all-numbers', label: 'All Numbers', description: 'Show all numbers with primes highlighted', icon: <Grid className="h-4 w-4" /> },
  { value: 'prime-density', label: 'Prime Density', description: 'Heatmap based on prime density', icon: <Palette className="h-4 w-4" /> },
  { value: 'spiral-path', label: 'Spiral Path', description: 'Show connecting spiral lines', icon: <Link className="h-4 w-4" /> },
  { value: 'composite-patterns', label: 'Composite Patterns', description: 'Highlight composite number patterns', icon: <Search className="h-4 w-4" /> },
];

const HIGHLIGHT_SEQUENCES: { value: HighlightSequenceType; label: string; description: string }[] = [
  { value: 'none', label: 'None', description: 'No special highlighting' },
  { value: 'perfect-squares', label: 'Perfect Squares', description: '1, 4, 9, 16, 25...' },
  { value: 'euler-polynomial', label: "Euler's n²+n+41", description: 'Famous prime-generating polynomial' },
  { value: 'triangular-numbers', label: 'Triangular Numbers', description: '1, 3, 6, 10, 15...' },
  { value: 'fibonacci', label: 'Fibonacci Numbers', description: '1, 1, 2, 3, 5, 8, 13...' },
  { value: 'carmichael', label: 'Carmichael Numbers', description: '561, 1105, 1729...' },
  { value: 'mersenne', label: 'Mersenne Primes', description: '3, 7, 31, 127, 8191...' },
  { value: 'twin-primes', label: 'Twin Primes', description: 'Prime pairs with distance 2' },
];

const GRID_SIZES = [11, 21, 31, 41, 51, 61, 71, 81, 91, 101];

export function ControlPanel({ 
  config, 
  onConfigChange, 
  stats,
  onReset,
  darkMode,
  onToggleDarkMode 
}: ControlPanelProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Header with dark mode toggle */}
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2">
          <Circle className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Ulam Spiral Explorer</h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleDarkMode}
          className="h-8 w-8"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Stats Overview */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{stats.totalPrimes.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Primes Found</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">{(stats.primeDensity * 100).toFixed(2)}%</div>
                  <div className="text-xs text-muted-foreground">Prime Density</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">{stats.maxValue.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Max Value</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Spiral Type Selector */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <SquaresIntersect className="h-4 w-4" />
              Spiral Type
            </Label>
            <Select value={config.spiralType} onValueChange={(value: SpiralType) => onConfigChange({ spiralType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select spiral type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ulam">
                  <div className="flex items-center gap-2">
                    <span><SquaresIntersect className="h-4 w-4" /></span>
                    <div>
                      <div className="font-medium">Ulam Spiral</div>
                      <div className="text-xs text-muted-foreground">Square spiral grid (classic)</div>
                    </div>
                  </div>
                </SelectItem>
                <SelectItem value="sacks">
                  <div className="flex items-center gap-2">
                    <span><RotateCcw className="h-4 w-4" /></span>
                    <div>
                      <div className="font-medium">Sacks Spiral</div>
                      <div className="text-xs text-muted-foreground">Archimedean spiral (r = √n)</div>
                    </div>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sacks Spiral Configuration (only shown for Sacks spiral) */}
          {config.spiralType === 'sacks' && (
            <>
              <div className="space-y-6 border-l-2 border-primary/30 pl-4">
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Max Value
                  </Label>
                  <div className="flex items-center gap-3">
                    <Slider
                      id="sacks-max-value"
                      value={[config.gridSize]}
                      onValueChange={([value]) => onConfigChange({ gridSize: value })}
                      min={100}
                      max={10000}
                      step={100}
                      className="flex-1"
                    />
                    <Input
                      id="sacks-max-value-input"
                      type="number"
                      value={config.gridSize}
                      onChange={(e) => onConfigChange({ gridSize: Math.max(100, parseInt(e.target.value) || 100) })}
                      className="w-24 text-center"
                      min="100"
                      max="10000"
                      step="100"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Number of values to plot on the spiral
                  </p>
                </div>

                <Separator className="opacity-30" />

                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Expand className="h-4 w-4" />
                    Scaling Factor
                  </Label>
                  <div className="flex items-center gap-3">
                    <Slider
                      id="sacks-scaling"
                      value={[config.sacksConfig.scalingFactor]}
                      onValueChange={([value]) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, scalingFactor: value } 
                      })}
                      min={0.5}
                      max={20}
                      step={0.1}
                      className="flex-1"
                    />
                    <Input
                      id="sacks-scaling-input"
                      type="number"
                      value={config.sacksConfig.scalingFactor}
                      onChange={(e) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, scalingFactor: Math.max(0.1, parseFloat(e.target.value) || 0.1) } 
                      })}
                      className="w-20 text-center"
                      min="0.1"
                      max="20"
                      step="0.1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Controls spiral tightness (default: 3.5)
                  </p>
                </div>

                <Separator className="opacity-30" />

                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Angle Multiplier
                  </Label>
                  <div className="flex items-center gap-3">
                    <Slider
                      id="sacks-angle"
                      value={[config.sacksConfig.angleMultiplier]}
                      onValueChange={([value]) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, angleMultiplier: value } 
                      })}
                      min={0.1}
                      max={5}
                      step={0.1}
                      className="flex-1"
                    />
                    <Input
                      id="sacks-angle-input"
                      type="number"
                      value={config.sacksConfig.angleMultiplier}
                      onChange={(e) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, angleMultiplier: Math.max(0.01, parseFloat(e.target.value) || 0.01) } 
                      })}
                      className="w-20 text-center"
                      min="0.01"
                      max="5"
                      step="0.1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Controls rotation speed (1 = classic Sacks)
                  </p>
                </div>

                <Separator className="opacity-30" />

                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Minus className="h-4 w-4" />
                    <Plus className="h-4 w-4" />
                    Rotation Offset
                  </Label>
                  <div className="flex items-center gap-3">
                    <Slider
                      id="sacks-rotation"
                      value={[config.sacksConfig.rotationOffset]}
                      onValueChange={([value]) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, rotationOffset: value } 
                      })}
                      min={-6.28}
                      max={6.28}
                      step={0.1}
                      className="flex-1"
                    />
                    <Input
                      id="sacks-rotation-input"
                      type="number"
                      value={config.sacksConfig.rotationOffset}
                      onChange={(e) => onConfigChange({ 
                        sacksConfig: { ...config.sacksConfig, rotationOffset: parseFloat(e.target.value) || 0 } 
                      })}
                      className="w-20 text-center"
                      min="-6.28"
                      max="6.28"
                      step="0.1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Rotation offset in radians (-2π to 2π)
                  </p>
                </div>
              </div>

              <Separator />
            </>
          )}

          {/* Grid Size Control (only shown for Ulam spiral) */}
          {config.spiralType === 'ulam' && (
            <>
              <div className="space-y-3">
                <Label htmlFor="grid-size" className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Grid Size
                </Label>
                <div className="flex items-center gap-3">
                  <Slider
                    id="grid-size"
                    value={[config.gridSize]}
                    onValueChange={([value]) => onConfigChange({ gridSize: value })}
                    min={11}
                    max={101}
                    step={10}
                    className="flex-1"
                  />
                  <div className="w-16 text-right font-mono text-sm">
                    {config.gridSize}×{config.gridSize}
                  </div>
                </div>
                <div className="flex gap-1 overflow-x-auto pb-2" role="group" aria-label="Quick grid size buttons">
                  {GRID_SIZES.map(size => (
                    <Button
                      key={size}
                      variant={config.gridSize === size ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => onConfigChange({ gridSize: size })}
                      className="whitespace-nowrap"
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />
            </>
          )}

          {/* Start Number Control */}
          <div className="space-y-3">
            <Label htmlFor="start-number" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Starting Number
            </Label>
            <div className="flex items-center gap-3">
              <Slider
                id="start-number"
                value={[config.startNumber]}
                onValueChange={([value]) => onConfigChange({ startNumber: value })}
                min={1}
                max={10000}
                step={1}
                className="flex-1"
              />
              <Input
                id="start-number-input"
                type="number"
                value={config.startNumber}
                onChange={(e) => onConfigChange({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-24 text-center"
                min="1"
                max="10000"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Center of spiral starts at this number (default: 1)
            </p>
          </div>

          <Separator />

          {/* Visualization Mode */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Visualization Mode
            </Label>
            <Select value={config.visualizationMode} onValueChange={(value: VisualizationMode) => onConfigChange({ visualizationMode: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent>
                {VISUALIZATION_MODES.map(mode => (
                  <SelectItem key={mode.value} value={mode.value}>
                    <div className="flex items-center gap-2">
                      <span>{mode.icon}</span>
                      <div>
                        <div className="font-medium">{mode.label}</div>
                        <div className="text-xs text-muted-foreground">{mode.description}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Spiral Direction */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Link className="h-4 w-4" />
              Spiral Direction
            </Label>
            <Select value={config.spiralDirection} onValueChange={(value: 'clockwise' | 'counterclockwise') => onConfigChange({ spiralDirection: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="counterclockwise">
                  <div className="flex items-center gap-2">
                    <span>↺</span>
                    <div>
                      <div className="font-medium">Counter-Clockwise</div>
                      <div className="text-xs text-muted-foreground">Standard Ulam spiral direction</div>
                    </div>
                  </div>
                </SelectItem>
                <SelectItem value="clockwise">
                  <div className="flex items-center gap-2">
                    <span>↻</span>
                    <div>
                      <div className="font-medium">Clockwise</div>
                      <div className="text-xs text-muted-foreground">Mirror of standard direction</div>
                    </div>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Spiral Path Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link className="h-4 w-4" />
              <div>
                <Label className="font-medium">Show Spiral Path</Label>
                <p className="text-xs text-muted-foreground">Connect numbers along the spiral</p>
              </div>
            </div>
            <Switch
              checked={config.showSpiralPath}
              onCheckedChange={(checked) => onConfigChange({ showSpiralPath: checked })}
            />
          </div>

          <Separator />

          {/* Highlight Sequence */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Highlight Sequence
            </Label>
            <Select value={config.highlightSequence} onValueChange={(value: HighlightSequenceType) => onConfigChange({ highlightSequence: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select sequence" />
              </SelectTrigger>
              <SelectContent>
                {HIGHLIGHT_SEQUENCES.map(seq => (
                  <SelectItem key={seq.value} value={seq.value}>
                    <div className="flex flex-col">
                      <div className="font-medium">{seq.label}</div>
                      <div className="text-xs text-muted-foreground">{seq.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {config.highlightSequence !== 'none' && (
              <p className="text-xs text-primary">
                Highlighting: {HIGHLIGHT_SEQUENCES.find(s => s.value === config.highlightSequence)?.label}
              </p>
            )}
          </div>

          <Separator />

          {/* Reset Button */}
          <Button 
            variant="outline" 
            className="w-full"
            onClick={onReset}
          >
            <HelpCircle className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
        </div>
      </ScrollArea>
    </div>
  );
}