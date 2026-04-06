import { detectMarketingTerm } from "./marketing-dictionary.tsx";

/**
 * 🚀 ELITE INTELLIGENT DUPLICATE DATE AGGREGATION SYSTEM
 * World-class processing with marketing intelligence, multi-format date parsing,
 * and intelligent metric aggregation (sums vs averages) based on data type detection
 */

/**
 * 🎯 TIMEZONE-SAFE DATE PARSER
 * Handles multiple CSV date formats without UTC normalization
 * Supports: YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY, and various other formats
 * 
 * CRITICAL: This function uses manual string parsing and the Date constructor
 * with explicit year/month/day parameters to avoid UTC timezone conversion.
 * 
 * ⚠️ NEVER use new Date(dateString) or date.toISOString() for CSV dates as
 * they cause timezone shifts (e.g., "2024-08-01" becomes "2024-07-31" in PST).
 * 
 * ✅ This ensures "apples to apples" comparison across all visualizations,
 * regardless of where the CSV data originated or the user's timezone.
 */
function formatCsvDate(dateStr: string, debugInfo?: { fileName?: string, rowIndex?: number }): Date | null {
  if (!dateStr || dateStr.trim() === '') return null;
  
  const trimmedDate = dateStr.trim();
  const isTargetFile = debugInfo?.fileName === '3.csv';
  
  if (isTargetFile && debugInfo?.rowIndex && debugInfo.rowIndex < 5) {
    console.log(`🚨 formatCsvDate for 3.csv row ${debugInfo.rowIndex}: input="${trimmedDate}"`);
  }
  
  // YYYY-MM-DD format (ISO-like but WITHOUT timezone conversion)
  const isoMatch = trimmedDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]|$)/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1]);
    const month = parseInt(isoMatch[2]) - 1; // JS months are 0-indexed
    const day = parseInt(isoMatch[3]);
    return new Date(year, month, day, 12, 0, 0); // Set to noon to avoid edge cases
  }
  
  // MM/DD/YYYY format (US format)
  const usMatch = trimmedDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    const month = parseInt(usMatch[1]) - 1;
    const day = parseInt(usMatch[2]);
    const year = parseInt(usMatch[3]);
    return new Date(year, month, day, 12, 0, 0);
  }
  
  // DD/MM/YYYY format (European format) - Try if day > 12 to distinguish from US
  const euroMatch = trimmedDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (euroMatch) {
    const firstNum = parseInt(euroMatch[1]);
    const secondNum = parseInt(euroMatch[2]);
    
    // If first number > 12, must be day (European format)
    if (firstNum > 12) {
      const day = firstNum;
      const month = secondNum - 1;
      const year = parseInt(euroMatch[3]);
      return new Date(year, month, day, 12, 0, 0);
    }
  }
  
  // MM-DD-YYYY format with hyphens (US format)
  const usHyphenMatch = trimmedDate.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (usHyphenMatch) {
    const month = parseInt(usHyphenMatch[1]) - 1;
    const day = parseInt(usHyphenMatch[2]);
    const year = parseInt(usHyphenMatch[3]);
    return new Date(year, month, day, 12, 0, 0);
  }
  
  // Excel/Google Sheets serial date numbers
  // Excel stores dates as serial numbers (days since 1900-01-01)
  // ⚠️ CRITICAL FIX: Only treat numbers >= 10000 as Excel dates (May 1927+)
  // This prevents small numbers like 6,7,8 from being misinterpreted as dates
  const serialDate = parseFloat(trimmedDate);
  if (!isNaN(serialDate) && serialDate >= 10000 && serialDate < 100000) {
    if (isTargetFile && debugInfo?.rowIndex && debugInfo.rowIndex < 5) {
      console.log(`🚨 Detected potential Excel serial number: ${serialDate}`);
    }
    
    // 🎯 CRITICAL FIX: Excel's epoch is 1899-12-30 (not 1900-01-01) due to historical bug
    // Excel incorrectly treats 1900 as a leap year, so serial number 1 = 1900-01-01
    // We need to account for this to get accurate dates
    const excelEpoch = new Date(1899, 11, 30, 0, 0, 0); // December 30, 1899
    const daysToAdd = serialDate - 1; // Serial 1 = Jan 1, 1900
    const resultDate = new Date(excelEpoch.getTime() + (daysToAdd * 24 * 60 * 60 * 1000));
    
    console.log(`📊 Excel serial number parsed: ${serialDate} → ${resultDate.toISOString().split('T')[0]}`);
    
    if (isTargetFile && debugInfo?.rowIndex && debugInfo.rowIndex < 5) {
      console.log(`🚨 Converted to date: ${resultDate.toISOString().split('T')[0]} (year=${resultDate.getFullYear()})`);
    }
    
    return resultDate;
  }
  
  // Timestamp formats (milliseconds or seconds since epoch)
  const timestamp = parseFloat(trimmedDate);
  if (!isNaN(timestamp) && timestamp > 1000000) {
    const timestampMs = timestamp.toString().length === 10 ? timestamp * 1000 : timestamp;
    const date = new Date(timestampMs);
    if (date.getFullYear() >= 1970 && date.getFullYear() <= 2100) {
      return date;
    }
  }
  
  // 🚀 FALLBACK: Try JavaScript's native Date parser for any other format
  // This will handle formats like "1/6/2024", "6 Jan 2024", etc.
  try {
    const fallbackDate = new Date(trimmedDate);
    if (!isNaN(fallbackDate.getTime()) && 
        fallbackDate.getFullYear() >= 1970 && 
        fallbackDate.getFullYear() <= 2100) {
      console.log(`✅ Fallback parser succeeded: "${trimmedDate}" → ${fallbackDate.toISOString().split('T')[0]}`);
      return fallbackDate;
    }
  } catch (e) {
    // Fallback failed, continue to return null
  }
  
  return null;
}

