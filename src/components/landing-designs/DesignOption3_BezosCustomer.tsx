import React from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Upload, Eye, Zap, Target, TrendingUp, BarChart3, Clock, CheckCircle, Star, Award, Users, ArrowRight, Shield } from 'lucide-react';

interface DesignProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}

/**
 * DESIGN 3: "BEZOS CUSTOMER-OBSESSED" - Clear Value, Data-Driven, Trust
 * Philosophy: "Start with the customer and work backwards"
 * - Ultra-clear value propositions
 * - Data and metrics everywhere
 * - Customer testimonials front and center
 * - Trust signals and guarantees
 * - Conversion-optimized layout
 */
export function DesignOption3({ onGetStarted, onViewSample }: DesignProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* How It Works - Value-First */}
      <section className="py-20 px-4 bg-gradient-to-b from-orange-50/30 via-white to-blue-50/30">
        <div className="container mx-auto max-w-7xl">
          {/* Value Proposition Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 rounded-full mb-6">
              <Award className="w-4 h-4 text-orange-600" />
              <span className="text-sm font-semibold text-orange-900">PROVEN PROCESS</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
              Save 95% of your prep time
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              The average marketer spends <span className="font-bold text-orange-600">4.5 hours</span> preparing for meetings. 
              With DataInsight, you'll be done in <span className="font-bold text-blue-600">15 minutes</span>.
            </p>
          </div>

          {/* Process Cards with Benefits */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* Step 1 */}
            <Card className="p-8 border-2 border-blue-100 hover:border-blue-300 transition-all hover:shadow-xl group bg-gradient-to-br from-white to-blue-50/50">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform">
                  <Upload className="w-7 h-7 text-white" />
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-blue-600">1</span>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-gray-900">Upload CSV</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Drag and drop your marketing data. Any CSV format. Up to 100MB. Takes 3 seconds.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>No formatting required</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Automatic column detection</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Bank-level encryption</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-blue-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Time saved</span>
                  <span className="text-lg font-bold text-blue-600">2.5 hours</span>
                </div>
              </div>
            </Card>

            {/* Step 2 */}
            <Card className="p-8 border-2 border-purple-100 hover:border-purple-300 transition-all hover:shadow-xl group bg-gradient-to-br from-white to-purple-50/50 relative">
              {/* Popular badge */}
              <div className="absolute -top-3 right-6 px-3 py-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-bold rounded-full shadow-lg">
                MOST LOVED
              </div>
              
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-110 transition-transform">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-purple-600">2</span>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-gray-900">AI Analyzes Data</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Our GPT-4 powered engine detects trends, anomalies, and insights automatically. Zero manual work.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Pattern recognition</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Trend forecasting</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Smart recommendations</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-purple-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Time saved</span>
                  <span className="text-lg font-bold text-purple-600">1.5 hours</span>
                </div>
              </div>
            </Card>

            {/* Step 3 */}
            <Card className="p-8 border-2 border-green-100 hover:border-green-300 transition-all hover:shadow-xl group bg-gradient-to-br from-white to-green-50/50">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-green-600 flex items-center justify-center shadow-lg shadow-green-600/30 group-hover:scale-110 transition-transform">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-xl font-bold text-green-600">3</span>
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-gray-900">Present & Decide</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Export presentation-ready reports. Share with team. Make confident decisions in minutes.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>One-click export</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Interactive dashboards</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Collaborative notes</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-green-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Time saved</span>
                  <span className="text-lg font-bold text-green-600">30 minutes</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Total Value Summary */}
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-8 text-white text-center">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <div className="flex-1">
                  <div className="text-sm font-semibold mb-2 opacity-90">OLD WAY</div>
                  <div className="text-5xl font-bold mb-1">4.5 hrs</div>
                  <div className="text-sm opacity-75">Average prep time</div>
                </div>
                
                <div className="text-4xl font-bold">→</div>
                
                <div className="flex-1">
                  <div className="text-sm font-semibold mb-2 opacity-90">WITH DATAINSIGHT</div>
                  <div className="text-5xl font-bold mb-1">15 min</div>
                  <div className="text-sm opacity-75">Total time needed</div>
                </div>
                
                <div className="text-4xl font-bold">=</div>
                
                <div className="flex-1">
                  <div className="text-sm font-semibold mb-2 opacity-90">YOU SAVE</div>
                  <div className="text-5xl font-bold mb-1">95%</div>
                  <div className="text-sm opacity-75">Of your time</div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-12 text-center">
            <Button 
              onClick={onGetStarted}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xl px-16 py-8 rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105"
            >
              Start Saving Time Now
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
            <p className="mt-4 text-sm text-gray-600">
              <Shield className="inline w-4 h-4 mr-1" />
              Free 14-day trial • No credit card required • Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Results/Metrics Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Real results from real customers</h2>
            <p className="text-xl text-gray-600">Join 10,000+ marketers who've transformed their workflow</p>
          </div>

          {/* Metrics Grid */}
          <div className="grid md:grid-cols-4 gap-6 mb-16">
            <Card className="p-8 text-center border-2 border-blue-100 hover:border-blue-300 transition-all">
              <div className="text-5xl font-bold text-blue-600 mb-2">10k+</div>
              <div className="text-gray-600 font-medium">Active Users</div>
              <div className="mt-2 text-sm text-gray-500">Growing 40% monthly</div>
            </Card>
            
            <Card className="p-8 text-center border-2 border-purple-100 hover:border-purple-300 transition-all">
              <div className="text-5xl font-bold text-purple-600 mb-2">1M+</div>
              <div className="text-gray-600 font-medium">Files Analyzed</div>
              <div className="mt-2 text-sm text-gray-500">This month alone</div>
            </Card>
            
            <Card className="p-8 text-center border-2 border-green-100 hover:border-green-300 transition-all">
              <div className="text-5xl font-bold text-green-600 mb-2">4.9★</div>
              <div className="text-gray-600 font-medium">Average Rating</div>
              <div className="mt-2 text-sm text-gray-500">From 2,500+ reviews</div>
            </Card>
            
            <Card className="p-8 text-center border-2 border-orange-100 hover:border-orange-300 transition-all">
              <div className="text-5xl font-bold text-orange-600 mb-2">95%</div>
              <div className="text-gray-600 font-medium">Time Saved</div>
              <div className="mt-2 text-sm text-gray-500">Average reduction</div>
            </Card>
          </div>

          {/* Customer Testimonials */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-white border-blue-100">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Went from spending all Friday afternoon prepping for Monday meetings to being done in 15 minutes. Game changer."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600"></div>
                <div>
                  <div className="font-semibold text-gray-900">Sarah Chen</div>
                  <div className="text-sm text-gray-600">Marketing Manager, TechCorp</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-white border-purple-100">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "The AI insights are scary good. It spots trends I would've missed. Worth every penny."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600"></div>
                <div>
                  <div className="font-semibold text-gray-900">Mike Rodriguez</div>
                  <div className="text-sm text-gray-600">Growth Lead, StartupXYZ</div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-green-50 to-white border-green-100">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Our team of 12 saves a combined 50+ hours per week. The ROI is insane."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600"></div>
                <div>
                  <div className="font-semibold text-gray-900">Jessica Park</div>
                  <div className="text-sm text-gray-600">VP Marketing, Enterprise Co</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features with Benefits */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Everything you need to succeed</h2>
            <p className="text-xl text-gray-600">No hidden features. No upgrade upsells. Everything included.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, title: 'Trend Analysis', benefit: 'Spot opportunities 10x faster', color: 'blue' },
              { icon: Target, title: 'Goal Tracking', benefit: 'Hit targets more consistently', color: 'purple' },
              { icon: BarChart3, title: 'Visual Reports', benefit: 'Impress stakeholders every time', color: 'green' },
              { icon: Zap, title: 'AI Insights', benefit: 'Make smarter decisions', color: 'orange' },
              { icon: Users, title: 'Team Collaboration', benefit: 'Align faster with your team', color: 'blue' },
              { icon: Clock, title: 'Time Tracking', benefit: 'See exactly where time goes', color: 'purple' },
            ].map((feature, i) => (
              <Card key={i} className="p-6 border-2 hover:shadow-xl transition-all group">
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.benefit}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Stop wasting time on meeting prep
          </h2>
          <p className="text-xl mb-12 opacity-90">
            Join 10,000+ marketers who've already made the switch
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              onClick={onGetStarted}
              className="bg-white hover:bg-gray-100 text-blue-600 text-xl px-12 py-8 rounded-xl font-bold shadow-2xl"
            >
              <Upload className="mr-2 w-6 h-6" />
              Get Started Free
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={onViewSample}
              className="border-2 border-white hover:bg-white/10 text-white text-xl px-12 py-8 rounded-xl font-bold"
            >
              <Eye className="mr-2 w-6 h-6" />
              See It In Action
            </Button>
          </div>
          <p className="mt-6 text-sm opacity-75">
            No credit card • 14-day free trial • Cancel anytime
          </p>
        </div>
      </section>
    </div>
  );
}
