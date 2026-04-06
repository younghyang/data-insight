# COMPLETE PRODUCT SPECIFICATION - DataInsight CSV Analysis Tool

## 🎯 PRODUCT OVERVIEW

**Product Name:** DataInsight  
**Type:** B2B SaaS - CSV Analysis & Marketing Intelligence Platform  
**Target Audience:** Gen Z marketers, digital marketing teams, performance marketers  
**Core Value Proposition:** Transform raw CSV marketing data into actionable insights in 5 minutes using elite AI-powered metric recognition

---

## 📐 ARCHITECTURE

### Application Flow
```
Landing Page → Upload CSV → Processing → Performance Dashboard
     ↓              ↓            ↓              ↓
  (Sample)      (Backend)   (AI Analysis)  (Full Analytics)
```

### State Management
- **Router:** Simple state-based routing ('landing' | 'upload' | 'results' | 'sample')
- **Data Flow:** Upload CSV → Backend Analysis → Store in Supabase → Display Results
- **Key States:** 
  - `analysisId` - Unique ID for each CSV analysis
  - `fileName` - Original CSV filename

---

## 🎨 DESIGN SYSTEM

### Color Palette (Gen Z Marketing Theme)
```css
/* Primary Brand Colors */
--primary: #0066ff;              /* Electric Blue */
--secondary: #8b5cf6;            /* Vibrant Purple */
--accent: #10b981;               /* Electric Green - Success */
--destructive: #ff6b35;          /* Hot Orange - Alerts */

/* Backgrounds */
--background: #fafbff;           /* Soft off-white */
--card: #ffffff;                 /* Pure white */
--muted: #f1f3ff;               /* Soft blue tint */

/* Text */
--foreground: #1a1d29;          /* Dark primary text */
--muted-foreground: #64748b;    /* Secondary text */

/* Chart Colors */
--chart-1: #0066ff;  /* Blue */
--chart-2: #8b5cf6;  /* Purple */
--chart-3: #10b981;  /* Green */
--chart-4: #f59e0b;  /* Orange */
--chart-5: #ef4444;  /* Red */
```

### Typography
- Base: 16px
- Headings: Medium weight (500)
- Body: Normal (400)
- Line height: 1.5

### Spacing & Borders
- Border radius: 0.75rem (12px)
- Border color: #e2e8f0

---

## 🛠 TECH STACK

### Frontend
- **React 18+** with TypeScript
- **Tailwind CSS 4.0** (CSS variables, no config file)
- **Lucide React** for icons
- **shadcn/ui** component library
- **Recharts** for data visualization
- **Sonner** for toast notifications
- **React Hook Form** for form handling
- **Supabase Client** for backend API calls

### Backend (Supabase Edge Functions)
- **Deno** runtime
- **Hono** web framework
- **Supabase** for database & storage
- **OpenAI API** for AI insights
- **papaparse** for CSV parsing

### Key Libraries
```json
{
  "react": "^18.0.0",
  "lucide-react": "latest",
  "recharts": "latest",
  "sonner": "^2.0.3",
  "react-hook-form": "7.55.0"
}
```

---

## 📱 APPLICATION VIEWS

### 1. LANDING PAGE (`/components/LandingPage.tsx`)

**Purpose:** Marketing homepage with value proposition

**Sections:**
1. Header (sticky nav with logo + CTA)
2. Hero (headline, subheadline, 2 CTAs)
3. How It Works (3-step process)
4. Features ("What You'll Get")
5. Testimonials (3 customer reviews)
6. Final CTA (conversion section)
7. Footer

**Props:**
```typescript
interface LandingPageProps {
  onGetStarted: () => void;
  onViewSample: () => void;
}
```

**Key Features:**
- Gradient CTA buttons (blue → purple)
- 5-star testimonial cards
- Responsive grid layouts
- Brand color consistency

---

### 2. UPLOAD INTERFACE (`/components/UploadInterface.tsx`)

**Purpose:** CSV file upload with drag-and-drop

**Features:**
- Drag-and-drop zone
- File browser fallback
- File validation (CSV only, 100MB max)
- Upload progress indicator
- Loading states with animations
- Error handling with toast notifications

