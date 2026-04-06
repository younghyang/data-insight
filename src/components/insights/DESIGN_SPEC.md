# AI Decision System - Visual Design Specification

## 🎯 The Experience

**What the user sees:**

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  Revenue is declining, driven by reduced campaign delivery     │
│  across paid channels.                                         │
│                                                                 │
│  High confidence • Last 7 days vs previous period              │
│  If this trend continues, conversions will decline 15–20%      │
│  next week.                                                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                                                    [︙ Actions]  │
│                                                                 │
│  Performance is declining across key metrics                   │
│                                                                 │
│  • Impressions      ↓35%                                       │
│  • Conversions      ↓35%                                       │
│  • Spend            ↓22%                                       │
│                                                                 │
│  Campaign delivery issues are the primary cause.               │  ← Point of View
│                                                                 │
│  High confidence                                               │
│  Strong correlation detected between impression decline        │
│  and conversion loss                                           │
│                                                                 │
│  PRIMARY DRIVER                                                │
│  • Reduced campaign delivery (-35%)                            │
│                                                                 │
│  SECONDARY EFFECTS                                             │
│  • Conversions declined proportionally                         │
│  • Spend decreased alongside delivery                          │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Conversions are expected to decline an additional       │  │
│  │ 15–20% over the next 7 days if delivery is not         │  │
│  │ restored.                                               │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
│  MOST IMPORTANT ACTION:                                        │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Fix campaign delivery issues immediately                │  │  ← Emphasized
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Then:                                                         │
│  • Review spend pacing                                         │
│  • Audit platform delivery logs                                │
│                                                                 │
│  See why                                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐  ┌──────────────────────────┐
│ Email engagement         │  │ Acquisition costs        │
│ climbing steadily        │  │ trending upward          │
│                          │  │                          │
│ ↑18% Open Rate          │  │ ↑12% CPA                │
│                          │  │                          │
│ Subject line             │  │ Gradual increase         │
│ optimization driving...  │  │ despite stable...        │
│                          │  │                          │
│ High confidence          │  │ Medium confidence        │
│                          │  │                          │
│ Do this:                 │  │ Do this:                 │
│ Scale winning patterns   │  │ Test lower-cost options  │
│                          │  │                          │
│ Then:                    │  │ Then:                    │
│ • Document templates     │  │ • Increase bid efficiency│
│                          │  │                          │
└──────────────────────────┘  └──────────────────────────┘
```

---

## 📐 Layout Specifications

### Executive Narrative Hero
```
┌─────────────────────────────────────────────────┐
│  Max width: 700px                              │
│  Typography: 18-20px (text-lg)                 │
│  Line height: 1.6                              │
│  Margin bottom: 16px (mb-4)                    │
│                                                │
│  Revenue is declining (-35%), driven by        │  ← Numbers bold
│  reduced campaign delivery.                    │
│                                                │
│  High confidence • Last 7 days vs prior       │  ← Meta info
│  If this trend continues, conversions will     │  ← Prediction
│  decline further next week.                    │  (italic, muted)
└─────────────────────────────────────────────────┘
```

### Primary Insight Card
```
┌─────────────────────────────────────────────────┐
│  Max width: 768px (3xl)                        │
│  Padding: 40px (p-10)                          │
│  Border radius: 24px (rounded-2xl)             │
│  Shadow: sm → md on hover                      │
│  Background: white                             │
│                                                │
│  Title: 20px (text-xl), font-semibold         │
│  Metric: 32-36px (text-[32px]), font-bold     │
│  Body: 15-16px (text-base)                    │
│                                                │
│  Point of View: font-semibold, slate-900      │
│                                                │
│  Primary Action:                               │
│  ┌─────────────────────────────────────────┐  │
│  │ Background: indigo-50                   │  │
│  │ Border: 2px indigo-200                  │  │
│  │ Text: font-bold, indigo-900             │  │
│  │ Padding: 16px                           │  │
│  │ Radius: 12px (rounded-xl)               │  │
│  └─────────────────────────────────────────┘  │
│                                                │
│  Secondary Actions:                            │
│  • Lower emphasis, slate-700                  │
│  • Simple bullets, no background              │
└─────────────────────────────────────────────────┘
```

### Secondary Insight Cards
```
┌────────────────────────┐
│  Width: 1/3 of grid    │
│  Padding: 20px (p-5)   │
│  Border radius: 16px   │
│  Shadow: sm only       │
│  Background: white/60  │  ← Semi-transparent
│  Opacity: hover → 100% │
│                        │
│  Title: 14px, semibold │
│  Metric: 20-24px       │
│  Body: 12px            │
│                        │
│  Actions: Condensed    │
│  Max 2 items shown     │
└────────────────────────┘
```

---

## 🎨 Color Palette

### Semantic Colors
```css
/* Positive (Growth, Success) */
--emerald-600: #10B981;

/* Negative (Decline, Alert) */
--rose-600: #E11D48;

/* Neutral (Stable, Information) */
--slate-600: #475569;
--slate-700: #334155;
--slate-800: #1E293B;
--slate-900: #0F172A;

