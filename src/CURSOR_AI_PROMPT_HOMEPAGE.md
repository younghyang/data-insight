# AI PROMPT FOR CURSOR AI - HOMEPAGE RECREATION

## PROJECT CONTEXT
Create a **CSV Analysis Tool Landing Page** for a SaaS product called "DataInsight" that transforms raw marketing CSV data into actionable business insights. This is targeted at Gen Z marketers with a modern, vibrant design system.

---

## DESIGN SYSTEM & COLORS

### Color Palette (Gen Z Marketing Theme)
```css
/* Primary Colors */
--primary: #0066ff;           /* Electric Blue - Main CTA & brand */
--secondary: #8b5cf6;         /* Vibrant Purple - Secondary actions */
--accent: #10b981;            /* Electric Green - Success & growth */
--destructive: #ff6b35;       /* Hot Orange - Alerts */

/* Backgrounds */
--background: #fafbff;        /* Soft off-white */
--card: #ffffff;              /* Pure white cards */
--muted: #f1f3ff;            /* Soft blue tint */

/* Text Colors */
--foreground: #1a1d29;        /* Dark text */
--muted-foreground: #64748b;  /* Subtle text */

/* Borders & Inputs */
--border: #e2e8f0;
--radius: 0.75rem;           /* 12px rounded corners */

/* Chart Colors */
--chart-1: #0066ff;          /* Electric Blue */
--chart-2: #8b5cf6;          /* Vibrant Purple */
--chart-3: #10b981;          /* Electric Green */
--chart-4: #f59e0b;          /* Bright Orange */
--chart-5: #ef4444;          /* Vivid Red */
```

### Typography
- **Font Size Base:** 16px
- **Headings:** Medium weight (500)
- **Body:** Normal weight (400)
- **Line Height:** 1.5 for all text

---

## TECH STACK REQUIREMENTS

### Framework & Libraries
- **React 18+** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons (NOT FontAwesome, NOT React Icons)
- **shadcn/ui** components:
  - Button (`./components/ui/button`)
  - Card (`./components/ui/card`)
  - Avatar (`./components/ui/avatar`)

### Component Structure
```
/components
  ├── LandingPage.tsx          (Main homepage component)
  ├── TestimonialsSection.tsx  (Testimonials grid)
  └── /ui
      ├── button.tsx
      ├── card.tsx
      └── avatar.tsx
```

---

## PAGE SECTIONS (Top to Bottom)

### 1. HEADER (Sticky Navigation)
**Layout:**
- White background (`bg-card`)
- Border bottom (`border-b`)
- Container with max-width, centered
- Flexbox: space-between alignment

**Elements:**
- **Left:** 
  - BarChart3 icon (h-8 w-8, electric blue `text-primary`)
  - Company name "DataInsight" (text-xl, semibold)
- **Right:**
  - "Get Started" button (primary CTA)

**Functionality:**
- Accepts `onGetStarted` prop (function to navigate to upload page)

---

### 2. HERO SECTION
**Layout:**
- Padding: py-20 px-4
- Centered text alignment
- Max-width: 4xl (896px)

**Content:**
- **Main Headline (H1):**
  - Size: text-4xl on mobile, text-6xl on desktop (md:text-6xl)
  - Text: "Transform Your **CSV Data** Into Actionable Insights"
  - "CSV Data" should be electric blue (`text-primary`)
  - Line break after "CSV Data"
  - Bottom margin: mb-6
  - Line height: leading-tight

- **Subheadline (P):**
  - Size: text-xl
  - Color: `text-muted-foreground`
  - Max-width: 2xl (672px), centered
  - Text: "Upload your CSV file and get detailed analytics, performance metrics, and strategic recommendations in minutes, not hours."
  - Bottom margin: mb-8

- **CTA Buttons (Flex Row):**
  - Flex direction: column on mobile, row on sm+ screens
  - Gap: gap-4
  - Centered justify

  **Primary Button:**
  - Size: lg (text-lg px-8 py-3)
  - Background: `bg-gradient-to-r from-blue-600 to-purple-600`
  - Hover: `hover:from-blue-700 hover:to-purple-700`
  - Icon: Upload icon (mr-2 h-5 w-5)
  - Text: "Analyze My Data"
  - OnClick: `onGetStarted` function

  **Secondary Button:**
  - Variant: outline
  - Size: lg
  - Border: `border-blue-200`
  - Text color: `text-blue-700`
  - Hover: `hover:bg-blue-50`
  - Icon: Eye icon (mr-2 h-5 w-5)
  - Text: "View Sample Report"
  - OnClick: `onViewSample` function

---