**Flow:**
1. User drops/selects CSV file
2. Frontend validates file type & size
3. File sent to backend `/make-server-0115f08a/analyze`
4. Backend returns `analysisId`
5. Navigate to results view

**Backend Endpoint:**
```
POST /make-server-0115f08a/analyze
Body: FormData with CSV file
Response: { analysisId: string }
```

**Props:**
```typescript
interface UploadInterfaceProps {
  onFileUpload: (analysisId: string, fileName: string) => void;
  onBack: () => void;
}
```

---

### 3. PERFORMANCE DASHBOARD (`/components/PerformanceReportUpdated.tsx`)

**Purpose:** Complete analytics dashboard with all insights

**Layout Structure:**
```
┌─────────────────────────────────────────┐
│ Header (File name, Back button)        │
├─────────────────────────────────────────┤
│ KPI Summary Cards (4-6 metrics)        │
├─────────────────────────────────────────┤
│ Multi-Line Chart (with date filters)   │
├─────────────────────────────────────────┤
│ Event Log (clickable timeline)         │
├─────────────────────────────────────────┤
│ SMART Goals (Kanban board)             │
├─────────────────────────────────────────┤
│ AI Insights (GPT recommendations)      │
├─────────────────────────────────────────┤
│ Rich Text Notes                         │
└─────────────────────────────────────────┘
```

**Props:**
```typescript
interface PerformanceReportProps {
  analysisId: string;     // "sample" or UUID from upload
  fileName: string;
  onStartOver: () => void;
}
```

**Data Fetching:**
- Sample mode: Uses hardcoded sample data
- Analysis mode: Fetches from `/make-server-0115f08a/results/{analysisId}`

---

## 🧠 ELITE AI METRIC RECOGNITION SYSTEM

### Marketing Dictionary (`/supabase/functions/server/marketing-dictionary.tsx`)

**Purpose:** World-class term recognition for 500+ marketing metrics

**Intelligence Features:**
1. **Multi-platform support:** Google, Meta, TikTok, LinkedIn, Twitter, Amazon, etc.
2. **Smart aliases:** Recognizes variations (CPC, cost_per_click, avg_cpc, etc.)
3. **Category detection:** Cost, rate, count, revenue, time, ratio, performance
4. **Data type inference:** Currency, percentage, integer, decimal, duration
5. **Aggregation logic:** Determines if metric should be summed or averaged

**Categories:**
- **Cost Metrics:** CPC, CPM, CPA, CPL, Spend (average, not sum)
- **Rate Metrics:** CTR, Conversion Rate, Bounce Rate (percentage, average)
- **Count Metrics:** Clicks, Impressions, Conversions (integer, sum)
- **Revenue Metrics:** Revenue, ROAS, AOV (currency, sum for revenue, average for ROAS)
- **Label Columns:** Any column with "ID" in name (excluded from charts/KPIs)

**Example Terms:**
```typescript
{
  term: 'cpc',
  aliases: ['cost_per_click', 'cost per click', 'avg_cpc', 'average_cpc'],
  category: 'cost',
  dataType: 'currency',
  preferSum: false,  // ← MUST average, not sum
  symbol: '$',
  decimalPlaces: 2
}

{
  term: 'ctr',
  aliases: ['click_through_rate', 'click through rate', 'clickthrough_rate'],
  category: 'rate',
  dataType: 'percentage',
  preferSum: false,
  symbol: '%',
  decimalPlaces: 2
}
```

### Intelligent Data Processing Rules

**CRITICAL RULES:**
1. ✅ **ID Columns Excluded:** Any column name containing "ID" (case-insensitive) is excluded from:
   - KPI summary cards
   - Multi-line charts
   - Metric selectors
   - Calculations

2. ✅ **Percentage Metrics (Averages):**
   - CTR, Conversion Rate, Bounce Rate, etc.
   - Display with % symbol
   - Calculate average, NOT sum
   - 2 decimal places

3. ✅ **Cost Metrics (Averages):**
   - CPC, CPM, CPA, CPL, Cost/Conv
   - Display with $ symbol
   - Calculate average, NOT sum
   - 2 decimal places

