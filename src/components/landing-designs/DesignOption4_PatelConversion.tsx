import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Upload, Eye, Zap, Target, TrendingUp, BarChart3, CheckCircle, ArrowRight, Play, Lock, Users, Award, Clock, Sparkles, Mail } from 'lucide-react';

interface DesignProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}

/**
 * DESIGN 4: "NEIL PATEL CONVERSION" - Maximum Conversion Focus
 * Philosophy: "Content is king, but conversion is queen"
 * - Multiple CTAs strategically placed
 * - Social proof everywhere
 * - Urgency and scarcity elements
 * - Lead magnets and email capture
 * - Before/After comparisons
 * - Clear ROI calculations
 */
export function DesignOption4({ onGetStarted, onViewSample }: DesignProps) {
  const [email, setEmail] = useState('');

  return (
    <div className="min-h-screen bg-white">
      {/* How It Works - Conversion Optimized */}
      <section className="py-16 px-4 bg-gradient-to-b from-white via-orange-50/20 to-blue-50/20">
        <div className="container mx-auto max-w-7xl">
          {/* Urgency Banner */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-center py-3 px-4 rounded-xl mb-12 shadow-lg">
            <p className="text-sm md:text-base font-bold">
              🔥 LIMITED TIME: Join 432 marketers who signed up this week and get AI insights FREE for 30 days!
            </p>
          </div>

          {/* Section Header with Social Proof */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="flex -space-x-2">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white"></div>
                ))}
              </div>
              <span className="text-sm font-semibold text-gray-700">10,247+ marketers trust DataInsight</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-gray-900">
              How to Save <span className="text-blue-600 underline decoration-blue-400 decoration-4">4.5 Hours</span> Per Week
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto font-medium">
              Follow this <span className="bg-yellow-200 px-1">proven 3-step system</span> used by 10,000+ marketers
            </p>
            
            {/* Star Rating */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => (
                  <svg key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
              </div>
              <span className="text-sm font-semibold text-gray-700">4.9/5 from 2,847 reviews</span>
            </div>
          </div>

          {/* The 3-Step Process - Conversion Style */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Step 1 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-black shadow-xl z-10">
                1
              </div>
              <Card className="p-8 pt-12 border-2 border-blue-200 hover:border-blue-400 transition-all hover:shadow-2xl bg-gradient-to-br from-white to-blue-50/50 h-full">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-black mb-3 text-gray-900">Upload Your CSV</h3>
                <p className="text-gray-700 mb-6 text-lg leading-relaxed">
                  Drag & drop any marketing data file. Our AI automatically detects all your KPIs.
                </p>
                
                <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-blue-900">Time Required:</span>
                    <span className="text-2xl font-black text-blue-600">3 sec</span>
                  </div>
                  <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: '5%' }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Zero setup or configuration</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Works with any CSV format</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">100% secure & encrypted</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Step 2 - Featured */}
            <div className="relative lg:-mt-4">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg z-10">
                MOST POWERFUL
              </div>
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-black shadow-xl z-10">
                2
              </div>
              <Card className="p-8 pt-12 border-4 border-purple-400 hover:border-purple-500 transition-all hover:shadow-2xl bg-gradient-to-br from-purple-50 to-blue-50 h-full">
                <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg animate-pulse">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-black mb-3 text-gray-900">AI Generates Insights</h3>
                <p className="text-gray-700 mb-6 text-lg leading-relaxed">
                  GPT-4 analyzes trends, detects anomalies, and creates actionable recommendations.
                </p>
                
                <div className="bg-purple-50 rounded-xl p-4 mb-6 border border-purple-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-purple-900">Time Required:</span>
                    <span className="text-2xl font-black text-purple-600">0 sec</span>
                  </div>
                  <div className="h-2 bg-purple-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full animate-pulse" style={{ width: '100%' }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 font-semibold">Automatic trend detection</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 font-semibold">Smart recommendations</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 font-semibold">Predictive forecasting</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-purple-200">
                  <div className="flex items-center gap-2 text-purple-700">
                    <Zap className="w-5 h-5" />
                    <span className="text-sm font-bold">SAVES YOU 3+ HOURS</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-green-600 rounded-full flex items-center justify-center text-white text-2xl font-black shadow-xl z-10">
                3
              </div>
              <Card className="p-8 pt-12 border-2 border-green-200 hover:border-green-400 transition-all hover:shadow-2xl bg-gradient-to-br from-white to-green-50/50 h-full">
                <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <Target className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-black mb-3 text-gray-900">Present & Win</h3>
                <p className="text-gray-700 mb-6 text-lg leading-relaxed">
                  Export beautiful reports. Wow your team. Make data-driven decisions instantly.
                </p>
                
                <div className="bg-green-50 rounded-xl p-4 mb-6 border border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-green-900">Time Required:</span>
                    <span className="text-2xl font-black text-green-600">5 min</span>
                  </div>
                  <div className="h-2 bg-green-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-600 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">One-click report export</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Presentation-ready charts</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Share with your team</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* ROI Calculator */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-8 border-2 border-yellow-300 mb-12">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-black text-gray-900 mb-2">💰 Calculate Your Savings</h3>
              <p className="text-gray-700">See exactly how much time (and money) you'll save</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="text-center bg-white rounded-xl p-6 shadow-lg">
                <div className="text-sm text-gray-600 mb-2">Old Way</div>
                <div className="text-4xl font-black text-red-600 mb-1">4.5h</div>
                <div className="text-xs text-gray-500">per meeting prep</div>
              </div>
              
              <div className="text-center bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 shadow-lg text-white">
                <div className="text-sm opacity-90 mb-2">With DataInsight</div>
                <div className="text-4xl font-black mb-1">15min</div>
                <div className="text-xs opacity-75">total time needed</div>
              </div>
              
              <div className="text-center bg-white rounded-xl p-6 shadow-lg">
                <div className="text-sm text-gray-600 mb-2">You Save</div>
                <div className="text-4xl font-black text-green-600 mb-1">4.25h</div>
                <div className="text-xs text-gray-500">= $170/meeting @ $40/hr</div>
              </div>
            </div>

            <div className="text-center mt-6">
              <p className="text-lg font-bold text-gray-900">
                Weekly meetings? That's <span className="text-green-600 text-2xl">$680/month</span> saved! 🚀
              </p>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="text-center">
            <Button 
              onClick={onGetStarted}
              size="lg"
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-2xl px-16 py-10 rounded-2xl font-black shadow-2xl hover:shadow-orange-500/50 transition-all hover:scale-105 animate-pulse"
            >
              <Upload className="mr-3 w-7 h-7" />
              YES! Start Saving Time Now
              <ArrowRight className="ml-3 w-7 h-7" />
            </Button>
            <p className="mt-4 text-sm text-gray-600 font-semibold">
              ✅ Free 30-day trial • ✅ No credit card required • ✅ Setup in 60 seconds
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Join 432 marketers who signed up this week
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof Overdrive */}
      <section className="py-16 px-4 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black mb-3 text-gray-900">
              Why 10,247 Marketers Choose DataInsight
            </h2>
            <p className="text-xl text-gray-700">Real results. Real people. Real ROI.</p>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <div className="text-center bg-white rounded-xl p-6 shadow-lg border-2 border-blue-200">
              <div className="text-5xl font-black text-blue-600 mb-2">10k+</div>
              <div className="text-sm font-bold text-gray-700">Happy Users</div>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-lg border-2 border-purple-200">
              <div className="text-5xl font-black text-purple-600 mb-2">1M+</div>
              <div className="text-sm font-bold text-gray-700">Files Analyzed</div>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-lg border-2 border-green-200">
              <div className="text-5xl font-black text-green-600 mb-2">95%</div>
              <div className="text-sm font-bold text-gray-700">Time Saved</div>
            </div>
            <div className="text-center bg-white rounded-xl p-6 shadow-lg border-2 border-orange-200">
              <div className="text-5xl font-black text-orange-600 mb-2">4.9★</div>
              <div className="text-sm font-bold text-gray-700">User Rating</div>
            </div>
          </div>

          {/* Video/Demo CTA */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-12 text-center text-white mb-12">
            <h3 className="text-3xl font-black mb-4">Watch How It Works (2 min demo)</h3>
            <p className="text-lg mb-8 opacity-90">See a real marketer save 4 hours using DataInsight</p>
            <Button 
              onClick={onViewSample}
              size="lg"
              className="bg-white hover:bg-gray-100 text-gray-900 text-xl px-12 py-8 rounded-xl font-bold"
            >
              <Play className="mr-2 w-6 h-6" />
              Watch Demo Video
            </Button>
          </div>

          {/* Feature Grid with Benefits */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, title: 'AI Trend Detection', benefit: 'Spot opportunities 10x faster', color: 'blue' },
              { icon: Target, title: 'Smart Goal Tracking', benefit: 'Hit targets more often', color: 'purple' },
              { icon: BarChart3, title: 'Beautiful Reports', benefit: 'Impress every stakeholder', color: 'green' },
              { icon: Clock, title: 'Save 4.5 Hours/Week', benefit: '$680/month time savings', color: 'orange' },
              { icon: Lock, title: 'Bank-Level Security', benefit: '256-bit encryption', color: 'blue' },
              { icon: Users, title: 'Team Collaboration', benefit: 'Work together seamlessly', color: 'purple' },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border-2 border-gray-200 hover:border-blue-400 transition-all hover:shadow-xl">
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}-100 flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
                </div>
                <h4 className="text-lg font-black mb-2 text-gray-900">{feature.title}</h4>
                <p className="text-gray-700 font-medium">{feature.benefit}</p>
                <div className="mt-3">
                  <CheckCircle className="w-5 h-5 text-green-600 inline" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Email Capture Lead Magnet */}
      <section className="py-16 px-4 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto max-w-3xl text-center">
          <div className="inline-block bg-yellow-400 text-gray-900 px-4 py-2 rounded-full font-black text-sm mb-6">
            🎁 FREE BONUS
          </div>
          <h2 className="text-3xl md:text-4xl font-black mb-4">
            Get Our "Meeting Prep Mastery" Guide
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Learn the exact system 10,000+ marketers use to prepare for meetings in under 15 minutes
          </p>
          
          <div className="bg-white rounded-2xl p-8 max-w-md mx-auto">
            <div className="flex gap-3 mb-4">
              <Input 
                type="email"
                placeholder="Enter your email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12 text-lg"
              />
              <Button 
                onClick={() => {
                  if (email) {
                    onGetStarted();
                  }
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 h-12 font-bold"
              >
                Get Free Guide
              </Button>
            </div>
            <p className="text-xs text-gray-600">
              <Lock className="inline w-3 h-3" /> Your email is 100% safe. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Final Urgency CTA */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-5xl">
          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-3xl p-12 border-4 border-orange-200 text-center">
            <div className="inline-block bg-red-600 text-white px-6 py-2 rounded-full font-black text-sm mb-6 animate-pulse">
              ⏰ LIMITED TIME OFFER
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-gray-900">
              Don't Waste Another 4.5 Hours This Week
            </h2>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
              Join the 432 marketers who signed up this week and transformed their workflow
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button 
                onClick={onGetStarted}
                size="lg"
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-2xl px-16 py-10 rounded-2xl font-black shadow-2xl hover:scale-105 transition-all"
              >
                <Upload className="mr-3 w-7 h-7" />
                Start Free Trial Now
              </Button>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-700 font-semibold">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>30-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>Cancel anytime</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>Setup in 60 seconds</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