### 3. HOW IT WORKS SECTION
**Layout:**
- Padding: py-16 px-4
- Background: `bg-muted/20` (subtle tint)
- Container max-width: 6xl

**Heading:**
- H2: "How It Works"
- Size: text-3xl
- Center aligned
- Bottom margin: mb-12

**Three-Column Grid:**
- Grid: `grid md:grid-cols-3 gap-8`
- Each item is a Card component with `p-6 text-center`

**Card 1 - Upload:**
- Icon container: `w-12 h-12 bg-primary/10 rounded-lg` (centered with `mx-auto mb-4`)
- Icon: Upload (h-6 w-6 text-primary)
- Heading: "1. Upload Your CSV" (text-xl mb-2)
- Description: "Simply drag and drop your CSV file or click to browse. We support files up to 100MB." (text-muted-foreground)

**Card 2 - AI Analysis:**
- Icon: Zap (same styling as Card 1)
- Heading: "2. AI Analysis"
- Description: "Our advanced algorithms analyze your data patterns, trends, and anomalies automatically."

**Card 3 - Get Insights:**
- Icon: Download (same styling as Card 1)
- Heading: "3. Get Insights"
- Description: "Receive detailed reports with visualizations, KPIs, and actionable recommendations."

---

### 4. FEATURES SECTION
**Layout:**
- Padding: py-16 px-4
- Container max-width: 6xl

**Heading:**
- H2: "What You'll Get"
- Size: text-3xl
- Center aligned
- Bottom margin: mb-12

**Feature Grid:**
- Grid: `grid md:grid-cols-2 lg:grid-cols-3 gap-6`
- Each feature: flex layout with icon and text

**Feature 1:**
- Icon: TrendingUp (h-6 w-6 text-primary mt-1)
- Title (H4): "Performance Metrics"
- Description: "Key performance indicators and trend analysis" (text-muted-foreground text-sm)

**Feature 2:**
- Icon: Target
- Title: "Strategic Insights"
- Description: "Actionable recommendations for improvement"

**Feature 3:**
- Icon: BarChart3
- Title: "Visual Reports"
- Description: "Beautiful charts and graphs for presentations"

---

### 5. TESTIMONIALS SECTION
**Component:** TestimonialsSection (separate component)

**Layout:**
- Padding: py-16 px-4
- Background: `bg-muted/20`
- Container max-width: 6xl

**Heading:**
- H2: "Trusted by 1,000+ businesses"
- Size: text-3xl
- Center aligned
- Bottom margin: mb-12

**Testimonials Grid:**
- Grid: `grid md:grid-cols-3 gap-6`
- Each testimonial is a Card with `p-6`

**Testimonial Data (Array):**
```javascript
[
  {
    name: 'Sarah Johnson',
    role: 'Marketing Director',
    company: 'TechStart Inc.',
    avatar: 'SJ',
    rating: 5,
    quote: 'DataInsight helped us identify $50K in wasted ad spend within minutes. The insights were incredibly actionable.'
  },
  {
    name: 'Michael Chen',
    role: 'Data Analyst',
    company: 'Growth Co.',
    avatar: 'MC',
    rating: 5,
    quote: 'Finally, a tool that turns raw CSV data into strategic recommendations. Saved us weeks of manual analysis.'
  },
  {
    name: 'Emily Rodriguez',
    role: 'CEO',
    company: 'Local Business',
    avatar: 'ER',
    rating: 5,
    quote: 'As a small business owner, I don\'t have time for complex analytics. This tool gives me everything I need in one report.'
  }
]
```

**Testimonial Card Structure:**
- **5-Star Rating Row:**
  - Flex row of 5 Star icons
  - Icon styling: `h-4 w-4 fill-yellow-400 text-yellow-400`
  - Bottom margin: mb-4

- **Quote:**
  - Blockquote element
  - Color: `text-muted-foreground`
  - Bottom margin: mb-4
  - Wrapped in quotes

- **Author Section:**
  - Flex row: `flex items-center space-x-3`
  - Avatar component with fallback (initials)
  - Name: `font-medium`
  - Role & Company: `text-sm text-muted-foreground`

---

### 6. FINAL CTA SECTION
**Layout:**
- Padding: py-20 px-4
- Background: `bg-primary` (electric blue)
- Text color: `text-primary-foreground` (white)
- Container max-width: 3xl
- Center aligned

**Content:**
- **Heading (H2):** "Ready to unlock your data's potential?"
  - Size: text-3xl
  - Bottom margin: mb-4

- **Subheadline (P):**
  - Size: text-xl
  - Opacity: opacity-90
  - Bottom margin: mb-8
  - Text: "Join thousands of businesses making data-driven decisions with our platform."

