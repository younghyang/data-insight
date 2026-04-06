import React from 'react';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Sparkles, TrendingUp, AlertTriangle, Target, Lightbulb, BarChart3 } from 'lucide-react';

interface AIInsightsProps {
  insights: string;
  timestamp?: Date;
}

const parseInsights = (text: string) => {
  const lines = text.split('\n').filter(line => line.trim());
  const sections: Record<string, string[]> = {
    summary: [],
    insights: [],
    recommendations: [],
    quickWins: [],
    strategicRecs: [],
    urgentIssues: [],
    risks: [],
    score: ''
  };

  let currentSection = 'summary';
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // New enhanced parsing for updated format
    if (trimmed.includes('Performance Score:') || trimmed.startsWith('**Performance Score:**')) {
      sections.score = trimmed.replace(/\*\*Performance Score:\*\*/, '').replace('Performance Score:', '').trim();
      continue;
    } else if (trimmed.includes('Quick Wins:') || trimmed.startsWith('**Quick Wins:**')) {
      currentSection = 'quickWins';
      continue;
    } else if (trimmed.includes('Key Insights:') || trimmed.startsWith('**Key Insights:**')) {
      currentSection = 'insights';
      continue;
    } else if (trimmed.includes('Strategic Recommendations:') || trimmed.startsWith('**Strategic Recommendations:**')) {
      currentSection = 'strategicRecs';
      continue;
    } else if (trimmed.includes('Urgent Issues:') || trimmed.startsWith('**Urgent Issues:**')) {
      currentSection = 'urgentIssues';
      continue;
    } else if (trimmed.includes('Recommendations:')) {
      currentSection = 'recommendations';
      continue;
    } else if (trimmed.includes('Risks to Monitor:') || trimmed.includes('Risks:')) {
      currentSection = 'risks';
      continue;
    } else if (trimmed.startsWith('##') || trimmed.startsWith('#') || trimmed.startsWith('**') && trimmed.endsWith('**')) {
      // Skip headers
      continue;
    }
    
    if (trimmed && !trimmed.startsWith('###')) {
      // Remove markdown formatting
      const cleanLine = trimmed
        .replace(/^\d+\.\s*/, '') // Remove numbered list
        .replace(/^\*\*(.+?)\*\*/, '$1') // Remove bold markdown
        .replace(/\*\*(.+?)\*\*/g, '$1') // Remove inline bold
        .replace(/^\*\s*/, '') // Remove bullet points
        .replace(/^-\s*/, ''); // Remove dashes
      
      if (cleanLine) {
        sections[currentSection].push(cleanLine);
      }
    }
  }
  
  return sections;
};

export const AIInsights = React.memo(function AIInsights({ insights, timestamp }: AIInsightsProps) {
  const parsed = React.useMemo(() => parseInsights(insights), [insights]);
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold">AI Insights</h3>
        </div>
        <Badge variant="outline" className="text-xs">
          {timestamp?.toLocaleDateString() || new Date().toLocaleDateString()}
        </Badge>
      </div>

      {/* Performance Score */}
      {parsed.score && (
        <Card className="p-4">
          <div className="flex items-center space-x-3">
            <BarChart3 className="h-5 w-5 text-green-600" />
            <div>
              <h4 className="font-medium">Performance Score</h4>
              <p className="text-lg font-semibold text-green-700">{parsed.score}</p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Quick Wins */}
        {parsed.quickWins.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Target className="h-4 w-4 text-orange-600" />
              <h4 className="font-medium">Quick Wins</h4>
            </div>
            <ul className="space-y-2">
              {parsed.quickWins.map((win, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                  <span className="text-orange-600 mt-0.5">•</span>
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Key Insights */}
        {parsed.insights.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <h4 className="font-medium">Key Insights</h4>
            </div>
            <ul className="space-y-2">
              {parsed.insights.map((insight, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Recommendations */}
        {(parsed.strategicRecs.length > 0 || parsed.recommendations.length > 0) && (
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Target className="h-4 w-4 text-green-600" />
              <h4 className="font-medium">Recommendations</h4>
            </div>
            <ul className="space-y-2">
              {(parsed.strategicRecs.length > 0 ? parsed.strategicRecs : parsed.recommendations).map((rec, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Issues & Risks */}
        {(parsed.urgentIssues.length > 0 || parsed.risks.length > 0) && (
          <Card className="p-4">
            <div className="flex items-center space-x-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <h4 className="font-medium">Issues to Watch</h4>
            </div>
            <ul className="space-y-2">
              {parsed.urgentIssues.map((issue, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                  <span className="text-red-600 mt-0.5">•</span>
                  <span>{issue}</span>
                </li>
              ))}
              {parsed.risks.map((risk, index) => (
                <li key={`risk-${index}`} className="text-sm text-gray-700 flex items-start space-x-2">
                  <span className="text-orange-600 mt-0.5">•</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {/* Summary */}
      {parsed.summary.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Lightbulb className="h-4 w-4 text-purple-600" />
            <h4 className="font-medium">Summary</h4>
          </div>
          <div className="space-y-2">
            {parsed.summary.map((item, index) => (
              <p key={index} className="text-sm text-gray-700">{item}</p>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
});