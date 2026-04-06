// Helper functions for insight data transformation

import { PerformanceInsight, MetricData } from '@/components/insights/types';

// Legacy interface from old PerformanceSignals component
interface LegacyPerformanceSignal {
  id: string;
  title: string;
  metric: string;
  change: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
    period?: string;
  };
  context: string;
  type: 'trend' | 'anomaly' | 'efficiency' | 'pattern';
  explanation?: {
    factors: string[];
    interpretation: string;
  };
  helpful?: boolean;
  dismissed?: boolean;
  saved?: boolean;
  isPrimary?: boolean;
}

/**
 * Convert legacy PerformanceSignal to new PerformanceInsight format
 */
export function convertLegacySignal(signal: LegacyPerformanceSignal): PerformanceInsight {
  const metric: MetricData = {
    value: signal.change.value,
    direction: signal.change.direction,
    label: signal.metric,
    period: signal.change.period,
    unit: '%' // Default to percentage, can be overridden
  };

  return {
    id: signal.id,
    title: signal.title,
    metric,
    context: signal.context,
    type: signal.type,
    actionItems: signal.explanation ? {
      drivers: signal.explanation.factors,
      checks: [
        'Campaign status',
        'Spend levels',
        'Platform delivery logs'
      ] // Default checks, can be customized
    } : undefined,
    explanation: signal.explanation,
    state: {
      dismissed: signal.dismissed || false,
      saved: signal.saved || false,
      helpful: signal.helpful,
      viewedAt: new Date()
    },
    isPrimary: signal.isPrimary
  };
}

/**
 * Convert array of legacy signals
 */
export function convertLegacySignals(signals: LegacyPerformanceSignal[]): PerformanceInsight[] {
  return signals.map(convertLegacySignal);
}

/**
 * Generate AI Decision System mock data (ultra-premium format)
 */
export function generateAIDecisionSystemMock(): {
  executiveNarrative: string;
  narrativeConfidence: 'high' | 'medium' | 'low';
  narrativeTimeframe: string;
  narrativePrediction: string;
  primaryInsight: PerformanceInsight;
  secondaryInsights: PerformanceInsight[];
} {
  return {
    // Hero Narrative - ONE statement that answers everything
    executiveNarrative: "Revenue is declining, driven by reduced campaign delivery across paid channels.",
    narrativeConfidence: 'high',
    narrativeTimeframe: 'Last 7 days vs previous period',
    narrativePrediction: 'If this trend continues, conversions will decline 15–20% next week.',
    
    // ONE Primary Insight - The dominant object
    primaryInsight: {
      id: 'primary-1',
      title: 'Performance is declining across key metrics',
      metric: {
        value: -35,
        direction: 'down',
        label: 'Overall Performance',
        period: 'last 14 days',
        unit: '%'
      },
      context: '',
      type: 'anomaly',
      
      // Combined signals - Synthesized view
      combinedSignals: [
        { metric: 'Impressions', change: -35, direction: 'down' },
        { metric: 'Conversions', change: -35, direction: 'down' },
        { metric: 'Spend', change: -22, direction: 'down' }
      ],
      
      // Ranked reasoning - Clear hierarchy
      rankedReasoning: {
        primary: [
          'Reduced campaign delivery (-35%)'
        ],
        secondary: [
          'Conversions declined proportionally',
          'Spend decreased alongside delivery'
        ]
      },
      
      // Intelligence signals with Point of View
      intelligenceSignals: {
        confidence: 'high',
        correlation: 'Strong correlation detected between impression decline and conversion loss',
        likelihood: 'Campaign delivery issues are the primary cause.' // Point of View
      },
      
      // Forward-looking prediction
      prediction: {
        statement: 'Conversions are expected to decline an additional 15–20% over the next 7 days if delivery is not restored.',
        timeframe: 'next 7 days'
      },
      
      // Decisive actions - Primary + Secondary hierarchy
      decisiveActions: {
        primaryAction: 'Fix campaign delivery issues immediately',
        secondaryActions: [
          'Review spend pacing',
          'Audit platform delivery logs'
        ]
      },
      
      explanation: {
        factors: [
          'All metrics moving in lockstep suggests upstream delivery constraint',
          'Proportional decline indicates systematic issue rather than performance degradation',
          'Timeline suggests recent campaign-level change or platform restriction'
        ],
        interpretation: 'The synchronized decline across impressions, conversions, and spend strongly indicates a campaign delivery constraint rather than audience fatigue or creative exhaustion.'
      },
      
      state: {
        dismissed: false,
        saved: false,
        helpful: undefined
      },
      
      isPrimary: true,
      priority: 1
    },
    
    // Max 2-3 Secondary Insights (only if they add NEW information)
    secondaryInsights: [
      {
        id: 'secondary-1',
        title: 'Email engagement climbing steadily',
        metric: {
          value: 18,
          direction: 'up',
          label: 'Open Rate',
          period: 'last 7 days',
          unit: '%'
        },
        context: 'Subject line optimization driving improved engagement.',
        type: 'trend',
        
        rankedReasoning: {
          primary: [
            'New subject line templates performing 25% better'
          ]
        },
        
        intelligenceSignals: {
          confidence: 'high'
        },
        
        decisiveActions: {
          primaryAction: 'Scale winning subject line patterns to all campaigns',
          secondaryActions: [
            'Document high-performing templates for future use'
          ]
        },
        
        state: {
          dismissed: false,
          saved: false,
          helpful: undefined
        },
        
        priority: 2
      },
      {
        id: 'secondary-2',
        title: 'Acquisition costs trending upward',
        metric: {
          value: 12,
          direction: 'up',
          label: 'CPA',
          period: 'last 30 days',
          unit: '%'
        },
        context: 'Gradual increase despite stable conversion rates.',
        type: 'efficiency',
        
        rankedReasoning: {
          primary: [
            'CPM inflation driving cost increases'
          ]
        },
        
        intelligenceSignals: {
          confidence: 'medium'
        },
        
        decisiveActions: {
          primaryAction: 'Test lower-cost placement options',
          secondaryActions: [
            'Increase bid cap efficiency on high-CPA segments'
          ]
        },
        
        state: {
          dismissed: false,
          saved: false,
          helpful: undefined
        },
        
        priority: 3
      }
    ]
  };
}

/**
 * Filter insights by type
 */
export function filterInsightsByType(
  insights: PerformanceInsight[],
  types: Array<'trend' | 'anomaly' | 'efficiency' | 'pattern'>
): PerformanceInsight[] {
  return insights.filter(insight => types.includes(insight.type));
}

/**
 * Get insights that need attention (not dismissed, not marked helpful)
 */
export function getInsightsNeedingAttention(insights: PerformanceInsight[]): PerformanceInsight[] {
  return insights.filter(
    insight => !insight.state.dismissed && insight.state.helpful === undefined
  );
}