# KPI Summary Cards - Calculation Methods for Uploaded Metrics

## Overview

The KPI Summary Cards display metrics calculated from your uploaded CSV data. The system uses **intelligent metric detection** to automatically determine whether each metric should be **summed** or **averaged** based on the metric type.

## 🎯 **IMPORTANT: Date Range & Filter Awareness**

**KPI cards automatically recalculate based on your current view:**
- ✅ **Selected Date Range**: Only data within the selected dates is included
- ✅ **Data Grouping**: Respects daily/weekly/monthly grouping setting
- ✅ **Filtered Data**: If you filter the chart, KPI cards update accordingly
- ✅ **Smart Date Picker**: Calendar automatically opens to your data's start date (no scrolling needed!)

**Example:**
```
Full Dataset (All Dates):
  Total Clicks: 10,000

Date Range (Aug 1-7):
  Total Clicks: 1,500  ← KPI card shows this

Date Range (Aug 1-2):
  Total Clicks: 350    ← KPI card updates to this
```

---

## 📊 Two-Phase Calculation Process

### **Phase 1: Backend Analysis** (When CSV is uploaded)

The backend analyzes each numeric column and calculates:

```javascript
{
  sum: 1234.56,        // Sum of all values
  avg: 45.67,          // Average of all values
  min: 12.34,          // Minimum value
  max: 89.01,          // Maximum value
  count: 27,           // Number of data points
  preferSum: true,     // Whether to display sum (true) or avg (false)
  dataType: 'currency', // Data type: currency, percentage, integer, decimal
  decimalPlaces: 2,    // Decimal precision
  symbol: '$',         // Display symbol
  isPercentage: false  // Whether it's a percentage
}
```

### **Phase 2: KPI Card Display** (What you see)

The KPI Cards use the `preferSum` flag to decide which value to display:

```javascript
const displayValue = preferSum ? metric.sum : metric.avg;
```

---

## 🎯 Metric Classification Rules

### **SUMMED METRICS** (preferSum = true)

These metrics are **totaled** across all data points:

#### **Volume Metrics**
- ✅ Clicks
- ✅ Impressions
- ✅ Conversions (count, not rate)
- ✅ Sales
- ✅ Sessions
- ✅ Users
- ✅ Leads
- ✅ Views
- ✅ Downloads
- ✅ Quantity
- ✅ Volume

#### **Financial Metrics (Summable)**
- ✅ Revenue
- ✅ Spend
- ✅ Cost (total cost, not cost per metric)
- ✅ Budget
- ✅ Value
- ✅ Price

**Example:**
```
Date       Clicks
2024-08-01   100
2024-08-02   150
2024-08-03   200
-------------------------
KPI Card: "450 clicks" (sum)
```

---

### **AVERAGED METRICS** (preferSum = false)

These metrics are **averaged** across all data points:

#### **Rate & Percentage Metrics**
- 📊 CTR (Click-Through Rate)
- 📊 Conversion Rate
- 📊 Bounce Rate
- 📊 Engagement Rate
- 📊 Open Rate
- 📊 Any metric with "rate", "percent", "%", or "ratio" in name

#### **Cost Per Metrics**
- 📊 CPC (Cost Per Click)
- 📊 CPM (Cost Per Thousand Impressions)
- 📊 CPA (Cost Per Acquisition)
- 📊 Cost/Conv (Cost Per Conversion)
- 📊 CPL (Cost Per Lead)
- 📊 CPV (Cost Per View)

#### **Performance Ratios**
- 📊 ROAS (Return on Ad Spend)
- 📊 ROI (Return on Investment)
- 📊 Frequency

**Example:**
```
Date       CPC
2024-08-01  $2.10
2024-08-02  $2.09
2024-08-03  $2.05
-------------------------
KPI Card: "$2.08" (average)
```

---

## 🧠 Intelligent Detection System

### **Priority Order for Detection**

1. **Marketing Intelligence Dictionary** (highest priority)
   - Uses built-in knowledge of marketing terms
   - Example: "CTR" → automatically recognized as rate metric → averaged

2. **Pattern Matching**
   - Analyzes column name for keywords
   - Example: "Cost Per Conversion" → contains "cost" + "per" → averaged

3. **Data Analysis**
   - Examines actual values
   - Example: Values all between 0-1 → likely percentage → averaged

### **Special Cases**

#### **Conversions vs Conversion Rate**
```javascript
"Conversions"       → SUMMED    (count metric)
"Conversion Rate"   → AVERAGED  (rate metric)
"Conv"              → SUMMED    (count metric)
"Conv Rate"         → AVERAGED  (rate metric)
```

