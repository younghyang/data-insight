import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Lightbulb, TrendingUp, AlertTriangle, Target, Clock, Users } from 'lucide-react';

const insights = [
  {
    type: 'opportunity',
    icon: TrendingUp,
    title: 'Peak Performance Window Identified',
    description: 'Your campaigns perform 34% better between 2-4 PM on weekdays. Consider increasing bid adjustments during these hours.',
    impact: 'High',
    category: 'Timing Optimization'
  },
  {
    type: 'warning',
    icon: AlertTriangle,
    title: 'Budget Inefficiency Detected',
    description: 'Display campaigns are consuming 40% of budget but generating only 18% of conversions. Recommend budget reallocation.',
    impact: 'High',
    category: 'Budget Allocation'
  },
  {
    type: 'insight',
    icon: Users,
    title: 'Audience Segment Discovery',
    description: 'Users aged 25-34 have 2.3x higher conversion rates but represent only 15% of traffic. Opportunity for targeted expansion.',
    impact: 'Medium',
    category: 'Audience Targeting'
  },
  {
    type: 'opportunity',
    icon: Target,
    title: 'Keyword Performance Gap',
    description: 'Long-tail keywords show 45% higher conversion rates with 60% lower competition. Recommend expanding keyword strategy.',
    impact: 'Medium',
    category: 'Keyword Strategy'
  },
  {
    type: 'insight',
    icon: Clock,
    title: 'Seasonal Trend Pattern',
    description: 'Monthly revenue follows a predictable pattern with 20% increase in weeks 2-3. Plan inventory and campaigns accordingly.',
    impact: 'Low',
    category: 'Seasonal Planning'
  }
];

export function InsightsPanel() {
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'opportunity': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-orange-600 bg-orange-100';
      case 'insight': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-6">
        <Lightbulb className="h-6 w-6 text-primary" />
        <h2 className="text-2xl">Key Insights</h2>
        <Badge variant="secondary">{insights.length} insights found</Badge>
      </div>

      {insights.map((insight, index) => {
        const Icon = insight.icon;
        
        return (
          <Card key={index} className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start space-x-4">
              <div className={`p-2 rounded-lg ${getTypeColor(insight.type)}`}>
                <Icon className="h-5 w-5" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-medium">{insight.title}</h3>
                  <Badge 
                    variant="outline" 
                    className={getImpactColor(insight.impact)}
                  >
                    {insight.impact} Impact
                  </Badge>
                  <Badge variant="outline">
                    {insight.category}
                  </Badge>
                </div>
                
                <p className="text-muted-foreground leading-relaxed">
                  {insight.description}
                </p>
              </div>
            </div>
          </Card>
        );
      })}

      {/* Summary Card */}
      <Card className="p-6 bg-primary/5 border-primary/20">
        <h3 className="text-lg font-medium mb-3">Analysis Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-semibold text-primary">5</div>
            <div className="text-sm text-muted-foreground">Total Insights</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-green-600">2</div>
            <div className="text-sm text-muted-foreground">Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-orange-600">1</div>
            <div className="text-sm text-muted-foreground">Warnings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-blue-600">2</div>
            <div className="text-sm text-muted-foreground">General Insights</div>
          </div>
        </div>
      </Card>
    </div>
  );
}