import React from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Upload, Eye, Zap, Target, TrendingUp, BarChart3, ArrowRight, Check, Sparkles } from 'lucide-react';
import { TestimonialsSection } from '../TestimonialsSection';

interface DesignProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}

/**
 * DESIGN 1: "ELON MINIMALIST" - Bold, Future-Forward, Maximum Impact
 * Philosophy: "The best part is no part" - Extreme minimalism with bold statements
 * - Massive typography with dramatic spacing
 * - Black/white base with electric accent pops
 * - Asymmetric layouts that break the grid
 * - Numbers and data front-and-center
 */
export function DesignOption1({ onGetStarted, onViewSample }: DesignProps) {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* How It Works - Radical Simplification */}
      <section className="py-32 px-4 bg-black relative overflow-hidden">
        {/* Electric grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20"></div>
        
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="mb-20">
            <div className="text-lime-400 text-sm font-mono mb-4 tracking-widest">THE SYSTEM</div>
            <h2 className="text-7xl md:text-9xl font-black mb-6 leading-none tracking-tight">
              3 STEPS
            </h2>
            <p className="text-2xl text-slate-400 max-w-2xl">No complexity. No friction. Just results.</p>
          </div>

          {/* Steps - Asymmetric Grid */}
          <div className="space-y-8">
            <div className="grid md:grid-cols-3 gap-4">
              {/* Step 1 - Takes full width on first row */}
              <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 p-12 rounded-3xl border border-slate-700 hover:border-lime-400/50 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-lime-400/5 rounded-full blur-3xl group-hover:bg-lime-400/10 transition-all"></div>
                <div className="relative z-10">
                  <div className="text-8xl font-black text-lime-400 mb-4">01</div>
                  <h3 className="text-4xl font-bold mb-4">Upload CSV</h3>
                  <p className="text-xl text-slate-400">Drag. Drop. Done. 100MB max. Zero configuration required.</p>
                  <div className="mt-8 flex items-center gap-4">
                    <div className="px-4 py-2 bg-lime-400/10 rounded-full text-lime-400 text-sm font-mono">
                      &lt; 3 seconds
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2 - Stacked vertically */}
              <div className="md:row-span-2 bg-gradient-to-br from-blue-900/50 to-purple-900/50 p-12 rounded-3xl border border-blue-500/50 hover:border-blue-400 transition-all group relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl group-hover:bg-blue-400/20 transition-all"></div>
                <div className="relative z-10 h-full flex flex-col justify-between">
                  <div>
                    <div className="text-8xl font-black text-blue-400 mb-4">02</div>
                    <h3 className="text-4xl font-bold mb-4">AI Analysis</h3>
                    <p className="text-xl text-slate-400">Neural networks detect patterns. Machine learning optimizes insights. Automation handles everything.</p>
                  </div>
                  <div className="mt-8">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-5 h-5 text-blue-400" />
                      <span className="text-sm text-blue-400 font-mono">INSTANT PROCESSING</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      <span className="text-sm text-purple-400 font-mono">GPT-4 POWERED</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 p-12 rounded-3xl border border-slate-700 hover:border-purple-400/50 transition-all group relative overflow-hidden">
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400/5 rounded-full blur-3xl group-hover:bg-purple-400/10 transition-all"></div>
                <div className="relative z-10">
                  <div className="text-8xl font-black text-purple-400 mb-4">03</div>
                  <h3 className="text-4xl font-bold mb-4">Act on Insights</h3>
                  <p className="text-xl text-slate-400">Visualizations. Recommendations. Decisions. All in one interface.</p>
                  <div className="mt-8 grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-lime-400">∞</div>
                      <div className="text-xs text-slate-500 mt-1">Charts</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-400">10x</div>
                      <div className="text-xs text-slate-500 mt-1">Faster</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-400">100%</div>
                      <div className="text-xs text-slate-500 mt-1">Automated</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-20 text-center">
            <Button 
              onClick={onGetStarted}
              size="lg"
              className="bg-lime-400 hover:bg-lime-300 text-black text-xl px-16 py-8 rounded-2xl font-bold shadow-[0_0_50px_rgba(163,230,53,0.3)] hover:shadow-[0_0_80px_rgba(163,230,53,0.5)] transition-all hover:scale-105"
            >
              START NOW
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features - Data-Driven Grid */}
      <section className="py-32 px-4 bg-slate-950">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <div className="text-blue-400 text-sm font-mono mb-4 tracking-widest">CAPABILITIES</div>
            <h2 className="text-6xl md:text-8xl font-black mb-6">PERFORMANCE</h2>
          </div>

          {/* Metric Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-lime-400/50 transition-all">
              <TrendingUp className="w-12 h-12 text-lime-400 mb-6" />
              <h3 className="text-2xl font-bold mb-3">Trend Detection</h3>
              <p className="text-slate-400 mb-6">Advanced pattern recognition identifies opportunities before your competitors.</p>
              <div className="flex items-center gap-2 text-lime-400 font-mono text-sm">
                <Check className="w-4 h-4" />
                <span>99.7% Accuracy</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-blue-400/50 transition-all">
              <Target className="w-12 h-12 text-blue-400 mb-6" />
              <h3 className="text-2xl font-bold mb-3">Goal Tracking</h3>
              <p className="text-slate-400 mb-6">Set targets. Monitor progress. Achieve objectives. Simple.</p>
              <div className="flex items-center gap-2 text-blue-400 font-mono text-sm">
                <Check className="w-4 h-4" />
                <span>Real-time Updates</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-purple-400/50 transition-all">
              <BarChart3 className="w-12 h-12 text-purple-400 mb-6" />
              <h3 className="text-2xl font-bold mb-3">Visual Reports</h3>
              <p className="text-slate-400 mb-6">Export-ready charts. Board-ready presentations. C-suite approved.</p>
              <div className="flex items-center gap-2 text-purple-400 font-mono text-sm">
                <Check className="w-4 h-4" />
                <span>1-Click Export</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-32 px-4 bg-black border-y border-slate-800">
        <div className="container mx-auto max-w-7xl">
          <div className="grid md:grid-cols-4 gap-12 text-center">
            <div>
              <div className="text-6xl font-black text-lime-400 mb-2">10k+</div>
              <div className="text-slate-400 text-sm uppercase tracking-wider">Active Users</div>
            </div>
            <div>
              <div className="text-6xl font-black text-blue-400 mb-2">1M+</div>
              <div className="text-slate-400 text-sm uppercase tracking-wider">Files Analyzed</div>
            </div>
            <div>
              <div className="text-6xl font-black text-purple-400 mb-2">99.9%</div>
              <div className="text-slate-400 text-sm uppercase tracking-wider">Uptime</div>
            </div>
            <div>
              <div className="text-6xl font-black text-lime-400 mb-2">4.9★</div>
              <div className="text-slate-400 text-sm uppercase tracking-wider">User Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-4 bg-gradient-to-b from-black to-slate-950">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
            FUTURE<br />
            <span className="text-lime-400">NOW</span>
          </h2>
          <p className="text-2xl text-slate-400 mb-12">
            Stop wasting time. Start making decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={onGetStarted}
              className="bg-lime-400 hover:bg-lime-300 text-black text-xl px-12 py-8 rounded-2xl font-bold"
            >
              <Upload className="mr-2 w-6 h-6" />
              BEGIN ANALYSIS
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={onViewSample}
              className="border-2 border-slate-700 hover:border-lime-400 bg-transparent text-white text-xl px-12 py-8 rounded-2xl font-bold"
            >
              <Eye className="mr-2 w-6 h-6" />
              VIEW DEMO
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