4. ✅ **Count Metrics (Sums):**
   - Clicks, Impressions, Conversions, Sessions
   - Display as integers
   - Calculate sum
   - No decimal places (or 2 if decimal data)

5. ✅ **Revenue Metrics (Mixed):**
   - Revenue, Sales: SUM
   - ROAS, ROI: AVERAGE
   - All display with $ symbol
   - 2 decimal places

6. ✅ **Date Column Detection:**
   - Automatically detect date columns
   - Parse formats: YYYY-MM-DD, MM/DD/YYYY, DD-MM-YYYY
   - Use for time-series charts
   - Enable date range filtering

---

## 📊 CORE FEATURES

### Feature 1: KPI Summary Cards (`/components/KPICardsGrid.tsx`)

**Display:**
- Grid of 4-6 metric cards
- Each shows: Metric name, Total value, Trend indicator
- Color-coded by category (blue for clicks, green for revenue, etc.)

**Data:**
```typescript
interface KPI {
  label: string;        // "Total Clicks"
  value: string;        // "125,432"
  change: string;       // "+12.5%"
  trend: 'up' | 'down'; // Arrow direction
  color: string;        // Chart color
}
```

**Logic:**
- Automatically select top 4-6 metrics
- Exclude ID columns
- Apply intelligent aggregation (sum vs average)
- Format with proper symbols ($, %)
- Always show 2 decimal places

---

### Feature 2: Multi-Line Chart (`/components/MultiLineChart.tsx`)

**Features:**
- Display multiple metrics on single chart
- X-axis: Date (continuous timeline)
- Y-axis: Metric values
- Legend with color coding
- Responsive tooltips
- Date range filtering

**Filtering Options:**
1. Last 7 days
2. Last 30 days
3. Last 90 days
4. Custom "Last __ days" input
5. All time

**Chart Configuration:**
```typescript
{
  xAxis: { dataKey: 'date', type: 'category' },
  yAxis: { tickFormatter: (value) => formatNumber(value) },
  lines: [
    { dataKey: 'clicks', stroke: '#0066ff', name: 'Clicks' },
    { dataKey: 'conversions', stroke: '#10b981', name: 'Conversions' }
  ],
  tooltip: { formatter: (value, name) => formatWithSymbol(value, name) }
}
```

**Metric Selector:**
- Checkbox list of all available metrics
- Exclude ID columns
- Toggle metrics on/off
- Remember selections in state

---

### Feature 3: Event Log System (`/components/EventListDialog.tsx`)

**Purpose:** Track marketing events (launches, campaigns, changes)

**Event Types:**
1. **Single-date events:** "Campaign Launch - 2024-03-15"
2. **Date-range events:** "Q1 Promotion - Mar 1 to Mar 31"

**Features:**
- Create events via dialog
- Display as timeline on chart
- Click event text to view details
- Visual markers on chart (vertical lines)
- Edit/delete events
- Color-coded by type

**Data Structure:**
```typescript
interface Event {
  id: string;
  name: string;
  date: string;           // YYYY-MM-DD
  endDate?: string;       // Optional for ranges
  description?: string;
  type: 'single' | 'range';
}
```

**Storage:** Saved to Supabase KV store per analysisId

---

### Feature 4: SMART Goals Tracker (`/components/IntelligentGoalTracker.tsx`)

**Display:** Kanban board with 3 columns
- 🎯 To Do
- 🚀 In Progress  
- ✅ Completed

**AI Recognition:**
- Detects SMART criteria from natural language input
- Extracts: Specific, Measurable, Achievable, Relevant, Time-bound
- Auto-categorizes goals

**Example Input:**
```
"Increase CTR by 15% in Q2 2024"
```

**AI Extraction:**
```json
{
  "specific": "Increase Click-Through Rate",
  "measurable": "15% improvement",
  "achievable": "Based on current 2.3% CTR",
  "relevant": "Aligns with user acquisition goals",
  "timeBound": "Q2 2024 (Apr-Jun)"
}
```

