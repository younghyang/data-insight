# AI Decision System - Intelligence-First Performance Insights

## 🎯 Philosophy

This is **NOT a dashboard**. This is **NOT a collection of cards**.

This is a **system that thinks for the user**.

It answers, instantly:
- **What is happening** - The current state
- **Why it is happening** - Causal reasoning
- **What will happen next** - Forward-looking predictions
- **What to do next** - Decisive actions

The interface should feel: **inevitable, calm, intelligent, and decisive**

Think: **Apple-level simplicity + Linear precision + AI-native intelligence**

---

## 🏗️ Architecture

### Two Systems Available:

#### 1. **InsightEngine** (Premium, Modular)
Production-ready modular system with reusable components.

```tsx
import { InsightEngine } from '@/components/insights';

<InsightEngine
  insights={insights}
  primaryInsight={primaryInsight}
  executiveNarrative="Revenue is declining..."
  status="ready"
  onInsightAction={handleAction}
/>
```

#### 2. **AIDecisionSystem** (Ultra-Premium, Opinionated)
The most refined version with stronger opinions and minimal design.

```tsx
import { AIDecisionSystem } from '@/components/insights';

<AIDecisionSystem
  insights={insights}
  primaryInsight={primaryInsight}
  executiveNarrative="Revenue is declining, driven by reduced campaign delivery across key channels."
  narrativeConfidence="high"
  narrativeTimeframe="Last 7 days vs previous period"
  narrativePrediction="If this trend continues, conversions will decline further next week."
  status="ready"
  onInsightAction={handleAction}
/>
```

---

## 📊 Components Hierarchy

### AIDecisionSystem (Recommended)
```
AIDecisionSystem
├── ExecutiveNarrativeHero
│   ├── Narrative (ONE statement)
│   ├── Confidence + Timeframe
│   └── Prediction (forward-looking)
├── SinglePrimaryInsight (ONE dominant object)
│   ├── Title
│   ├── Combined Signals (synthesized metrics)
│   ├── Intelligence Signals (confidence/correlation)
│   ├── Ranked Reasoning (primary → secondary)
│   ├── Prediction
│   ├── Decisive Actions ("Do this next:")
│   └── Actions (hidden until hover)
└── MinimalSecondaryInsight (max 2-3)
    ├── Title + Metric
    ├── Context
    ├── Primary Reasoning (condensed)
    └── Actions (minimal)
```

---

## 🎨 Design System

### Typography Hierarchy
- **Executive Narrative**: 18-20px (`text-lg`)
- **Primary Metric**: 32-36px (`text-4xl`)
- **Secondary Metric**: 20-24px (`text-2xl`)
- **Body Text**: 14-16px (`text-sm`/`text-base`)