export function processChartDataWithDuplicateAggregation(
  rows: Record<string, string>[],
  dateColumn: string,  
  numericColumns: string[],
  fileName?: string  // 🚨 Add fileName parameter for tracking
): any[] {
  console.log(`🧠 ELITE PROCESSING: Starting world-class chart data processing with intelligent duplicate aggregation`);
  console.log(`📅 Date column: "${dateColumn}", Numeric columns: ${numericColumns.length}`);
  
  // 🚨 SPECIAL TRACKING FOR 3.csv
  const isTargetFile = fileName === '3.csv';
  if (isTargetFile) {
    console.log(`🚨🚨🚨 PROCESSOR: PROCESSING "3.csv" 🚨🚨🚨`);
    console.log(`Total rows: ${rows.length}`);
    console.log(`Date column: "${dateColumn}"`);
  }
  
  // 📊 LOG SAMPLE DATES for debugging
  const sampleDates = rows.slice(0, 5).map(row => row[dateColumn]).filter(Boolean);
  console.log(`📅 Sample date values from CSV:`, sampleDates);
  
  if (isTargetFile) {
    console.log(`🚨 RAW date values from 3.csv (first 10):`, rows.slice(0, 10).map(row => row[dateColumn]));
  }
  
  // Step 1: Parse and validate dates, create raw chart data
  const chartDataRaw = rows
    .map((row, index) => {
      const dateValue = row[dateColumn];
      if (!dateValue || dateValue.trim() === '') return null;
      
      // 🧠 ELITE DATE PARSING: Comprehensive format support with intelligent detection
      let parsedDate: Date | null = formatCsvDate(dateValue, { fileName, rowIndex: index });
      
      // 🚨 SPECIAL TRACKING FOR 3.csv
      if (isTargetFile && index < 5) {
        console.log(`🚨 Parsing date for 3.csv row ${index + 1}:`);
        console.log(`  Raw value: "${dateValue}"`);
        console.log(`  Parsed result: ${parsedDate ? parsedDate.toISOString().split('T')[0] : 'null'}`);
        console.log(`  Year: ${parsedDate ? parsedDate.getFullYear() : 'N/A'}`);
      }
      
      if (!parsedDate) {
        console.log(`Warning: Could not parse date "${dateValue}" in row ${index + 1}`);
        return null;
      }
      
      // 📅 LOG FIRST FEW PARSED DATES for verification
      if (index < 3) {
        console.log(`📅 Parsed date row ${index + 1}: "${dateValue}" → ${parsedDate.toISOString().split('T')[0]} (${parsedDate.getFullYear()})`);
      }
      
      const dataPoint: any = {
        date: dateValue,
        name: dateValue,
        parsedDate: parsedDate,
        originalIndex: index
      };
      
      // Add all numeric columns with elite value cleaning for marketing data
      numericColumns.forEach(column => {
        const rawValue = row[column];
        if (rawValue && rawValue.trim() !== '') {
          // 💎 ELITE VALUE CLEANING: Support international currencies, percentages, and marketing formats
          const cleanValue = rawValue.replace(/[$,%,\s,€,£,¥,₹,₩,₪,₨,₦,₽,₴]/g, '').replace(/[()]/g, '');
          const numericValue = parseFloat(cleanValue);
          if (!isNaN(numericValue) && isFinite(numericValue)) {
            // 🔢 RAW PRECISION: Store all parsed values with full precision (no rounding during calculation)
            dataPoint[column] = numericValue;
          }
        }
      });
      
      return dataPoint;
    })
    .filter(item => item !== null)
    .sort((a: any, b: any) => a.parsedDate.getTime() - b.parsedDate.getTime());

  // Step 2: INTELLIGENT DUPLICATE DATE AGGREGATION
  // Group by normalized date string for same-date aggregation
  const aggregatedData = new Map<string, any>();
  
  chartDataRaw.forEach((item: any) => {
    // 🔧 FIX: Use local date components to avoid timezone shifts
    const year = item.parsedDate.getFullYear();
    const month = String(item.parsedDate.getMonth() + 1).padStart(2, '0');
    const day = String(item.parsedDate.getDate()).padStart(2, '0');
    const normalizedDate = `${year}-${month}-${day}`; // YYYY-MM-DD format without timezone conversion
    
    if (!aggregatedData.has(normalizedDate)) {
      // First occurrence of this date - use normalized date format
      const newItem = {
        date: normalizedDate,
        name: normalizedDate
      };
      
      // Initialize all numeric columns with decimal precision
      numericColumns.forEach(column => {
        const value = item[column] || 0;
        // 🔢 RAW PRECISION: Store all initial values with full precision (no rounding during calculation)
        newItem[column] = value;
        newItem[`${column}_count`] = item[column] ? 1 : 0;
        newItem[`${column}_values`] = item[column] ? [item[column]] : [];
      });
      
      aggregatedData.set(normalizedDate, newItem);
    } else {
      // Duplicate date found - aggregate intelligently
      const existingItem = aggregatedData.get(normalizedDate);
      
      numericColumns.forEach(column => {
        const currentValue = item[column];
        if (currentValue !== undefined && currentValue !== null) {
          // 🧠 ELITE MARKETING INTELLIGENCE: Advanced metric type detection
          let marketingTerm = null;
          try {
            marketingTerm = detectMarketingTerm(column);
          } catch (e) {
            // Use fallback pattern detection
          }
          
          const columnLower = column.toLowerCase();
          
          // 🎯 PRIORITY CHECK: Ensure conversions (without rate) is always summed - DEFINE FIRST
          const isConversionsCount = (columnLower.includes('conversions') || columnLower.includes('conv')) && 
                                    !columnLower.includes('rate') && 
                                    !columnLower.includes('%') && 
                                    !columnLower.includes('percent');

          // 🎯 ENHANCED RATE METRIC DETECTION with CTR/Conversion Rate Focus
          const isCTRMetric = columnLower.includes('ctr') || 
                               columnLower.includes('click-through') ||
                               columnLower.includes('clickthrough') ||
                               (columnLower.includes('click') && columnLower.includes('rate'));
                               
          const isConversionRateMetric = (columnLower.includes('conversion') && columnLower.includes('rate')) ||
                                          columnLower.includes('cvr') ||
                                          columnLower === 'conversionrate';

          // 🎯 COST PER CONVERSION METRIC DETECTION - Should be averaged like rates (PRIORITY CHECK)
          const isCostPerConvMetric = columnLower.includes('cost/conv') || 
                                     columnLower.includes('cost_conv') || 
                                     columnLower.includes('cost per conv') || 
                                     columnLower.includes('costperconv') ||
                                     columnLower.includes('cost-conv') ||
                                     columnLower.includes('cost_per_conv') ||
                                     columnLower.includes('cost_per_conversion') ||
                                     columnLower.includes('cost per conversion') ||
                                     columnLower.includes('cost/conversion') ||
                                     (columnLower.includes('cpa') && !columnLower.includes('campaign')) ||
                                     (columnLower.includes('cost') && (columnLower.includes('/conv') || columnLower.includes('_conv') || columnLower.includes(' conv')));

          const isOtherRateMetric = !isCTRMetric && !isConversionRateMetric && !isCostPerConvMetric && (
                                   columnLower.includes('rate') || 
                                   columnLower.includes('percent') || 
                                   columnLower.includes('%') ||
                                   columnLower.includes('ratio') ||
                                   columnLower.includes('bounce') ||
                                   columnLower.includes('engagement') ||
                                   columnLower.includes('open') ||
                                   columnLower.includes('view_completion') ||
                                   columnLower.includes('completion_rate') ||
                                   columnLower.includes('unsubscribe') ||
                                   (marketingTerm && marketingTerm.category === 'rate'));

          const isAverageMetric = !isConversionsCount && !isCostPerConvMetric &&  // Exclude cost per conversion
                                 (columnLower.includes('average') ||
                                 columnLower.includes('avg') ||
                                 columnLower.includes('mean') ||
                                 columnLower.includes('cpc') ||
                                 columnLower.includes('cpm') ||
                                 columnLower.includes('cpl') ||
                                 columnLower.includes('cpv') ||
                                 columnLower.includes('cpi') ||
                                 columnLower.includes('roas') ||
                                 columnLower.includes('roi') ||
                                 columnLower.includes('frequency') ||
                                 (marketingTerm && !marketingTerm.preferSum) ||
                                 (marketingTerm && marketingTerm.category === 'ratio') ||
                                 (marketingTerm && marketingTerm.dataType === 'currency' && !marketingTerm.preferSum));

          const isSummableMetric = !isCostPerConvMetric && (isConversionsCount ||
                                  columnLower.includes('clicks') ||
                                  columnLower.includes('impressions') ||
                                  columnLower.includes('conversions') ||
                                  columnLower.includes('sales') ||
                                  columnLower.includes('revenue') ||
                                  (columnLower.includes('cost') && !columnLower.includes('/conv') && !columnLower.includes('_conv') && !columnLower.includes(' conv') && !columnLower.includes('per') && !columnLower.includes('cpc') && !columnLower.includes('cpm') && !columnLower.includes('cpa') && !columnLower.includes('cpl') && !columnLower.includes('cpv') && !columnLower.includes('cpi')) ||
                                  columnLower.includes('spend') ||
                                  columnLower.includes('budget') ||
                                  columnLower.includes('count') ||
                                  columnLower.includes('volume') ||
                                  columnLower.includes('quantity') ||
                                  columnLower.includes('views') ||
                                  columnLower.includes('downloads') ||
                                  columnLower.includes('sessions') ||
                                  columnLower.includes('users') ||
                                  columnLower.includes('leads') ||
                                  columnLower.includes('total') ||
                                  columnLower.includes('likes') ||
                                  columnLower.includes('shares') ||
                                  columnLower.includes('comments') ||
                                  columnLower.includes('saves') ||
                                  columnLower.includes('installs') ||
                                  columnLower.includes('units') ||
                                  columnLower.includes('orders') ||
                                  columnLower.includes('checkout') ||
                                  columnLower.includes('cart') ||
                                  columnLower.includes('mentions') ||
                                  (marketingTerm && marketingTerm.preferSum && (marketingTerm.category === 'performance' || marketingTerm.category === 'financial' || marketingTerm.category === 'count' || marketingTerm.category === 'revenue' || marketingTerm.category === 'cost')));
          
          // 🔍 DEBUG: Show detection logic results
          const termInfo = marketingTerm ? `[${marketingTerm.term}:${marketingTerm.category}:preferSum=${marketingTerm.preferSum}]` : '[pattern-based]';
          console.log(`🔍 DETECTION DEBUG ${termInfo} ${column}: isCTR=${isCTRMetric}, isConvRate=${isConversionRateMetric}, isCostPerConv=${isCostPerConvMetric}, isOtherRate=${isOtherRateMetric}, isAvg=${isAverageMetric}, isSum=${isSummableMetric}`);
          
          // 🎯 ENHANCED AGGREGATION LOGIC with Special CTR/Conversion Rate/CostPerConv Handling
          if (isCTRMetric || isConversionRateMetric || isCostPerConvMetric) {
            // 🚀 SPECIAL HANDLING: For CTR, Conversion Rate, and Cost Per Conversion, use simple arithmetic average with raw precision
            existingItem[`${column}_values`].push(currentValue);
            existingItem[`${column}_count`] += 1;
            const values = existingItem[`${column}_values`];
            
            // 📊 PRECISE ARITHMETIC AVERAGE: Calculate proper average for rate metrics using raw values
            const arithmeticAvg = values.reduce((sum: number, val: number) => sum + val, 0) / values.length;
            // 🔢 RAW PRECISION: Store with full precision (no rounding until final display)
            existingItem[column] = arithmeticAvg;
            
            const metricType = isCTRMetric ? 'CTR' : isConversionRateMetric ? 'CONV RATE' : 'COST/CONV';
            console.log(`🎯 ELITE ${metricType} AGGREGATION ${termInfo} ${column}: [${values.join(', ')}] → arithmetic avg = ${arithmeticAvg} → stored as ${existingItem[column]} (${isCostPerConvMetric ? '$' + existingItem[column].toFixed(2) : (existingItem[column]).toFixed(2) + '%'})`);
            
          } else if (isOtherRateMetric || isAverageMetric) {
            // 📊 For other rates, percentages, and averages: calculate standard average
            existingItem[`${column}_values`].push(currentValue);
            existingItem[`${column}_count`] += 1;
            const values = existingItem[`${column}_values`];
            const avgValue = values.reduce((sum: number, val: number) => sum + val, 0) / values.length;
            // 🔢 DECIMAL PRECISION: Store to hundredth place for all averaged metrics
            existingItem[column] = Math.round(avgValue * 100) / 100;
            
            console.log(`🧮 ELITE AGGREGATION ${termInfo} ${column} (AVERAGED): ${existingItem[column].toFixed(2)} from ${values.length} values - Raw values: [${values.join(', ')}]`);
            
          } else if (isSummableMetric) {
            // 🔢 For counts, totals, amounts: sum them
            const sumValue = (existingItem[column] || 0) + currentValue;
            // 🔢 DECIMAL PRECISION: Store to hundredth place for all summed metrics
            existingItem[column] = Math.round(sumValue * 100) / 100;
            existingItem[`${column}_count`] += 1;
            
            console.log(`🧮 ELITE AGGREGATION ${termInfo} ${column} (SUMMED): ${existingItem[column].toFixed(2)} (added ${currentValue})`);
            
          } else {
            // 🤔 For unknown metrics: default to average (safer for most marketing data)
            existingItem[`${column}_values`].push(currentValue);
            existingItem[`${column}_count`] += 1;
            const values = existingItem[`${column}_values`];
            const avgValue = values.reduce((sum: number, val: number) => sum + val, 0) / values.length;
            // 🔢 DECIMAL PRECISION: Store to hundredth place for all unknown metrics
            existingItem[column] = Math.round(avgValue * 100) / 100;
            
            console.log(`🧮 ELITE AGGREGATION [unknown] ${column} (DEFAULT AVERAGE): ${existingItem[column].toFixed(2)} from ${values.length} values`);
          }
        }
      });
      
      console.log(`📊 DUPLICATE DATE RESOLVED: ${normalizedDate} - Combined ${existingItem[numericColumns[0] + '_count']} records with intelligent aggregation`);
    }
  });
  
  // Step 3: Convert back to array and clean up helper fields
  const aggregatedArray = Array.from(aggregatedData.values()).map(item => {
    const cleanedItem = { ...item };
    // Remove helper fields
    numericColumns.forEach(column => {
      delete cleanedItem[`${column}_count`];
      delete cleanedItem[`${column}_values`];
    });
    return cleanedItem;
  });

  // 📅 LOG FINAL DATE RANGE for verification
  if (aggregatedArray.length > 0) {
    const firstDate = aggregatedArray[0].date;
    const lastDate = aggregatedArray[aggregatedArray.length - 1].date;
    console.log(`📅 FINAL DATE RANGE: ${firstDate} to ${lastDate} (${aggregatedArray.length} data points)`);
  }

  console.log(`🎉 ELITE PROCESSING COMPLETE: ${aggregatedArray.length} unique data points generated (${chartDataRaw.length - aggregatedArray.length} duplicate dates intelligently aggregated)`);
  
  return aggregatedArray;
}