**Features:**
- Drag-and-drop between columns
- Add/edit/delete goals
- Progress tracking
- Visual SMART criteria breakdown
- Stored per analysisId

**Data Structure:**
```typescript
interface Goal {
  id: string;
  title: string;
  status: 'todo' | 'in-progress' | 'completed';
  smartCriteria: {
    specific: string;
    measurable: string;
    achievable: string;
    relevant: string;
    timeBound: string;
  };
  createdAt: string;
}
```

---

### Feature 5: AI Insights Engine (`/components/AIInsights.tsx`)

**Purpose:** GPT-powered strategic recommendations

**Process:**
1. User clicks "Generate Insights"
2. Frontend sends metrics to backend
3. Backend calls OpenAI API with prompt
4. Returns 3-5 insights with icons

**Prompt Template:**
```
Analyze this marketing data and provide 3-5 strategic insights:

Metrics:
- Total Clicks: 125,432
- CTR: 2.34%
- CPC: $1.25
- Conversions: 2,140
- Conversion Rate: 1.71%

Provide insights in this format:
1. [Insight title] - [Detailed recommendation]
```

**Display:**
- Card-based layout
- Icon per insight (TrendingUp, Target, AlertTriangle, etc.)
- Color-coded by priority
- Copy to clipboard functionality

**Rate Limiting:**
- Max 3 generations per session
- Loading spinner during generation
- Error handling with retry

---

### Feature 6: Rich Text Notes (`/components/RichTextEditorEnhanced.tsx`)

**Features:**
- Full WYSIWYG editor
- Formatting: Bold, Italic, Underline
- Lists: Bullet, Numbered
- Headings: H1, H2, H3
- Auto-save to backend
- Markdown export

**Toolbar:**
- Bold, Italic, Underline buttons
- Heading dropdowns
- List buttons
- Clear formatting
- Undo/Redo

**Storage:**
- Saved to Supabase per analysisId
- Auto-save on change (debounced 1s)

---

### Feature 7: Date Comparison (`/components/CustomDateComparisonPanel.tsx`)

**Purpose:** Compare metrics across date ranges

**Features:**
- Select 2 date ranges
- Side-by-side comparison
- Percentage change calculations
- Visual indicators (↑↓ arrows)

**Display:**
```
Clicks: 
  Period 1: 10,234  →  Period 2: 12,450  (+21.6% ↑)

CTR:
  Period 1: 2.1%    →  Period 2: 2.8%    (+33.3% ↑)
```

---

## 🔧 BACKEND ARCHITECTURE

### Server File (`/supabase/functions/server/index.tsx`)

**Framework:** Hono (Express-like for Deno)

**Endpoints:**

#### 1. POST `/make-server-0115f08a/analyze`
- Accepts CSV file upload
- Parses CSV with papaparse
- Analyzes metrics using marketing dictionary
- Stores results in Supabase KV store
- Returns analysisId

**Request:**
```typescript
FormData { file: File }
```

**Response:**
```json
{
  "analysisId": "uuid-v4",
  "fileName": "campaign_data.csv",
  "rowCount": 365,
  "metrics": ["clicks", "impressions", "ctr", "cpc"]
}
```

#### 2. GET `/make-server-0115f08a/results/{analysisId}`
- Fetches processed data from KV store
- Returns chart data, KPIs, metrics metadata

**Response:**
```json
{
  "chartData": [
    { "date": "2024-01-01", "clicks": 1234, "impressions": 52000 }
  ],
  "kpis": [
    { "label": "Total Clicks", "value": "125,432", "change": "+12%" }
  ],
  "metrics": [
    { "name": "clicks", "type": "count", "symbol": "" }
  ],
  "dateRange": { "start": "2024-01-01", "end": "2024-12-31" }
}
```

#### 3. POST `/make-server-0115f08a/generate-insights`
- Accepts metrics data
- Calls OpenAI API
- Returns AI-generated insights

**Request:**
```json
{
  "analysisId": "uuid",
  "metrics": { "clicks": 125432, "ctr": 2.34 }
}
```

