"use client";

import React, { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Calculator,
  Hash,
  TreePine,
  Binary,
  Square,
  Triangle,
  Infinity,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import type { NumberInsight } from "@/types";
import {
  isPrime,
  getPrimeFactors,
  getAllFactors,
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

interface NumberInsightDialogProps {
  insight: NumberInsight | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NumberInsightDialog({ insight, open, onOpenChange }: NumberInsightDialogProps) {
  if (!insight) return null;

  const factors = useMemo(() => getAllFactors(insight.value), [insight.value]);
  const primeFactors = useMemo(() => getPrimeFactors(insight.value), [insight.value]);
  const divisorCount = useMemo(() => getDivisorCount(insight.value), [insight.value]);
  const sumOfDivisors = useMemo(() => getSumOfDivisors(insight.value), [insight.value]);
  const eulerTotient = useMemo(() => getEulerTotient(insight.value), [insight.value]);

  const propertyRows = [
    { label: 'Value', value: insight.value.toLocaleString(), icon: <Hash className="h-4 w-4" /> },
    { label: 'Prime?', value: insight.isPrime ? 'Yes ✓' : 'No ✗', icon: insight.isPrime ? <Sparkles className="h-4 w-4 text-green-400" /> : <HelpCircle className="h-4 w-4 text-orange-400" /> },
    { label: 'Coordinates', value: `(${insight.coordinates.x}, ${insight.coordinates.y})`, icon: <Square className="h-4 w-4" /> },
    { label: 'Spiral Index', value: insight.sequenceIndex.toLocaleString(), icon: <Calculator className="h-4 w-4" /> },
    { label: 'Digit Sum', value: insight.digitSum.toString(), icon: <Hash className="h-4 w-4" /> },
    { label: 'Digital Root', value: insight.digitalRoot.toString(), icon: <Calculator className="h-4 w-4" /> },
    { label: 'Binary', value: insight.binaryRepresentation, icon: <Binary className="h-4 w-4" /> },
    { label: 'Hexadecimal', value: insight.hexRepresentation.toUpperCase(), icon: <Hash className="h-4 w-4" /> },
    { label: 'Roman Numeral', value: insight.romanNumeral || 'N/A (too large)', icon: <HelpCircle className="h-4 w-4" /> },
  ];

  const divisorRows = [
    { label: 'Divisor Count (τ)', value: divisorCount.toLocaleString() },
    { label: 'Sum of Divisors (σ)', value: sumOfDivisors.toLocaleString() },
    { label: 'Euler Totient (φ)', value: eulerTotient.toLocaleString() },
    { label: 'Proper Divisors Sum', value: (sumOfDivisors - insight.value).toLocaleString() },
    { label: 'Deficient/Perfect/Abundant', value: sumOfDivisors - insight.value < insight.value ? 'Deficient' : sumOfDivisors - insight.value === insight.value ? 'Perfect ✨' : 'Abundant' },
  ];

  const factorRows = [
    { label: 'Total Factors', value: factors.length.toString() },
    { label: 'Prime Factors', value: primeFactors.length.toString() },
    { label: 'All Factors', value: factors.length > 20 ? `${factors.slice(0, 20).join(', ')}...` : factors.join(', ') },
  ];

  const sequenceRows = [
    { 
      label: 'Perfect Square', 
      value: insight.isPerfectSquare ? `Yes (${Math.sqrt(insight.value)}²)` : 'No', 
      matched: insight.isPerfectSquare 
    },
    { 
      label: 'Triangular Number', 
      value: insight.isTriangular 
        ? `Yes (T_${Math.floor((Math.sqrt(8 * insight.value + 1) - 1) / 2)})` 
        : 'No', 
      matched: insight.isTriangular 
    },
    { 
      label: 'Fibonacci Number', 
      value: insight.isFibonacci ? 'Yes' : 'No', 
      matched: insight.isFibonacci 
    },
    { 
      label: 'Mersenne Prime', 
      value: insight.isMersenne 
        ? `Yes (2^${Math.log2(insight.value + 1)} - 1)` 
        : 'No', 
      matched: insight.isMersenne 
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5 text-primary" />
            Number Analysis: <span className="font-mono">{insight.value.toLocaleString()}</span>
          </DialogTitle>
          <DialogDescription>
            Spiral coordinates: ({insight.coordinates.x}, {insight.coordinates.y}) • Index: {insight.sequenceIndex} • 
            {insight.isPrime ? '🔬 Prime Number' : '🔢 Composite Number'}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="properties" className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="properties"><HelpCircle className="h-4 w-4 mr-1" />Properties</TabsTrigger>
            <TabsTrigger value="divisors"><Calculator className="h-4 w-4 mr-1" />Divisors</TabsTrigger>
            <TabsTrigger value="factors"><TreePine className="h-4 w-4 mr-1" />Factors</TabsTrigger>
            <TabsTrigger value="sequences"><Infinity className="h-4 w-4 mr-1" />Sequences</TabsTrigger>
          </TabsList>

          <TabsContent value="properties" className="flex-1 overflow-auto p-4">
            <div className="space-y-3">
              {propertyRows.map((row, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded bg-muted">{row.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-muted-foreground">{row.label}</div>
                    <div className="font-mono text-sm break-all">{row.value}</div>
                  </div>
                </div>
              ))}

              <Separator className="my-4" />
              
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <StatCard label="Is Prime" value={insight.isPrime ? 'Yes' : 'No'} icon={insight.isPrime ? <Sparkles className="h-5 w-5 text-green-400" /> : <HelpCircle className="h-5 w-5 text-orange-400" />} />
                <StatCard label="Perfect Square" value={insight.isPerfectSquare ? 'Yes' : 'No'} icon={<Square className="h-5 w-5" />} />
                <StatCard label="Triangular" value={insight.isTriangular ? 'Yes' : 'No'} icon={<Triangle className="h-5 w-5" />} />
                <StatCard label="Fibonacci" value={insight.isFibonacci ? 'Yes' : 'No'} icon={<Infinity className="h-5 w-5" />} />
                <StatCard label="Mersenne" value={insight.isMersenne ? 'Yes' : 'No'} icon={<Sparkles className="h-5 w-5" />} />
                <StatCard label="Twin Prime" value={insight.isPrime && (isPrime(insight.value - 2) || isPrime(insight.value + 2)) ? 'Yes' : 'No'} icon={<Hash className="h-5 w-5" />} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="divisors" className="flex-1 overflow-auto p-4">
            <div className="space-y-3">
              {divisorRows.map((row, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="text-sm text-muted-foreground">{row.label}</div>
                  <div className="font-mono text-sm font-medium">{row.value}</div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="factors" className="flex-1 overflow-auto p-4">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><TreePine className="h-5 w-5" />Prime Factorization</CardTitle>
                </CardHeader>
                <CardContent>
                  {primeFactors.length === 0 ? (
                    <p className="text-muted-foreground">No prime factors (value &lt; 2)</p>
                  ) : (
                    <div className="space-y-2">
                      {primeFactors.map(({ prime, exponent }, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded bg-muted/50">
                          <span className="font-mono">{prime}</span>
                          <span className="text-muted-foreground">×</span>
                          <span className="font-mono">
                            {exponent > 1 ? (
                              <>
                                {prime}<sup>{exponent}</sup>
                              </>
                            ) : (
                              prime
                            )}
                          </span>
                          <span className="font-medium text-primary">
                            {exponent > 1 ? `${prime}^{exponent}` : prime}
                          </span>
                        </div>
                      ))}
                      <Separator className="my-2" />
                      <div className="flex items-center justify-between font-mono text-lg">
                        <span>=</span>
                        <span className="text-primary">{insight.value.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Hash className="h-5 w-5" />All Divisors ({factors.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1">
                    {factors.slice(0, 50).map((factor, i) => (
                      <span 
                        key={i} 
                        className={cn(
                          "px-2 py-1 rounded text-sm font-mono border",
                          factor === 1 || factor === insight.value 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-muted border-border hover:bg-muted-foreground/10"
                        )}
                      >
                        {factor}
                      </span>
                    ))}
                    {factors.length > 50 && (
                      <span className="px-2 py-1 rounded text-sm text-muted-foreground border bg-muted">
                        ... and {factors.length - 50} more
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sequences" className="flex-1 overflow-auto p-4">
            <div className="space-y-3">
              {sequenceRows.map((row, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg",
                    row.matched ? "bg-green-500/10 border border-green-500/20" : "bg-muted/50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {row.matched && <Sparkles className="h-4 w-4 text-green-400" />}
                    <span className="text-sm text-muted-foreground">{row.label}</span>
                  </div>
                  <div className={cn("font-mono text-sm", row.matched ? "text-green-400 font-medium" : "")}>
                    {row.value}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 p-3 rounded-lg bg-muted/50 border">
      <div className="text-primary">{icon}</div>
      <div className="font-mono text-sm font-medium">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}