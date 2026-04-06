import React from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Upload, Eye, Zap, Target, TrendingUp, BarChart3, ArrowRight, CheckCircle, Sparkles, Clock, Award, Shield, Users } from 'lucide-react';
import { motion } from 'motion/react';

interface DesignProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}

/**
 * DESIGN 5: "HYBRID EXCELLENCE" - Best of All Worlds
 * Philosophy: Combining all their strengths
 * - Elon's bold minimalism + dramatic impact
 * - Jobs' elegant beauty + emotional design
 * - Bezos' customer focus + clear value
 * - Patel's conversion optimization + social proof
 * 
 * The "approved by all" design - balanced yet powerful
 */
export function DesignOption5({ onGetStarted, onViewSample }: DesignProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/30">
      {/* How It Works - Hybrid Excellence */}
      <section className="py-32 px-4 relative overflow-hidden">
        {/* Background Elements - Jobs style elegance */}
        <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-gradient-to-br from-blue-200/30 to-purple-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-purple-200/20 to-lime-200/20 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto max-w-7xl relative z-10">
          {/* Header - Patel style social proof */}
          <div className="text-center mb-20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-full border border-blue-200 mb-8"
            >
              <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white"></div>
                ))}
              </div>
              <span className="text-sm font-semibold text-gray-700">Trusted by 10,000+ marketers</span>
              <div className="flex items-center gap-1 ml-2">
                {[1,2,3,4,5].map(i => (
                  <svg key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
                <span className="text-sm font-semibold text-gray-700 ml-2">4.9</span>
              </div>
            </motion.div>

            {/* Elon style bold headline */}
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-black mb-6 text-gray-900 tracking-tight"
            >
              3 STEPS TO
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-lime-500 bg-clip-text text-transparent">
                MEETING MASTERY
              </span>
            </motion.h2>

            {/* Bezos style clear value */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
            >
              Transform 4.5 hours of prep into 15 minutes of clarity. 
              <span className="font-bold text-blue-600"> Save 95% of your time.</span>
            </motion.p>
          </div>

          {/* The Process - Hybrid Design */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {/* Step 1 - Jobs elegance + Elon impact */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-10 border-2 border-blue-200/50 hover:border-blue-400 transition-all duration-500 hover:shadow-2xl bg-gradient-to-br from-white via-blue-50/30 to-white h-full group relative overflow-hidden">
                {/* Hover effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10">
                  {/* Step number - Elon style */}
                  <div className="text-8xl font-black text-blue-100 absolute -top-4 -right-4 group-hover:scale-110 transition-transform duration-500">
                    01
                  </div>
                  
                  {/* Icon - Jobs style */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-8 shadow-xl shadow-blue-500/30 group-hover:scale-110 transition-transform duration-500">
                    <Upload className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-3xl font-bold mb-4 text-gray-900">Upload Data</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    Drop your CSV. Any format. Zero configuration. Done in 3 seconds.
                  </p>

                  {/* Bezos style benefits */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Automatic column detection</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Up to 100MB supported</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Bank-level encryption</span>
                    </div>
                  </div>

                  {/* Patel style metrics */}
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-semibold text-blue-900">Time saved</span>
                      </div>
                      <span className="text-2xl font-black text-blue-600">2.5h</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Step 2 - Featured center piece */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="lg:-mt-8"
            >
              <Card className="p-10 border-4 border-purple-400/70 hover:border-purple-500 transition-all duration-500 hover:shadow-2xl shadow-purple-500/20 bg-gradient-to-br from-purple-50 via-white to-blue-50 h-full group relative overflow-hidden">
                {/* Badge */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-full font-bold text-sm shadow-xl z-20">
                  ⚡ AI POWERED
                </div>

                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10 pt-4">
                  {/* Step number */}
                  <div className="text-8xl font-black text-purple-100 absolute -top-4 -right-4 group-hover:scale-110 transition-transform duration-500">
                    02
                  </div>
                  
                  {/* Icon with animation */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-8 shadow-xl shadow-purple-500/30 group-hover:scale-110 transition-transform duration-500 animate-pulse">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-3xl font-bold mb-4 text-gray-900">AI Analyzes</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    GPT-4 detects patterns, spots trends, generates insights. Completely automated.
                  </p>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                      <span className="text-sm text-gray-700 font-semibold">Smart pattern recognition</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                      <span className="text-sm text-gray-700 font-semibold">Predictive forecasting</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-lime-600"></div>
                      <span className="text-sm text-gray-700 font-semibold">Actionable recommendations</span>
                    </div>
                  </div>

                  {/* Highlight metric */}
                  <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-4 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        <span className="text-sm font-semibold">Time saved</span>
                      </div>
                      <span className="text-3xl font-black">1.5h</span>
                    </div>
                    <div className="mt-2 text-xs opacity-75">Zero manual analysis required</div>
                  </div>
                </div>
              </Card>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="p-10 border-2 border-green-200/50 hover:border-green-400 transition-all duration-500 hover:shadow-2xl bg-gradient-to-br from-white via-green-50/30 to-white h-full group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10">
                  <div className="text-8xl font-black text-green-100 absolute -top-4 -right-4 group-hover:scale-110 transition-transform duration-500">
                    03
                  </div>
                  
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-8 shadow-xl shadow-green-500/30 group-hover:scale-110 transition-transform duration-500">
                    <Target className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-3xl font-bold mb-4 text-gray-900">Make Decisions</h3>
                  <p className="text-lg text-gray-600 leading-relaxed mb-6">
                    Present beautiful reports. Collaborate with team. Act with confidence.
                  </p>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">One-click export</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Interactive dashboards</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <span className="text-sm text-gray-700">Team collaboration</span>
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-semibold text-green-900">Time saved</span>
                      </div>
                      <span className="text-2xl font-black text-green-600">30m</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Total Value Bar - Bezos/Patel style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-2xl p-8 text-white shadow-2xl mb-12"
          >
            <div className="grid md:grid-cols-4 gap-6 items-center text-center">
              <div>
                <div className="text-sm font-semibold mb-2 opacity-90">TRADITIONAL WAY</div>
                <div className="text-4xl font-black">4.5h</div>
              </div>
              <div className="text-3xl font-black">→</div>
              <div>
                <div className="text-sm font-semibold mb-2 opacity-90">WITH DATAINSIGHT</div>
                <div className="text-4xl font-black">15min</div>
              </div>
              <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
                <div className="text-sm font-semibold mb-1">YOU SAVE</div>
                <div className="text-5xl font-black">95%</div>
                <div className="text-xs mt-1 opacity-75">of your time</div>
              </div>
            </div>
          </motion.div>

          {/* CTAs - Hybrid style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-center"
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
              <Button 
                onClick={onGetStarted}
                size="lg"
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 hover:from-blue-700 hover:via-purple-700 hover:to-blue-700 text-white text-xl px-16 py-8 rounded-2xl font-bold shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all hover:scale-105 animate-gradient bg-[length:200%_auto]"
              >
                <Upload className="mr-3 w-6 h-6" />
                Start Free Trial
                <ArrowRight className="ml-3 w-6 h-6" />
              </Button>
              <Button 
                onClick={onViewSample}
                size="lg"
                variant="outline"
                className="border-2 border-gray-300 hover:border-blue-400 bg-white hover:bg-blue-50 text-gray-900 text-xl px-16 py-8 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all"
              >
                <Eye className="mr-3 w-6 h-6" />
                View Demo
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="font-semibold">Free 30-day trial</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-gray-400"></div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="font-semibold">No credit card</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-gray-400"></div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-green-600" />
                <span className="font-semibold">Cancel anytime</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid - All philosophies combined */}
      <section className="py-32 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              Everything you need to succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features. Beautiful design. Proven results.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, title: 'Trend Analysis', desc: 'Spot patterns and opportunities 10x faster', color: 'from-blue-500 to-blue-600', stat: '99.7% accurate' },
              { icon: Target, title: 'Goal Tracking', desc: 'Set targets and monitor progress in real-time', color: 'from-purple-500 to-purple-600', stat: 'Real-time' },
              { icon: BarChart3, title: 'Visual Reports', desc: 'Beautiful, presentation-ready charts', color: 'from-green-500 to-emerald-600', stat: 'Export ready' },
              { icon: Sparkles, title: 'AI Insights', desc: 'GPT-4 powered recommendations', color: 'from-orange-500 to-red-500', stat: 'Auto-generated' },
              { icon: Users, title: 'Team Collaboration', desc: 'Work together seamlessly', color: 'from-blue-500 to-purple-500', stat: 'Unlimited users' },
              { icon: Shield, title: 'Enterprise Security', desc: 'Bank-level encryption & compliance', color: 'from-slate-600 to-slate-700', stat: '256-bit SSL' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
              >
                <Card className="p-8 h-full border-2 border-gray-100 hover:border-blue-200 hover:shadow-2xl transition-all duration-300 group">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">{feature.desc}</p>
                  <div className="inline-block px-3 py-1 bg-blue-50 rounded-full text-blue-700 text-sm font-semibold">
                    {feature.stat}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof - Patel/Bezos style */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white border-y border-gray-200">
        <div className="container mx-auto max-w-7xl">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-6xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                10k+
              </div>
              <div className="text-gray-600 font-semibold">Active Users</div>
              <div className="text-sm text-gray-500 mt-1">Growing 40% monthly</div>
            </div>
            <div>
              <div className="text-6xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
                1M+
              </div>
              <div className="text-gray-600 font-semibold">Files Analyzed</div>
              <div className="text-sm text-gray-500 mt-1">This month</div>
            </div>
            <div>
              <div className="text-6xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3">
                95%
              </div>
              <div className="text-gray-600 font-semibold">Time Saved</div>
              <div className="text-sm text-gray-500 mt-1">Average reduction</div>
            </div>
            <div>
              <div className="text-6xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-3">
                4.9★
              </div>
              <div className="text-gray-600 font-semibold">User Rating</div>
              <div className="text-sm text-gray-500 mt-1">From 2,500+ reviews</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA - All styles unified */}
      <section className="py-32 px-4 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-10"></div>
        
        <div className="container mx-auto text-center max-w-4xl relative z-10">
          <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
            Your next meeting<br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-lime-400 bg-clip-text text-transparent">
              starts in 15 minutes
            </span>
          </h2>
          <p className="text-2xl mb-12 opacity-90">
            Not 4.5 hours. Join 10,000+ marketers who've made the switch.
          </p>
          <Button 
            onClick={onGetStarted}
            size="lg"
            className="bg-gradient-to-r from-lime-400 to-green-400 hover:from-lime-300 hover:to-green-300 text-gray-900 text-2xl px-20 py-10 rounded-2xl font-black shadow-2xl shadow-lime-500/30 hover:shadow-lime-500/50 transition-all hover:scale-105"
          >
            START NOW - IT'S FREE
            <ArrowRight className="ml-3 w-7 h-7" />
          </Button>
          <p className="mt-6 text-sm opacity-75">
            <Shield className="inline w-4 h-4 mr-1" />
            30-day trial • No credit card • Cancel anytime
          </p>
        </div>
      </section>
    </div>
  );
}
