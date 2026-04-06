// Core insight types for the modular insight engine

export type InsightType = 'trend' | 'anomaly' | 'efficiency' | 'pattern';

export type MetricDirection = 'up' | 'down' | 'neutral';

export type InsightStatus = 'loading' | 'ready' | 'error' | 'empty';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface MetricData {
  value: number;
  direction: MetricDirection;
  label: string;
  period?: string;
  unit?: '%' | '$' | 'pts' | 'x';
}

// Ranked reasoning structure - Primary/Secondary/Tertiary
export interface RankedReasoning {
  primary: string[];      // Most important drivers (1-2)
  secondary?: string[];   // Supporting effects (2-3)
  tertiary?: string[];    // Weak signals (optional, 1-2)
}

export interface ActionItems {
  drivers: string[];  // Deprecated - use rankedReasoning instead
  checks: string[];   // Deprecated - use decisiveActions instead
}

// New decisive action structure with primary/secondary hierarchy
export interface DecisiveActions {
  actions: string[];  // Deprecated - use primaryAction + secondaryActions instead
  primaryAction?: string;    // NEW: THE most important action (single, emphasized)
  secondaryActions?: string[]; // NEW: Follow-up actions (lower emphasis)
}

export interface InsightExplanation {
  factors: string[];
  interpretation: string;
}

// Intelligence signals - makes system feel smart
export interface IntelligenceSignals {
  confidence: ConfidenceLevel;
  correlation?: string;  // e.g., "Strong correlation with spend reduction"
  likelihood?: string;   // e.g., "Likely driven by campaign delivery issues"
}

// Forward-looking prediction
export interface Prediction {
  statement: string;  // e.g., "If this trend continues, conversions will decline further next week"
  timeframe?: string; // e.g., "next week", "within 7 days"
}

// Combined signals - for synthesized insights
export interface CombinedSignal {
  metric: string;
  change: number;
  direction: MetricDirection;
}

export interface InsightState {
  dismissed: boolean;
  saved: boolean;
  helpful?: boolean;
  viewedAt?: Date;
}

export interface PerformanceInsight {
  id: string;
  title: string;
  metric: MetricData;
  context: string;
  type: InsightType;
  
  // Legacy support (deprecated)
  actionItems?: ActionItems;
  
  // New intelligence features
  combinedSignals?: CombinedSignal[];     // For synthesized multi-metric insights
  rankedReasoning?: RankedReasoning;      // Primary/Secondary/Tertiary structure
  intelligenceSignals?: IntelligenceSignals; // Confidence + correlation
  prediction?: Prediction;                 // Forward-looking statement
  decisiveActions?: DecisiveActions;       // "Do this next:" actions
  
  explanation?: InsightExplanation;
  state: InsightState;
  isPrimary?: boolean;
  priority?: number; // 1 = highest priority for visual hierarchy
}

// Action types for unified handling
export type InsightAction =
  | { type: 'dismiss'; insightId: string }
  | { type: 'save'; insightId: string }
  | { type: 'helpful'; insightId: string; value: boolean }
  | { type: 'expand'; insightId: string }
  | { type: 'collapse'; insightId: string }
  | { type: 'view-details'; insightId: string };

// State container
export interface InsightEngineState {
  status: InsightStatus;
  insights: PerformanceInsight[];
  primaryInsight?: PerformanceInsight;
  summary?: string;
  detectedPatterns?: string[];
  error?: string;
  expandedInsights: Set<string>;
  executiveNarrative?: string; // New: Top-level narrative
}