#### **Cost Metrics**
```javascript
"Cost"              → SUMMED    (total spend)
"Cost Per Click"    → AVERAGED  (efficiency metric)
"CPC"               → AVERAGED  (efficiency metric)
"Cost/Conv"         → AVERAGED  (efficiency metric)
```

#### **Percentage Detection**
```javascript
Values: 0.02, 0.15, 0.08  → Detected as decimals → Displayed as 2%, 15%, 8%
Values: 2, 15, 8          → Detected as whole numbers → Displayed as 2%, 15%, 8%
```

---

## 📈 Chart Data Aggregation (When Duplicate Dates Exist)

If your CSV has multiple rows for the same date, the system intelligently aggregates:

### **For Summed Metrics**
```
Date       Clicks
2024-08-01   50  (Campaign A)
2024-08-01   30  (Campaign B)
2024-08-01   20  (Campaign C)
-------------------------
Chart shows: 100 clicks for 2024-08-01
```

### **For Averaged Metrics**
```
Date       CPC
2024-08-01  $2.10  (Campaign A)
2024-08-01  $2.00  (Campaign B)
2024-08-01  $2.20  (Campaign C)
-------------------------
Chart shows: $2.10 for 2024-08-01 (average)
```

---

## 🎨 Display Formatting

### **Currency Formatting**
```javascript
Detected keywords: revenue, cost, spend, budget, price, value, cpc, cpm, cpa
Format: $1,234.56
```

### **Percentage Formatting**
```javascript
Detected keywords: rate, percent, %, ratio, ctr, cvr
Format: 12.34%
```

### **Integer Formatting**
```javascript
Large numbers use abbreviations:
1,234 → "1.2K"
1,234,567 → "1.2M"
```

### **Decimal Formatting**
```javascript
ROAS values:
4.52 → "4.52:1"
```

---

## 🔍 How to Verify Calculations

### **Check the Console Logs**

When viewing KPI cards, open browser console to see:

```
🎯 KPI VALUE CALCULATION: "Clicks" → displayType=total, sum=450, avg=150, final=450
🎯 KPI VALUE CALCULATION: "CPC" → displayType=avg, sum=6.24, avg=2.08, final=2.08
```

### **Match with Performance Chart**

The KPI card values should **exactly match** the corresponding values in the Performance Metrics line chart for the same date range and grouping period.

---

## ⚙️ Configuration

### **Backend Detection** (`/supabase/functions/server/index.tsx`)

Lines 1157-1170 define summable metrics:
```javascript
shouldSum = isSummableCurrency ||
           columnLower.includes('clicks') ||
           columnLower.includes('impressions') ||
           columnLower.includes('conversions') ||
           // ... etc
```

### **Chart Aggregation** (`/supabase/functions/server/chart-data-processor.tsx`)

Lines 183-250 define intelligent aggregation rules for duplicate dates.

### **Display Logic** (`/components/KPICards.tsx`)

Lines 153-190 define display type detection:
```javascript
const getDisplayType = (metricName: string, metric: any) => {
  // Priority 1: Use backend metadata
  if (metric && metric.preferSum !== undefined) {
    return metric.preferSum ? 'total' : 'avg';
  }
  // Priority 2: Pattern matching fallback
  // ...
}
```

---

## 💡 Key Takeaways

1. ✅ **System is fully automated** - no manual configuration needed
2. ✅ **Backend decides sum vs average** - based on metric type
3. ✅ **KPI cards match the chart** - use same data source
4. ✅ **Timezone-safe** - dates never shift due to UTC conversion
5. ✅ **Duplicate dates handled** - intelligently aggregated based on metric type
6. ✅ **Consistent across views** - Cards, Bars, Table all use same logic

---

## 🐛 Troubleshooting

### **If a metric shows the wrong calculation type:**

1. Check the column name - ensure it includes appropriate keywords
2. Check console logs for detection results
3. Metric names with "rate", "per", "average" → averaged
4. Metric names with counts, volumes, totals → summed

### **If values don't match the chart:**

1. Verify you're comparing the same date range
2. Check that data grouping is the same (daily/weekly/monthly)
3. Look for console errors in browser dev tools

---

## 📞 Need Custom Rules?

The calculation logic can be customized by modifying:
- Backend: `/supabase/functions/server/index.tsx` (lines 1157-1193)
- Chart: `/supabase/functions/server/chart-data-processor.tsx` (lines 183-270)
- Display: `/components/KPICards.tsx` (lines 153-190)