### Color System (Semantic)
- **Positive**: `emerald-600` (#10B981)
- **Negative**: `rose-600` (#E11D48)
- **Neutral**: `slate-600` (#475569)
- **Highlight**: `indigo-600` (#4F46E5)

### Spacing & Layout
- **Max Width (Narrative)**: 700px
- **Max Width (Primary)**: 3xl (768px)
- **Max Width (Grid)**: 5xl (1024px)
- **Card Radius**: 16-24px (`rounded-xl`/`rounded-2xl`)
- **Shadows**: Soft only (`shadow-sm` → `shadow-md` on hover)

---

## 🔧 Data Structure

### PerformanceInsight
```typescript
interface PerformanceInsight {
  id: string;
  title: string;
  metric: MetricData;
  context: string;
  type: 'trend' | 'anomaly' | 'efficiency' | 'pattern';
  
  // Intelligence Features (NEW)
  combinedSignals?: CombinedSignal[];     // Synthesized metrics
  rankedReasoning?: RankedReasoning;      // Primary/Secondary/Tertiary
  intelligenceSignals?: IntelligenceSignals; // Confidence + Correlation
  prediction?: Prediction;                 // Forward-looking
  decisiveActions?: DecisiveActions;       // "Do this next:"
  
  explanation?: InsightExplanation;
  state: InsightState;
  isPrimary?: boolean;
  priority?: number; // Lower = higher priority
}
```

### Ranked Reasoning (Key Innovation)
```typescript
interface RankedReasoning {
  primary: string[];      // Most important drivers (1-2)
  secondary?: string[];   // Supporting effects (2-3)
  tertiary?: string[];    // Weak signals (optional, 1-2)
}
```

### Intelligence Signals (Makes it feel smart)
```typescript
interface IntelligenceSignals {
  confidence: 'high' | 'medium' | 'low';
  correlation?: string;  // "Strong correlation with spend reduction"
  likelihood?: string;   // "Likely driven by campaign delivery issues"
}
```

### Prediction (Predictive → Not Reactive)
```typescript
interface Prediction {
  statement: string;  // "If this trend continues, conversions will decline 15-20% next week"
  timeframe?: string; // "next week"
}
```

### Decisive Actions (NEW - Primary/Secondary Hierarchy)
```typescript
interface DecisiveActions {
  // NEW: Hierarchy system
  primaryAction?: string;      // THE most important (single, emphasized)
  secondaryActions?: string[]; // Follow-up actions (lower emphasis)
  
  // Legacy: Equal-weight actions (deprecated)
  actions?: string[];
}
```

**Visual Design:**
- **Primary Action**: Indigo background, bold text, strong emphasis
- **Secondary Actions**: Simple list with bullets, lower emphasis
- Removes all ambiguity about what to do first

---

## 📖 Usage Examples

### Example 1: AI Decision System (Full Featured)

```tsx
import { AIDecisionSystem } from '@/components/insights';
import { generateAIDecisionSystemMock } from '@/utils/insights/insightHelpers';

function MyComponent() {
  const data = generateAIDecisionSystemMock();
  
  return (
    <AIDecisionSystem
      // Executive Narrative - ONE statement
      executiveNarrative={data.executiveNarrative}
      narrativeConfidence={data.narrativeConfidence}
      narrativeTimeframe={data.narrativeTimeframe}
      narrativePrediction={data.narrativePrediction}
      
      // ONE Primary Insight
      primaryInsight={data.primaryInsight}
      
      // Max 2-3 Secondary Insights
      insights={data.secondaryInsights}
      
      // State
      status="ready"
      
      // Actions
      onInsightAction={(action) => {
        console.log('User action:', action);
      }}
    />
  );
}
```

### Example 2: Creating a Custom Insight

```tsx
const customInsight: PerformanceInsight = {
  id: 'custom-1',
  title: 'Revenue declining across channels',
  metric: {
    value: -35,
    direction: 'down',
    label: 'Revenue',
    period: 'last 14 days',
    unit: '%'
  },
  context: '',
  type: 'anomaly',
  
  // Combine multiple signals
  combinedSignals: [
    { metric: 'Email Revenue', change: -40, direction: 'down' },
    { metric: 'Paid Social Revenue', change: -30, direction: 'down' },
    { metric: 'Organic Revenue', change: -35, direction: 'down' }
  ],
  
  // Ranked reasoning (hierarchy)
  rankedReasoning: {
    primary: [
      'Email list engagement dropped 40% following deliverability issues'
    ],
    secondary: [
      'Paid social CPM increased 25%, reducing reach',
      'Organic traffic stable but conversion rate declined'
    ]
  },
  
  // Intelligence signals
  intelligenceSignals: {
    confidence: 'high',
    correlation: 'Strong correlation between email deliverability and revenue decline (r=0.89)',
    likelihood: 'Likely caused by recent ESP domain reputation issues'
  },
  
  // Forward-looking prediction
  prediction: {
    statement: 'If deliverability is not resolved within 48 hours, revenue will decline an additional 20-25%',
    timeframe: 'next 48 hours'
  },
  
  // Decisive actions (NOT suggestions)
  decisiveActions: {
    primaryAction: 'Contact ESP support to resolve domain reputation immediately',
    secondaryActions: [
      'Implement backup sending domain while primary is restored',
      'Increase paid social budget 30% to offset email revenue loss'
    ]
  },
  
  state: {
    dismissed: false,
    saved: false,
    helpful: undefined
  },
  
  priority: 1
};
```

---

## ✅ Critical Product Rules

### DO:
- ✅ **Show fewer insights, make them stronger**
- ✅ **Combine related signals** - Never show separate cards for correlated metrics
- ✅ **One dominant object** - Primary insight is THE focus
- ✅ **Be opinionated** - The system decides what matters
- ✅ **Use strong language** - "Do this next:" not "Consider..."
- ✅ **Include predictions** - Forward-looking, not reactive
- ✅ **Show confidence** - High/Medium/Low intelligence signals

### DON'T:
- ❌ **Don't show many equal-weight cards**
- ❌ **Don't repeat similar insights**
- ❌ **Don't use passive language** ("Recommended", "Check next")
- ❌ **Don't be neutral** - Be decisive
- ❌ **Don't exceed 3 secondary insights**
- ❌ **Don't create dashboard feel**

---

## 🎯 States

### Loading
```tsx
<AIDecisionSystem status="loading" />
```
Shows skeleton cards with calm animation.

### Empty
```tsx
<AIDecisionSystem status="empty" />
```
Shows: "No significant changes detected"

### Error
```tsx
<AIDecisionSystem status="error" error="Failed to load" onRetry={retry} />
```
Shows error with retry button.

---

## 🔌 Integration with Legacy System

The system is backwards compatible:

```tsx
import { convertLegacySignals } from '@/utils/insights/insightHelpers';

// Convert old format to new
const legacySignals = generatePerformanceSignals(data, metrics);
const newInsights = convertLegacySignals(legacySignals.signals);
const primaryInsight = legacySignals.primaryInsight 
  ? convertLegacySignals([legacySignals.primaryInsight])[0]
  : undefined;

<AIDecisionSystem
  insights={newInsights}
  primaryInsight={primaryInsight}
  status="ready"
/>
```

---

## 🚀 Future Enhancements

- [ ] Connect to real ML/AI backend for confidence scores
- [ ] Telemetry tracking for which insights drive actions
- [ ] Backend persistence for saved/dismissed insights
- [ ] Keyboard shortcuts for actions
- [ ] Insight templates for common patterns
- [ ] Multi-user collaboration on insights
- [ ] Automated insight generation from time-series analysis

---

## 📚 Component Reference

### Available Components
- `AIDecisionSystem` - Main ultra-premium container
- `InsightEngine` - Modular premium container
- `ExecutiveNarrativeHero` - Hero narrative with confidence
- `SinglePrimaryInsight` - Large dominant insight card
- `MinimalSecondaryInsight` - Small supporting insight card
- `InsightCardPremium` - Premium card with variants
- `MetricDisplay` - Atomic metric display component
- `InsightBadge` - Type badges (Anomaly, Momentum, etc.)
- `ExplanationPanel` - AI reasoning display

### Available Utilities
- `convertLegacySignals()` - Convert old format to new
- `generatePremiumMockInsights()` - Mock data for testing
- `generateAIDecisionSystemMock()` - Ultra-premium mock data
- `filterInsightsByType()` - Filter by type
- `getInsightsNeedingAttention()` - Get actionable insights

---

**Remember**: This system should make users feel:

> "I don't need to analyze anything. The system already understands what's happening and tells me exactly what to do."

That's the bar. Nothing less.