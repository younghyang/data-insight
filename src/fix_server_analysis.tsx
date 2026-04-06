function performDataAnalysis(headers: string[], rows: Record<string, string>[]) {
  try {
    console.log("🔍 Starting performDataAnalysis with:", { headerCount: headers.length, rowCount: rows.length });
    
    // Filter out date columns from metrics
    const isDateColumn = (columnName: string): boolean => {
      const name = columnName.toLowerCase();
      return name.includes('date') || name.includes('time') || name.includes('day') || 
             name.includes('month') || name.includes('year') || name.includes('timestamp') ||
             name.includes('created') || name.includes('updated');
    };

    // Filter out ID columns from metrics - these are labels, not data points
    const isIdColumn = (columnName: string): boolean => {
      const name = columnName.toLowerCase();
      return name.includes('id') || name.includes('_id') || name.includes('identifier') ||
             name === 'adgroupid' || name === 'campaignid' || name === 'keywordid' ||
             name.includes('adgroup_id') || name.includes('campaign_id') || name.includes('keyword_id') ||
             name.includes('ad_group_id') || name.includes('ad_id') || name.includes('account_id') ||
             name.endsWith('id') || name.startsWith('id_');
    };

    // ELITE MARKETING INTELLIGENCE - Enhanced numeric column detection
    const numericColumns = headers.filter(header => {
      try {
        // Exclude date columns from being treated as metrics
        if (isDateColumn(header)) return false;
        
        // 🎯 EXCLUDE ID COLUMNS - These are labels, not metrics for analysis
        if (isIdColumn(header)) {
          console.log(`🚫 Skipping ID column: ${header} (labels are not metrics)`);
          return false;
        }
        
        // Use marketing intelligence to detect known terms first
        let marketingTerm = null;
        try {
          marketingTerm = detectMarketingTerm(header);
        } catch (marketingError) {
          console.log(`⚠️ Marketing term detection failed for "${header}":`, marketingError);
          // Continue without marketing intelligence
        }
      
        // Check if column contains valid numeric data
        const validNumbers = rows.filter(row => {
          const value = row[header];
          if (!value || value.trim() === '') return false;
          
          // Enhanced cleaning for marketing data formats
          const cleanValue = value.replace(/[$,%,\s,€,£,¥,₹]/g, '').replace(/[()]/g, '');
          const parsed = parseFloat(cleanValue);
          return !isNaN(parsed) && isFinite(parsed);
        });
        
        // Column is numeric if at least 70% of non-empty values are numbers
        const nonEmptyValues = rows.filter(row => row[header] && row[header].trim() !== '');
        const numericThreshold = Math.max(1, Math.floor(nonEmptyValues.length * 0.7));
        
        const isNumeric = validNumbers.length >= numericThreshold;
        
        if (isNumeric) {
          const termInfo = marketingTerm ? `[${marketingTerm.category}:${marketingTerm.dataType}]` : '[unknown]';
          console.log(`✅ Numeric column detected: ${header} ${termInfo} (${validNumbers.length}/${nonEmptyValues.length} valid numbers)`);
        }
        
        return isNumeric;
        
      } catch (error) {
        console.log(`❌ Error processing column "${header}":`, error);
        return false; // Skip this column if there's an error
      }
    });

    const analysis = {
      summary: {
        totalRows: rows.length,
        totalColumns: headers.length,
        numericColumns: numericColumns.length,
        completeness: calculateCompleteness(rows, headers)
      },
      metrics: {} as Record<string, any>,
      trends: [],
      insights: [],
      chartData: []
    };

    // ELITE MARKETING INTELLIGENCE - Calculate metrics with superior formatting detection
    numericColumns.forEach(column => {
      try {
        // Detect marketing term for intelligent processing
        let marketingTerm = null;
        try {
          marketingTerm = detectMarketingTerm(column);
        } catch (marketingError) {
          console.log(`⚠️ Marketing term detection failed for "${column}":`, marketingError);
          // Continue without marketing intelligence
        }
      
        // Extract and clean numeric values with comprehensive formatting support
        const cleanedValues = rows.map(row => {
          const rawValue = row[column];
          if (!rawValue || rawValue.trim() === '') return null;
          
          // Enhanced cleaning for international currencies and marketing formats
          const cleanValue = rawValue.replace(/[$,%,\s,€,£,¥,₹,₩]/g, '').replace(/[()]/g, '');
          const parsed = parseFloat(cleanValue);
          
          return !isNaN(parsed) && isFinite(parsed) ? parsed : null;
        }).filter(v => v !== null) as number[];
        
        if (cleanedValues.length > 0) {
          const sum = cleanedValues.reduce((a, b) => a + b, 0);
          const avg = sum / cleanedValues.length;
          const min = Math.min(...cleanedValues);
          const max = Math.max(...cleanedValues);
          
          let isPercentage = false;
          let shouldSum = false;
          let dataType = 'number';
          let decimalPlaces = 2;
          let symbol = '';
          
          if (marketingTerm) {
            // Use marketing intelligence for superior classification
            try {
              const spec = MarketingIntelligence.getFormattingSpec(marketingTerm);
              isPercentage = spec.isPercentage;
              shouldSum = spec.preferSum;
              dataType = marketingTerm.dataType;
              decimalPlaces = marketingTerm.decimalPlaces || 2;
              symbol = marketingTerm.symbol || '';
              
              console.log(`🎯 Marketing term detected: ${column} → ${marketingTerm.term} (${marketingTerm.category}:${marketingTerm.dataType}), preferSum=${shouldSum}, isPercentage=${isPercentage}`);
            } catch (specError) {
              console.log(`⚠️ Marketing spec generation failed for "${column}":`, specError);
              marketingTerm = null; // Fall back to pattern detection
            }
          }
          
          if (!marketingTerm) {
            // Fallback to enhanced pattern detection
            const columnLower = column.toLowerCase();
            
            // Percentage detection (comprehensive)
            isPercentage = columnLower.includes('rate') || 
                          columnLower.includes('percent') || 
                          columnLower.includes('%') ||
                          columnLower.includes('ratio') ||
                          columnLower.includes('ctr') ||
                          columnLower.includes('cvr') ||
                          (columnLower.includes('conversion') && (columnLower.includes('rate') || columnLower.includes('%') || columnLower.includes('percent'))) ||
                          columnLower.includes('bounce') ||
                          columnLower.includes('engagement') ||
                          columnLower.includes('open') ||
                          (avg <= 1 && max <= 1 && min >= 0);
            
            // Currency detection
            const isCurrency = columnLower.includes('revenue') ||
                              columnLower.includes('cost') ||
                              columnLower.includes('spend') ||
                              columnLower.includes('budget') ||
                              columnLower.includes('price') ||
                              columnLower.includes('value') ||
                              columnLower.includes('cpc') ||
                              columnLower.includes('cpm') ||
                              columnLower.includes('cpa');
            
            // Summable currency (exclude cost ratios like cost/conv)
            const isSummableCurrency = (columnLower.includes('revenue') ||
                                       columnLower.includes('spend') ||
                                       columnLower.includes('budget') ||
                                       columnLower.includes('price') ||
                                       columnLower.includes('value')) &&
                                       !(columnLower.includes('cost') && (columnLower.includes('/conv') || columnLower.includes('_conv') || columnLower.includes(' conv')));
            
            // CRITICAL: Conversions must be summed, but cost/conv must be averaged
            shouldSum = isSummableCurrency ||
                       columnLower.includes('clicks') ||
                       columnLower.includes('impressions') ||
                       columnLower.includes('conversions') ||
                       (columnLower.includes('conv') && !columnLower.includes('cost') && !columnLower.includes('rate')) ||
                       columnLower.includes('sales') ||
                       columnLower.includes('count') ||
                       columnLower.includes('volume') ||
                       columnLower.includes('quantity') ||
                       columnLower.includes('views') ||
                       columnLower.includes('downloads') ||
                       columnLower.includes('sessions') ||
                       columnLower.includes('users') ||
                       columnLower.includes('leads');
            
            if (isCurrency) {
              dataType = 'currency';
              symbol = '$';
              decimalPlaces = 2;
            } else if (isPercentage) {
              dataType = 'percentage';
              symbol = '%';
              decimalPlaces = 2;
            } else if (cleanedValues.every(v => v % 1 === 0)) {
              dataType = 'integer';
              decimalPlaces = 0;
            }
          }

          analysis.metrics[column] = {
            sum: sum,
            avg: avg,
            min: min,
            max: max,
            count: cleanedValues.length,
            totalRows: rows.length,
            preferSum: shouldSum && !isPercentage,
            isPercentage: isPercentage,
            // Enhanced metadata for superior formatting
            dataType: dataType,
            symbol: symbol,
            decimalPlaces: decimalPlaces,
            marketingTerm: marketingTerm?.term || null,
            category: marketingTerm?.category || 'unknown',
            // Data quality indicators
            completeness: (cleanedValues.length / rows.length) * 100,
            hasDecimals: cleanedValues.some(v => v % 1 !== 0)
          };
          
          console.log(`📊 Metric calculated for ${column}:
            - Marketing Term: ${marketingTerm?.term || 'Unknown'} (${marketingTerm?.category || 'pattern-based'})
            - Data Type: ${dataType} ${symbol} (${decimalPlaces} decimals)
            - Values: ${cleanedValues.length}/${rows.length} (${((cleanedValues.length/rows.length)*100).toFixed(1)}% complete)
            - Range: ${min.toFixed(2)} - ${max.toFixed(2)}
            - Average: ${avg.toFixed(2)}
            - Sum: ${sum.toFixed(2)}
            - Display: ${shouldSum ? 'Summable' : 'Averaged'}${isPercentage ? ' (Percentage)' : ''}
          `);
        }
      } catch (columnError) {
        console.log(`❌ Error calculating metrics for column "${column}":`, columnError);
        // Skip this column if there's an error
      }
    });

    // Enhanced chart data generation
    const dateColumns = headers.filter(h => {
      const headerLower = h.toLowerCase();
      return headerLower.includes('date') || 
             headerLower.includes('time') ||
             headerLower.includes('day') ||
             headerLower.includes('month') ||
             headerLower.includes('year') ||
             headerLower.includes('timestamp') ||
             headerLower.includes('created') ||
             headerLower.includes('updated');
    });

    console.log(`Date columns found: ${dateColumns.length} [${dateColumns.join(', ')}]`);

    if (dateColumns.length > 0 && numericColumns.length > 0) {
      const dateColumn = dateColumns[0];
      console.log(`🚀 ELITE PROCESSING: Using intelligent duplicate aggregation for date column: ${dateColumn}`);
      
      // 🧠 Use the intelligent chart data processor with duplicate date aggregation
      try {
        analysis.chartData = processChartDataWithDuplicateAggregation(rows, dateColumn, numericColumns);
        
        console.log(`✅ ELITE PROCESSING SUCCESS: Generated ${analysis.chartData.length} aggregated data points with no duplicate dates`);
        
        // Apply intelligent sampling only if we have excessive data points
        if (analysis.chartData.length > 100) {
          const step = Math.ceil(analysis.chartData.length / 100);
          analysis.chartData = analysis.chartData.filter((_, index) => index % step === 0);
          console.log(`Large dataset detected: Sampling every ${step} points for optimal performance`);
        }
      } catch (processingError) {
        console.log(`⚠️ Elite processing failed, falling back to basic chart generation:`, processingError);
        
        // Fallback to basic processing without aggregation  
        const chartDataRaw = rows
        .map((row, index) => {
          const dateValue = row[dateColumn];
          if (!dateValue || dateValue.trim() === '') return null;
          
          const dataPoint: any = {
            date: dateValue,
            name: dateValue
          };
          
          // Add all numeric columns
          numericColumns.forEach(column => {
            const rawValue = row[column];
            if (rawValue && rawValue.trim() !== '') {
              // Enhanced cleaning for international currencies and marketing formats
              const cleanValue = rawValue.replace(/[$,%,\s,€,£,¥,₹]/g, '').replace(/[()]/g, '');
              const numericValue = parseFloat(cleanValue);
              if (!isNaN(numericValue) && isFinite(numericValue)) {
                dataPoint[column] = numericValue;
              }
            }
          });
          
          return dataPoint;
        })
        .filter(item => item !== null)
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        // Apply intelligent sampling if needed
        if (chartDataRaw.length > 100) {
          const step = Math.ceil(chartDataRaw.length / 100);
          analysis.chartData = chartDataRaw.filter((_, index) => index % step === 0);
          console.log(`Large dataset detected: Sampling every ${step} points for optimal performance`);
        } else {
          analysis.chartData = chartDataRaw;
        }
      }
    } else {
      console.log("⚠️ No suitable date column found for chart generation");
      analysis.chartData = [];
    }

    return analysis;
  } catch (error) {
    console.log("❌ Advanced analysis failed:", error);
    throw error;
  }
}