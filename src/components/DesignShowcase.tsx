import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ArrowLeft, Eye } from 'lucide-react';
import { DesignOption1 } from './landing-designs/DesignOption1_ElonMinimalist';
import { DesignOption2 } from './landing-designs/DesignOption2_JobsBeauty';
import { DesignOption3 } from './landing-designs/DesignOption3_BezosCustomer';
import { DesignOption4 } from './landing-designs/DesignOption4_PatelConversion';
import { DesignOption5 } from './landing-designs/DesignOption5_Hybrid';

interface DesignShowcaseProps {
  onGetStarted: () => void;
  onViewSample: () => void;
  onBack: () => void;
}

export function DesignShowcase({ onGetStarted, onViewSample, onBack }: DesignShowcaseProps) {
  const [selectedDesign, setSelectedDesign] = useState<number | null>(null);

  const designs = [
    {
      id: 1,
      name: 'Elon Minimalist',
      description: 'Bold, future-forward with maximum impact',
      philosophy: '"The best part is no part" - Extreme minimalism',
      colors: 'Black/White with Electric Lime & Blue accents',
      component: DesignOption1,
      preview: 'bg-black text-white'
    },
    {
      id: 2,
      name: 'Jobs Beauty',
      description: 'Elegant simplicity with emotional connection',
      philosophy: '"Design is how it works" - Premium aesthetics',
      colors: 'White with soft Blue, Purple gradients',
      component: DesignOption2,
      preview: 'bg-gradient-to-br from-white to-blue-50'
    },
    {
      id: 3,
      name: 'Bezos Customer-Obsessed',
      description: 'Clear value propositions with data everywhere',
      philosophy: '"Start with customer, work backwards"',
      colors: 'White with Blue, Orange, Green trust signals',
      component: DesignOption3,
      preview: 'bg-white border-2 border-orange-200'
    },
    {
      id: 4,
      name: 'Patel Conversion',
      description: 'Maximum conversion with social proof everywhere',
      philosophy: '"Conversion is queen" - Optimize everything',
      colors: 'White with Orange urgency & multiple CTAs',
      component: DesignOption4,
      preview: 'bg-gradient-to-br from-orange-50 to-white'
    },
    {
      id: 5,
      name: 'Hybrid Excellence',
      description: 'Best of all worlds - approved by everyone',
      philosophy: 'Combined strengths of all visionaries',
      colors: 'Gradient from Slate to Blue/Purple',
      component: DesignOption5,
      preview: 'bg-gradient-to-br from-slate-50 to-blue-50'
    }
  ];

  if (selectedDesign !== null) {
    const Design = designs[selectedDesign - 1].component;
    return (
      <div>
        <div className="fixed top-4 left-4 z-50">
          <Button 
            onClick={() => setSelectedDesign(null)}
            className="bg-white/90 backdrop-blur-sm text-gray-900 shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Options
          </Button>
        </div>
        <Design onGetStarted={onGetStarted} onViewSample={onViewSample} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50 py-16 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-16">
          <Button 
            onClick={onBack}
            variant="outline"
            className="mb-8"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Current Landing
          </Button>
          
          <h1 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-lime-500 bg-clip-text text-transparent">
            5 World-Class Design Options
          </h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-4">
            Each design embodies the philosophy of legendary innovators
          </p>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Click any option to view the full "How It Works" section and below
          </p>
        </div>

        {/* Design Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {designs.map((design) => (
            <Card 
              key={design.id}
              className="p-8 hover:shadow-2xl transition-all duration-300 cursor-pointer group border-2 hover:border-blue-400"
              onClick={() => setSelectedDesign(design.id)}
            >
              {/* Preview */}
              <div className={`${design.preview} rounded-xl h-48 mb-6 flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform`}>
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/10"></div>
                <div className="relative z-10 text-center p-4">
                  <div className="text-4xl font-black mb-2">
                    {design.id === 1 ? '3 STEPS' : 
                     design.id === 2 ? 'How it works' : 
                     design.id === 3 ? 'Save 95%' :
                     design.id === 4 ? '4.5h → 15min' :
                     '3 STEPS TO MASTERY'}
                  </div>
                  <div className="opacity-70 text-sm">Preview</div>
                </div>
              </div>

              {/* Info */}
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2 text-gray-900">{design.name}</h3>
                <p className="text-gray-600 mb-3">{design.description}</p>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-semibold text-gray-700">Philosophy:</span>
                    <p className="text-gray-600 italic">{design.philosophy}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Colors:</span>
                    <p className="text-gray-600">{design.colors}</p>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <Button 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white group-hover:shadow-xl transition-all"
                onClick={() => setSelectedDesign(design.id)}
              >
                <Eye className="mr-2 w-4 h-4" />
                View Full Design
              </Button>
            </Card>
          ))}
        </div>

        {/* Summary Table */}
        <Card className="p-8 bg-white/80 backdrop-blur-sm">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Quick Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-bold text-gray-900">Design</th>
                  <th className="text-left py-3 px-4 font-bold text-gray-900">Best For</th>
                  <th className="text-left py-3 px-4 font-bold text-gray-900">Key Strength</th>
                  <th className="text-left py-3 px-4 font-bold text-gray-900">Vibe</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100 hover:bg-blue-50/50">
                  <td className="py-3 px-4 font-semibold">1. Elon Minimalist</td>
                  <td className="py-3 px-4 text-gray-700">Tech-forward brands</td>
                  <td className="py-3 px-4 text-gray-700">Bold impact, future-ready</td>
                  <td className="py-3 px-4 text-gray-700">Disruptive, powerful</td>
                </tr>
                <tr className="border-b border-gray-100 hover:bg-purple-50/50">
                  <td className="py-3 px-4 font-semibold">2. Jobs Beauty</td>
                  <td className="py-3 px-4 text-gray-700">Premium products</td>
                  <td className="py-3 px-4 text-gray-700">Elegant simplicity</td>
                  <td className="py-3 px-4 text-gray-700">Sophisticated, refined</td>
                </tr>
                <tr className="border-b border-gray-100 hover:bg-orange-50/50">
                  <td className="py-3 px-4 font-semibold">3. Bezos Customer</td>
                  <td className="py-3 px-4 text-gray-700">Data-driven orgs</td>
                  <td className="py-3 px-4 text-gray-700">Clear value, trust</td>
                  <td className="py-3 px-4 text-gray-700">Reliable, proven</td>
                </tr>
                <tr className="border-b border-gray-100 hover:bg-red-50/50">
                  <td className="py-3 px-4 font-semibold">4. Patel Conversion</td>
                  <td className="py-3 px-4 text-gray-700">High-conversion needs</td>
                  <td className="py-3 px-4 text-gray-700">Maximum CTAs, urgency</td>
                  <td className="py-3 px-4 text-gray-700">Energetic, persuasive</td>
                </tr>
                <tr className="hover:bg-green-50/50">
                  <td className="py-3 px-4 font-semibold">5. Hybrid Excellence</td>
                  <td className="py-3 px-4 text-gray-700">Balanced approach</td>
                  <td className="py-3 px-4 text-gray-700">Best of all worlds</td>
                  <td className="py-3 px-4 text-gray-700">Versatile, complete</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recommendation */}
        <div className="mt-12 text-center">
          <Card className="inline-block p-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h3 className="text-2xl font-bold mb-3">💡 Recommendation</h3>
            <p className="text-lg mb-4 max-w-2xl">
              For DataInsight's Gen Z marketer audience, we recommend <span className="font-black">Design #5 (Hybrid Excellence)</span> 
              or <span className="font-black">Design #4 (Patel Conversion)</span> for maximum engagement and conversion.
            </p>
            <div className="flex gap-3 justify-center">
              <Button 
                onClick={() => setSelectedDesign(5)}
                className="bg-white text-purple-600 hover:bg-gray-100 font-bold"
              >
                View Hybrid
              </Button>
              <Button 
                onClick={() => setSelectedDesign(4)}
                className="bg-white text-orange-600 hover:bg-gray-100 font-bold"
              >
                View Conversion
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