**Response:**
```json
{
  "insights": [
    {
      "title": "CTR Above Industry Average",
      "description": "Your 2.34% CTR is 18% higher than...",
      "icon": "TrendingUp",
      "priority": "high"
    }
  ]
}
```

#### 4. POST/GET `/make-server-0115f08a/events/{analysisId}`
- Store and retrieve events
- Uses Supabase KV store

#### 5. POST/GET `/make-server-0115f08a/goals/{analysisId}`
- Store and retrieve goals
- AI analysis for SMART criteria

#### 6. POST/GET `/make-server-0115f08a/notes/{analysisId}`
- Store and retrieve rich text notes

---

### Data Storage (Supabase KV Store)

**Key-Value Structure:**
```typescript
// Analysis results
`analysis:${analysisId}` → { chartData, kpis, metrics }

// Events
`events:${analysisId}` → Event[]

// Goals
`goals:${analysisId}` → Goal[]

// Notes
`notes:${analysisId}` → { html: string, markdown: string }
```

**KV Operations:**
```typescript
import * as kv from './kv_store.tsx';

// Set value
await kv.set(`analysis:${id}`, data);

// Get value
const data = await kv.get(`analysis:${id}`);

// Delete value
await kv.del(`analysis:${id}`);

// Get by prefix
const allAnalyses = await kv.getByPrefix('analysis:');
```

---

### Environment Variables

**Required:**
```bash
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...
OPENAI_API_KEY=sk-xxx...
```

**Frontend Access:**
```typescript
import { projectId, publicAnonKey } from './utils/supabase/info.tsx';
```

---

## 📦 COMPONENT LIBRARY

### shadcn/ui Components Used

**Core UI:**
- `Button` - Primary/secondary/outline variants
- `Card` - Content containers
- `Badge` - Labels and tags
- `Input` - Text inputs
- `Textarea` - Multi-line inputs
- `Label` - Form labels
- `Separator` - Dividers

**Advanced:**
- `Dialog` - Modal windows
- `Popover` - Floating panels
- `Tooltip` - Hover hints
- `Tabs` - Tab navigation
- `Select` - Dropdowns
- `Checkbox` - Multi-select
- `Calendar` - Date picker
- `Accordion` - Collapsible sections
- `Progress` - Loading bars
- `Skeleton` - Loading placeholders
- `Alert` - Notifications
- `Avatar` - User icons
- `Sheet` - Side panels

**Charts:**
- `ChartContainer` from `./components/ui/chart`
- Uses Recharts library underneath

---

## 🎯 CRITICAL IMPLEMENTATION DETAILS

### 1. Number Formatting

**ALWAYS display to 2 decimal places:**
```typescript
function formatNumber(value: number, symbol?: string): string {
  const formatted = value.toFixed(2);
  
  if (symbol === '$') return `$${formatted}`;
  if (symbol === '%') return `${formatted}%`;
  return formatted;
}
```

**Examples:**
- Clicks: 1234 → "1234.00" or "1,234"
- CPC: 1.256 → "$1.26"
- CTR: 2.3456 → "2.35%"
- Revenue: 15234.7 → "$15,234.70"

### 2. ID Column Exclusion

**Check every column name:**
```typescript
function isIDColumn(columnName: string): boolean {
  return /\bid\b/i.test(columnName); // Case-insensitive "ID"
}

// Exclude from:
// - KPI calculations
// - Chart metric selectors
// - Summary statistics
```

### 3. Average vs Sum Logic

**Implemented in chart-data-processor.tsx:**
```typescript
function shouldAverage(metricName: string): boolean {
  const term = findMarketingTerm(metricName);
  return term && !term.preferSum;
}

function aggregateMetric(values: number[], metricName: string): number {
  if (shouldAverage(metricName)) {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }
  return values.reduce((a, b) => a + b, 0);
}
```

### 4. Date Parsing

**Support multiple formats:**
```typescript
function parseDate(dateString: string): Date {
  // Try YYYY-MM-DD
  // Try MM/DD/YYYY
  // Try DD-MM-YYYY
  // Try ISO 8601
  // Fallback to Date.parse()
}
```

### 5. Sample Data Mode