- **CTA Button:**
  - Size: lg (text-lg px-8 py-3)
  - Variant: secondary (inverted colors for contrast)
  - Text: "Start Your Analysis Now"
  - OnClick: `onGetStarted`

---

### 7. FOOTER
**Layout:**
- Border top: `border-t`
- Padding: py-8 px-4
- Container centered
- Text center

**Content:**
- Copyright text: "© 2024 DataInsight. All rights reserved."
- Color: `text-muted-foreground`

---

## COMPONENT PROPS & INTERFACES

### LandingPage Component
```typescript
interface LandingPageProps {
  onGetStarted: () => void;   // Navigate to upload interface
  onViewSample: () => void;    // Navigate to sample report view
}
```

### Imports Required
```typescript
import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Zap, 
  Upload, 
  Download, 
  Eye,
  Star 
} from 'lucide-react';
```

---

## RESPONSIVENESS

### Breakpoints
- **Mobile:** Default (< 768px)
- **Tablet:** md (768px+)
- **Desktop:** lg (1024px+)

### Responsive Patterns
- Grid: 1 column on mobile → 2-3 columns on md+
- Text sizes: Smaller on mobile (text-4xl → md:text-6xl)
- Flex direction: column on mobile → row on sm+
- Padding: Reduced on mobile, increased on desktop

---

## ACCESSIBILITY REQUIREMENTS

- All buttons must have clear text labels
- Icons should have semantic meaning (Upload = upload action)
- Color contrast ratio: WCAG AA compliant
- Focus states: Visible ring on keyboard navigation
- Semantic HTML: Use proper heading hierarchy (H1 → H2 → H3)

---

## ANIMATION & INTERACTIONS

### Hover States
- Buttons: Slightly darker background
- Cards: Can add subtle shadow lift (optional)
- Links: Underline or color change

### Transitions
- All interactive elements: `transition-all` or `transition-colors`
- Duration: Fast (150-300ms)

---

## FILE STRUCTURE OUTPUT

Create these files:

1. **`/components/LandingPage.tsx`**
   - Main homepage component
   - Imports TestimonialsSection

2. **`/components/TestimonialsSection.tsx`**
   - Testimonials grid component
   - Self-contained with testimonial data

3. **`/styles/globals.css`**
   - CSS variables for color system
   - Typography base styles
   - Tailwind configuration

---

## TESTING CHECKLIST

✅ Header "Get Started" button triggers onGetStarted function
✅ Hero "Analyze My Data" button triggers onGetStarted function
✅ Hero "View Sample Report" button triggers onViewSample function
✅ Final CTA "Start Your Analysis Now" button triggers onGetStarted function
✅ All 3 "How It Works" cards render with correct icons
✅ All 3 feature items render with correct icons
✅ All 3 testimonials render with 5 stars, quote, and author info
✅ Responsive layout works on mobile (320px), tablet (768px), desktop (1440px)
✅ Color palette matches Gen Z marketing theme (electric blue, purple, green)

---

## IMPORTANT NOTES

⚠️ **Use ONLY Lucide React icons** - Do not use any other icon library
⚠️ **Follow exact color codes** - Do not substitute with approximations
⚠️ **Tailwind classes only** - No inline styles except where specified
⚠️ **Component imports** - Use `./components/ui/*` paths for shadcn components
⚠️ **TypeScript strict mode** - All props must be typed with interfaces
⚠️ **No placeholder images** - Use icon components instead of img tags
⚠️ **Gradient syntax** - Use Tailwind gradient utilities (bg-gradient-to-r)

---

## EXAMPLE USAGE

```typescript
// App.tsx usage example
import { LandingPage } from './components/LandingPage';

function App() {
  const handleGetStarted = () => {
    // Navigate to upload page
    console.log('Navigate to upload');
  };

  const handleViewSample = () => {
    // Navigate to sample report
    console.log('Navigate to sample');
  };

  return (
    <LandingPage 
      onGetStarted={handleGetStarted}
      onViewSample={handleViewSample}
    />
  );
}
```

---

## SUCCESS CRITERIA

The homepage is complete when:
1. ✅ All 7 sections render in correct order
2. ✅ All buttons are functional and trigger correct callbacks
3. ✅ Color palette matches Gen Z marketing theme exactly
4. ✅ Typography is consistent and accessible
5. ✅ Layout is fully responsive (mobile → desktop)
6. ✅ All icons are from Lucide React library
7. ✅ No console errors or TypeScript warnings
8. ✅ Visual hierarchy guides users to primary CTA (Get Started)

---

**END OF HOMEPAGE PROMPT**