/* Highlight (Actions, Interactive) */
--indigo-50: #EEF2FF;
--indigo-200: #C7D2FE;
--indigo-600: #4F46E5;
--indigo-900: #312E81;

/* Confidence Indicators */
--emerald-600: High confidence
--slate-600: Medium confidence
--amber-600: Low confidence
```

### Usage Guidelines
- **Never use random colors** - Stick to semantic palette
- **Text hierarchy**: slate-900 → slate-800 → slate-700 → slate-600
- **Backgrounds**: white, slate-50, indigo-50 only
- **Borders**: slate-200, slate-300, indigo-200

---

## 📏 Typography Scale

### Font Family
```css
font-family: Inter, system-ui, sans-serif;
```

### Scale
```
Executive Narrative:  18-20px  (text-lg)        line-height: 1.6
Primary Title:        20px     (text-xl)        font-semibold
Primary Metric:       32-36px  (text-[32px])    font-bold, tracking-tight
Secondary Metric:     20-24px  (text-2xl)       font-bold
Body Text:            15-16px  (text-base)      line-height: relaxed
Small Text:           14px     (text-sm)        
Extra Small:          12px     (text-xs)        
Labels:               10-12px  (text-xs)        uppercase, tracking-wide
```

### Font Weights
```
Regular:    400  (Default body text)
Medium:     500  (Emphasized text, actions)
Semibold:   600  (Titles, headings)
Bold:       700  (Metrics, primary actions)
```

---

## 📦 Spacing System

### Card Padding
```
Primary Insight:     40px  (p-10)
Secondary Insight:   20px  (p-5)
Action Section:      16px  (p-4)
```

### Vertical Rhythm
```
Between sections:    24-32px  (space-y-6 to space-y-8)
Within sections:     16-20px  (space-y-4 to space-y-5)
Between list items:  8-10px   (space-y-2 to space-y-2.5)
Tight spacing:       4-6px    (space-y-1 to space-y-1.5)
```

### Horizontal Gaps
```
Between cards:       16px  (gap-4)
Icon to text:        8-12px (gap-2 to gap-3)
```

---

## 🎭 Interaction States

### Hover States
```
Cards:
  Before: shadow-sm
  After:  shadow-md + border-slate-200

Actions (hidden):
  Before: opacity-0
  After:  opacity-100
  Transition: 200ms

Buttons:
  Before: text-indigo-600
  After:  text-indigo-700
```

### Focus States
```
Keyboard focus: ring-2 ring-indigo-500 ring-offset-2
```

### Transitions
```
Standard:   200ms ease-in-out
Expansion:  150ms ease-in-out
Quick:      100ms
```

---

## 🏷️ Component Variants

### Primary Insight (THE dominant object)
```
Size:        Large (max-w-3xl, p-10)
Emphasis:    High (shadow-md on hover)
Metrics:     32-36px
Actions:     Primary + Secondary split
Badge:       "Key Insight" (indigo)
```

### Secondary Insights (Supporting)
```
Size:        Small (p-5)
Emphasis:    Low (shadow-sm, bg-white/60)
Metrics:     20-24px
Actions:     Condensed (max 2)
Badge:       Type-based (trend/anomaly/etc)
```

---

## 📱 Responsive Behavior

### Desktop (≥1024px)
```
Narrative:   700px centered
Primary:     768px centered
Grid:        3 columns
```

### Tablet (768px - 1023px)
```
Narrative:   90% width
Primary:     90% width
Grid:        2 columns
```

### Mobile (<768px)
```
Narrative:   95% width, 16-18px text
Primary:     95% width, 28-32px metrics
Grid:        1 column
Padding:     Reduced to p-6
```

---

## ✅ Accessibility

### Contrast Ratios
```
Primary text (slate-900): 17.2:1 (AAA)
Body text (slate-700):    9.5:1  (AAA)
Secondary text (slate-600): 7.1:1 (AA)
```

### Focus Management
```
All interactive elements: Visible focus ring
Keyboard navigation: Tab order logical
Expandable sections: ARIA attributes
```

### Screen Readers
```
Action buttons: Descriptive labels
Icons: aria-label or aria-hidden
State changes: aria-live regions
```

---

## 🚫 Anti-Patterns to Avoid

### Visual Anti-Patterns
- ❌ Multiple equal-weight cards
- ❌ Heavy borders or shadows
- ❌ Excessive colors or gradients
- ❌ Cluttered layouts
- ❌ Too many font weights

### Content Anti-Patterns
- ❌ Passive language ("Consider...", "You might...")
- ❌ Repeated metrics across cards
- ❌ Generic insights that don't guide
- ❌ Missing confidence indicators
- ❌ No forward-looking predictions

### Interaction Anti-Patterns
- ❌ Always-visible action buttons (show on hover)
- ❌ Modals for explanations (use inline expand)
- ❌ Unclear action hierarchy (primary must be obvious)

---

## 🎯 Success Metrics

**User should feel:**
- "The system understands what's happening"
- "I know exactly what to do next"
- "I don't need to analyze anything"
- "The interface reduces my cognitive load"

**Design should achieve:**
- ONE dominant visual focus (primary insight)
- ZERO ambiguity about priorities
- INSTANT clarity on next actions
- CALM, confident aesthetic