**When analysisId === 'sample':**
- Use hardcoded sample dataset
- No backend calls
- Show realistic marketing data
- Enable all features (events, goals, insights, notes)

---

## 🚀 FEATURE PRIORITIES

### MVP (Completed)
✅ Landing page  
✅ CSV upload  
✅ Elite metric recognition  
✅ KPI summary cards  
✅ Multi-line charts  
✅ Date filtering (Last 7/30/90 days, custom)  
✅ Event log (single & range dates)  
✅ SMART goals tracker (Kanban)  
✅ AI insights generation  
✅ Rich text notes  
✅ ID column exclusion  
✅ Decimal formatting (2 places)  
✅ CPC/CPA averaging (not summing)  
✅ Date comparison  

### Future Enhancements (Post-MVP)
- Multi-file comparison
- Export to PDF/PowerPoint
- Team collaboration
- Scheduled reports
- Email alerts
- API access
- White-label option

---

## 📐 RESPONSIVE DESIGN

### Breakpoints
- **Mobile:** < 768px (1 column layouts)
- **Tablet:** 768px - 1024px (2 column)
- **Desktop:** > 1024px (3-4 column)

### Mobile Optimizations
- Stack KPI cards vertically
- Collapse sidebar navigation
- Touch-friendly buttons (min 44x44px)
- Simplified charts (fewer data points)
- Bottom sheet dialogs (not center modals)

---

## 🔐 SECURITY & PERFORMANCE

### Security
- Server-side validation of all inputs
- File type checking (CSV only)
- File size limits (100MB max)
- SQL injection prevention (parameterized queries)
- XSS protection (sanitize user inputs)
- CORS configuration (backend only)

### Performance
- Lazy load chart library
- Debounced search/filter inputs
- Virtualized long lists
- Skeleton loaders during fetch
- Optimistic UI updates
- Client-side caching

---

## 🧪 TESTING REQUIREMENTS

### Unit Tests
- Marketing dictionary term matching
- Number formatting functions
- Date parsing utilities
- Aggregation logic (sum vs average)
- ID column detection

### Integration Tests
- CSV upload → Analysis → Results flow
- Event CRUD operations
- Goal CRUD operations
- AI insights generation
- Notes auto-save

### E2E Tests
- Complete user journey: Landing → Upload → Dashboard
- Sample data mode
- All feature interactions
- Mobile responsive layouts

---

## 📝 CODE STYLE GUIDELINES

### TypeScript
- Strict mode enabled
- Explicit types (no `any`)
- Interface over type for objects
- Descriptive variable names

### React
- Functional components only
- Hooks for state management
- Props interfaces above components
- Destructure props

### Tailwind
- Use design system variables
- No arbitrary values (use theme)
- Mobile-first responsive classes
- Group related classes

### File Naming
- Components: PascalCase.tsx
- Utilities: kebab-case.ts
- Types: PascalCase.ts

---

## 🎓 IMPLEMENTATION INSTRUCTIONS FOR CURSOR AI

### Step 1: Project Setup
1. Initialize React + TypeScript + Vite project
2. Install dependencies (see Tech Stack)
3. Configure Tailwind CSS 4.0
4. Setup shadcn/ui components
5. Create folder structure

### Step 2: Design System
1. Create `/styles/globals.css` with color variables
2. Setup typography system
3. Configure Tailwind theme

### Step 3: Core Components
1. Build shadcn/ui base components
2. Create LandingPage component
3. Create UploadInterface component
4. Create PerformanceReport component

### Step 4: Backend Setup
1. Setup Supabase project
2. Create Edge Function with Hono
3. Implement marketing-dictionary.tsx
4. Implement chart-data-processor.tsx
5. Create API endpoints
6. Configure CORS and logging

### Step 5: Feature Implementation
1. KPI Cards with intelligent aggregation
2. Multi-line chart with Recharts
3. Event log system
4. SMART goals tracker
5. AI insights with OpenAI
6. Rich text notes editor
7. Date comparison

### Step 6: Integration
1. Connect frontend to backend
2. Implement error handling
3. Add loading states
4. Setup toast notifications
5. Test all flows

