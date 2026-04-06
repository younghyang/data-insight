import React from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Upload, Eye, Zap, Target, TrendingUp, BarChart3, Sparkles, Users, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface DesignProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}

/**
 * DESIGN 2: "JOBS BEAUTY" - Elegant Simplicity, Emotional Connection
 * Philosophy: "Design is not just what it looks like, design is how it works"
 * - Premium white space with thoughtful hierarchy
 * - Soft gradients and glass morphism
 * - Focus on "why" before "what"
 * - Emotional storytelling through design
 */
export function DesignOption2({ onGetStarted, onViewSample }: DesignProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* How It Works - Elegant Story Flow */}
      <section className="py-40 px-4 bg-gradient-to-b from-white via-blue-50/30 to-purple-50/30 relative overflow-hidden">
        {/* Subtle gradient orbs */}
        <div className="absolute top-20 right-20 w-[600px] h-[600px] bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-[500px] h-[500px] bg-gradient-to-tr from-purple-200/15 to-blue-200/15 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto max-w-5xl relative z-10">
          {/* Intro */}
          <div className="text-center mb-32">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-block px-6 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full mb-8"
            >
              <span className="text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Beautifully Simple
              </span>
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-6xl font-semibold mb-6 text-gray-900 tracking-tight"
            >
              How it works
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
            >
              Three steps between you and clarity. We've removed everything that doesn't matter.
            </motion.p>
          </div>

          {/* Steps - Premium Cards */}
          <div className="space-y-16">
            {/* Step 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="relative"
            >
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="md:w-1/2">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white mb-6 shadow-xl shadow-blue-500/20">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-semibold mb-4 text-gray-900">Upload your data</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    Simply drag your CSV file. We'll take care of the rest. It's that simple because we believe complexity is the enemy of execution.
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>Less than 3 seconds</span>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    <div className="text-sm text-gray-500">Up to 100MB</div>
                  </div>
                </div>
                <div className="md:w-1/2">
                  <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-12 shadow-2xl shadow-blue-500/10 border border-blue-100/50 backdrop-blur-sm">
                    <div className="bg-white/60 rounded-2xl p-8 backdrop-blur-sm border border-white/60">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                      </div>
                      <div className="space-y-3">
                        <div className="h-4 bg-gradient-to-r from-blue-200 to-blue-100 rounded-full w-3/4"></div>
                        <div className="h-4 bg-gradient-to-r from-purple-200 to-purple-100 rounded-full w-full"></div>
                        <div className="h-4 bg-gradient-to-r from-blue-200 to-blue-100 rounded-full w-2/3"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="relative"
            >
              <div className="flex flex-col md:flex-row-reverse items-center gap-12">
                <div className="md:w-1/2">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white mb-6 shadow-xl shadow-purple-500/20">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-semibold mb-4 text-gray-900">Instant intelligence</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    Our AI doesn't just analyze—it understands. Pattern recognition, trend detection, and insights generation happen in milliseconds.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <div className="px-4 py-2 bg-purple-100 rounded-full text-purple-700 text-sm font-medium">
                      AI-Powered
                    </div>
                    <div className="px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium">
                      Real-time
                    </div>
                    <div className="px-4 py-2 bg-green-100 rounded-full text-green-700 text-sm font-medium">
                      Accurate
                    </div>
                  </div>
                </div>
                <div className="md:w-1/2">
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-12 shadow-2xl shadow-purple-500/10 border border-purple-100/50 backdrop-blur-sm">
                    <div className="bg-white/60 rounded-2xl p-8 backdrop-blur-sm border border-white/60">
                      <div className="flex items-center justify-between mb-6">
                        <Zap className="w-6 h-6 text-purple-600" />
                        <div className="text-xs text-purple-600 font-medium">Processing...</div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-500"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-3 bg-gradient-to-r from-purple-200 to-transparent rounded-full w-full"></div>
                            <div className="h-3 bg-gradient-to-r from-blue-200 to-transparent rounded-full w-2/3"></div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-500"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-3 bg-gradient-to-r from-blue-200 to-transparent rounded-full w-full"></div>
                            <div className="h-3 bg-gradient-to-r from-purple-200 to-transparent rounded-full w-3/4"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="relative"
            >
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="md:w-1/2">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white mb-6 shadow-xl shadow-green-500/20">
                    <Target className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-semibold mb-4 text-gray-900">Make decisions</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    Every chart, every metric, every insight is designed to help you act. Not just understand—but move forward with confidence.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-transparent rounded-2xl">
                      <div className="text-3xl font-semibold text-blue-600 mb-1">10x</div>
                      <div className="text-sm text-gray-600">Faster Decisions</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-transparent rounded-2xl">
                      <div className="text-3xl font-semibold text-purple-600 mb-1">100%</div>
                      <div className="text-sm text-gray-600">Actionable</div>
                    </div>
                  </div>
                </div>
                <div className="md:w-1/2">
                  <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-3xl p-12 shadow-2xl shadow-green-500/10 border border-green-100/50 backdrop-blur-sm">
                    <div className="bg-white/60 rounded-2xl p-8 backdrop-blur-sm border border-white/60">
                      <div className="mb-4">
                        <div className="text-xs text-gray-500 mb-2">Revenue Trend</div>
                        <div className="flex items-end gap-1 h-20">
                          {[40, 60, 45, 70, 55, 80, 90].map((height, i) => (
                            <div
                              key={i}
                              className="flex-1 bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg transition-all"
                              style={{ height: `${height}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">This Month</span>
                        <span className="text-green-600 font-semibold">+23%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* CTA */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="mt-32 text-center"
          >
            <Button 
              onClick={onGetStarted}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-12 py-7 rounded-2xl font-medium shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:scale-105"
            >
              Get Started
            </Button>
            <p className="mt-4 text-sm text-gray-500">No credit card required</p>
          </motion.div>
        </div>
      </section>

      {/* Features - Premium Grid */}
      <section className="py-40 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-semibold mb-6 text-gray-900">Everything you need</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features that feel effortless to use
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group p-8 rounded-3xl hover:bg-gradient-to-br hover:from-blue-50 hover:to-transparent transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/20">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">Trend Analysis</h3>
              <p className="text-gray-600 leading-relaxed">
                Understand what's changing and why it matters. Spot opportunities before they're obvious.
              </p>
            </div>

            <div className="group p-8 rounded-3xl hover:bg-gradient-to-br hover:from-purple-50 hover:to-transparent transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-purple-500/20">
                <Target className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">Goal Tracking</h3>
              <p className="text-gray-600 leading-relaxed">
                Set your targets and watch progress in real-time. Stay aligned with what matters most.
              </p>
            </div>

            <div className="group p-8 rounded-3xl hover:bg-gradient-to-br hover:from-green-50 hover:to-transparent transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-green-500/20">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-900">Beautiful Reports</h3>
              <p className="text-gray-600 leading-relaxed">
                Charts you'll actually want to share. Presentations that tell a story.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof - Refined */}
      <section className="py-32 px-4 bg-gradient-to-b from-gray-50 to-white border-y border-gray-100">
        <div className="container mx-auto max-w-6xl text-center">
          <div className="mb-16">
            <p className="text-gray-500 mb-4">Trusted by marketers at</p>
            <div className="flex items-center justify-center gap-12 opacity-40">
              <div className="text-2xl font-bold">COMPANY</div>
              <div className="text-2xl font-bold">BRAND</div>
              <div className="text-2xl font-bold">CORP</div>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            <div>
              <div className="text-5xl font-semibold text-gray-900 mb-2">10,000+</div>
              <div className="text-gray-600">Active users</div>
            </div>
            <div>
              <div className="text-5xl font-semibold text-gray-900 mb-2">1M+</div>
              <div className="text-gray-600">Analyses completed</div>
            </div>
            <div>
              <div className="text-5xl font-semibold text-gray-900 mb-2">4.9★</div>
              <div className="text-gray-600">Average rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-40 px-4 bg-gradient-to-b from-white to-blue-50/30">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-5xl md:text-6xl font-semibold mb-6 text-gray-900 leading-tight">
            Your next meeting<br />starts here
          </h2>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Stop preparing. Start performing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={onGetStarted}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-12 py-7 rounded-2xl font-medium shadow-2xl shadow-blue-500/25"
            >
              Begin Your Analysis
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={onViewSample}
              className="border-2 border-gray-300 hover:border-gray-400 bg-white text-gray-900 text-lg px-12 py-7 rounded-2xl font-medium"
            >
              View Sample
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