### Step 7: Polish
1. Responsive design testing
2. Accessibility audit
3. Performance optimization
4. Final bug fixes

---

## 🎯 SUCCESS CRITERIA

The product is complete when:

✅ **Landing Page**
- All sections render correctly
- CTAs navigate to upload
- Responsive on all devices
- Gen Z color theme applied

✅ **Upload Flow**
- CSV files upload successfully
- Progress indicators work
- Error handling displays properly
- Successful upload navigates to results

✅ **Performance Dashboard**
- KPI cards show correct aggregated values
- Multi-line chart displays time-series data
- Date filters work (Last 7/30/90 days, custom)
- Metric selector toggles chart lines
- All numbers display to 2 decimal places
- ID columns excluded from metrics
- CPC/CPA/Cost per Conv show averages (not sums)

✅ **Events**
- Can create single-date events
- Can create date-range events
- Events display on chart as markers
- Can edit/delete events
- Clicking event text shows details

✅ **Goals**
- Kanban board with 3 columns
- AI extracts SMART criteria
- Drag-and-drop between columns
- Add/edit/delete goals
- Goals persist per analysis

✅ **AI Insights**
- Generate button calls OpenAI
- Returns 3-5 strategic insights
- Insights display with icons
- Loading state during generation
- Error handling for API failures

✅ **Notes**
- Rich text editor with formatting
- Auto-save functionality
- Notes persist per analysis

✅ **Sample Mode**
- Works without backend
- Shows realistic data
- All features functional

✅ **Technical**
- No TypeScript errors
- No console errors
- Responsive design works
- Backend endpoints return correct data
- Environment variables configured
- CORS working
- Performance acceptable (< 3s load)

---

## 📚 KEY FILES REFERENCE

```
/
├── App.tsx                              # Main router
├── styles/globals.css                   # Design system
├── components/
│   ├── LandingPage.tsx                 # Homepage
│   ├── TestimonialsSection.tsx         # Testimonials
│   ├── UploadInterface.tsx             # CSV upload
│   ├── PerformanceReportUpdated.tsx    # Main dashboard
│   ├── KPICardsGrid.tsx                # KPI summary
│   ├── MultiLineChart.tsx              # Time-series chart
│   ├── EventListDialog.tsx             # Event management
│   ├── IntelligentGoalTracker.tsx      # SMART goals
│   ├── AIInsights.tsx                  # AI recommendations
│   ├── RichTextEditorEnhanced.tsx      # Notes editor
│   ├── CustomDateComparisonPanel.tsx   # Date comparison
│   └── ui/                             # shadcn components
├── supabase/functions/server/
│   ├── index.tsx                       # Hono server
│   ├── marketing-dictionary.tsx        # Metric definitions
│   ├── chart-data-processor.tsx        # Data aggregation
│   └── kv_store.tsx                    # KV utilities
└── utils/supabase/
    └── info.tsx                        # Supabase config
```

---

## 🚨 CRITICAL REMINDERS

1. **All numbers MUST show 2 decimal places** (.00)
2. **CPC, CPA, Cost/Conv are AVERAGES** (not sums)
3. **Percentages are AVERAGES** (CTR, Conv Rate, etc.)
4. **ID columns EXCLUDED** from all metrics/charts
5. **Date columns AUTO-DETECTED** for time-series
6. **Marketing dictionary drives ALL logic** (500+ terms)
7. **Sample mode must work WITHOUT backend**
8. **Gen Z colors STRICTLY followed** (no substitutions)
9. **Lucide React for ALL icons** (no other libraries)
10. **Tailwind CSS 4.0** (CSS variables, no config file)

---

**END OF COMPLETE PRODUCT SPECIFICATION**

---

## 💡 CURSOR AI USAGE

**To recreate this product:**

1. Copy this entire specification
2. Paste into Cursor AI
3. Say: "Build this complete product following every specification exactly"
4. Cursor will generate all files with pixel-perfect accuracy
5. Review each component as it's generated
6. Test thoroughly against success criteria

**Expected timeline:** 2-4 hours of Cursor generation + testing

**This specification is COMPLETE and PRODUCTION-READY** ✨
