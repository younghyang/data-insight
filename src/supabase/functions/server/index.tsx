import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { MarketingIntelligence, detectMarketingTerm, isChartSuitable } from "./marketing-dictionary.tsx";
import { processChartDataWithDuplicateAggregation } from "./chart-data-processor.tsx";
import { syncToGoogleDrive, initGoogleAuth, handleGoogleCallback } from "./google-drive-sync.tsx";
import { analyzeHeadersWithOntology, convertToLegacyFormat, isChartSuitableOntology } from "./ontology-analyzer.tsx";
import * as XLSX from 'npm:xlsx@0.18.5';

// Test marketing intelligence on startup
console.log("🧪 Testing marketing intelligence...");
try {
  const testCPC = detectMarketingTerm("cpc");
  const testAmountSpent = detectMarketingTerm("amount spent");
  const testCostConv = detectMarketingTerm("cost/conv");
  const testCostConvVariations = [
    "cost/conv", "cost_conv", "cost per conv", "cost per conversion", 
    "cost_per_conversion", "cost/conversion", "cpa", "cost-conv"
  ].map(term => ({ term, detected: detectMarketingTerm(term) }));
  
  console.log("✅ Marketing intelligence tests:");
  console.log("  - CPC:", testCPC ? `${testCPC.term} (${testCPC.dataType}, preferSum=${testCPC.preferSum})` : "null");
  console.log("  - Amount Spent:", testAmountSpent ? `${testAmountSpent.term} (${testAmountSpent.dataType}, preferSum=${testAmountSpent.preferSum})` : "null");
  console.log("  - Cost/Conv:", testCostConv ? `${testCostConv.term} (${testCostConv.dataType}, preferSum=${testCostConv.preferSum})` : "null");
  console.log("  - Cost/Conv Variations:", testCostConvVariations.map(t => `${t.term}: ${t.detected ? `✅ preferSum=${t.detected.preferSum}` : '❌'}`).join(', '));
} catch (error) {
  console.log("❌ Marketing intelligence error:", error);
}

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-0115f08a/health", (c) => {
  return c.json({ status: "ok" });
});

// 🧠 ONTOLOGY TEST ENDPOINT - Test the world-class marketing dictionary
app.post("/make-server-0115f08a/ontology-test", async (c) => {
  try {
    const { headers } = await c.req.json();
    
    if (!Array.isArray(headers) || headers.length === 0) {
      return c.json({ error: "Please provide an array of column headers" }, 400);
    }

    console.log(`🧠 Testing ontology with ${headers.length} headers...`);
    
    // Run the ontology analyzer
    const result = analyzeHeadersWithOntology(headers);
    
    return c.json(result);

  } catch (error) {
    console.log("Ontology test error:", error);
    return c.json({ error: "Failed to analyze headers" }, 500);
  }
});

// CSV/XLSX Upload and Analysis endpoint
app.post("/make-server-0115f08a/upload-csv", async (c) => {
  try {
    console.log("📥 File Upload request received");
    
    const formData = await c.req.formData();
    const file = formData.get('csv_file') as File;
    
    if (!file) {
      console.log("❌ No file provided in request");
      return c.json({ error: "No file provided" }, 400);
    }

    console.log(`📄 File received: ${file.name}, size: ${file.size} bytes`);
    
    // 🚨 SPECIAL TRACKING FOR 3.csv
    const isTargetFile = file.name === '3.csv';
    if (isTargetFile) {
      console.log(`🚨🚨🚨 BACKEND: PROCESSING "3.csv" 🚨🚨🚨`);
      console.log(`File size: ${file.size} bytes`);
    }

    // Determine file type and parse accordingly
    const fileName = file.name.toLowerCase();
    const isXlsx = fileName.endsWith('.xlsx');
    const isCsv = fileName.endsWith('.csv');
    
    if (!isXlsx && !isCsv) {
      console.log("❌ Unsupported file type");
      return c.json({ error: "File must be CSV or XLSX format" }, 400);
    }

    let lines: string[] = [];
    
    if (isXlsx) {
      // Parse XLSX file
      console.log("📊 Parsing XLSX file...");
      const arrayBuffer = await file.arrayBuffer();
      
      // 🎯 CRITICAL: Parse with cellDates: true to get proper Date objects
      const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
      
      // Get the first sheet
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      
      console.log(`📊 Processing sheet: "${firstSheetName}"`);
      
      // 🎯 CRITICAL FIX: Manually process cells to properly format dates
      // sheet_to_csv and sheet_to_json don't reliably format Excel dates
      const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
      const rows: string[][] = [];
      
      for (let row = range.s.r; row <= range.e.r; row++) {
        const rowData: string[] = [];
        for (let col = range.s.c; col <= range.e.c; col++) {
          const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
          const cell = worksheet[cellAddress];
          
          if (!cell) {
            rowData.push('');
            continue;
          }
          
          // 🎯 CRITICAL: Check if cell is a date and format it properly
          if (cell.t === 'd' && cell.v instanceof Date) {
            // Cell is a Date object - format as YYYY-MM-DD
            const date = cell.v;
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            rowData.push(`${year}-${month}-${day}`);
            
            if (row <= 2) {
              console.log(`📅 Date cell ${cellAddress}: ${cell.w || cell.v} → ${year}-${month}-${day}`);
            }
          } else if (cell.t === 'n' && cell.w && /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(cell.w)) {
            // Cell is a number but formatted as date (Excel serial number)
            // Use the formatted value (cell.w) which Excel has already converted
            const formatted = cell.w;
            // Convert MM/DD/YYYY or M/D/YY to YYYY-MM-DD
            const parts = formatted.split('/');
            if (parts.length === 3) {
              const month = parts[0].padStart(2, '0');
              const day = parts[1].padStart(2, '0');
              let year = parts[2];
              if (year.length === 2) {
                year = '20' + year; // Assume 2000s for 2-digit years
              }
              rowData.push(`${year}-${month}-${day}`);
              
              if (row <= 2) {
                console.log(`📅 Serial date cell ${cellAddress}: ${cell.v} (formatted: ${cell.w}) → ${year}-${month}-${day}`);
              }
            } else {
              rowData.push(formatted);
            }
          } else {
            // Regular cell - use formatted value or raw value
            rowData.push(cell.w || String(cell.v ?? ''));
          }
        }
        rows.push(rowData);
      }
      
      // Convert to CSV lines with proper quoting
      lines = rows.map(row => {
        return row.map(cell => {
          const cellStr = String(cell ?? '');
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        }).join(',');
      })
      .filter(line => {
        // 🎯 FIX: Skip completely blank rows
        const isEmpty = line.split(',').every(cell => {
          const cleaned = cell.replace(/^"|"$/g, '').trim();
          return !cleaned || cleaned === '';
        });
        return !isEmpty;
      });
      
      console.log(`📊 XLSX parsed: ${lines.length} lines from sheet "${firstSheetName}"`);
      console.log(`📅 First 3 CSV lines:`, lines.slice(0, 3));
    } else {
      // Parse CSV file
      console.log("📋 Parsing CSV file...");
      const csvContent = await file.text();
      
      if (isTargetFile) {
        console.log(`🚨 Raw CSV content (first 500 chars):`);
        console.log(csvContent.substring(0, 500));
      }
      
      lines = csvContent.split('\n').filter(line => line.trim());
      console.log(`📋 CSV parsed: ${lines.length} lines found`);
      
      if (isTargetFile) {
        console.log(`🚨 Lines parsed from 3.csv:`);
        console.log(`Total lines: ${lines.length}`);
        console.log(`First 5 lines:`, lines.slice(0, 5));
      }
    }
    
    if (lines.length < 2) {
      console.log("❌ Insufficient data: File must have headers + at least 1 data row");
      return c.json({ error: "File must contain headers and at least one data row" }, 400);
    }

    // Parse CSV with robust handling of quoted fields, commas, and edge cases
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      let i = 0;
      
      while (i < line.length) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            // Escaped quote
            current += '"';
            i += 2;
          } else {
            // Toggle quote state
            inQuotes = !inQuotes;
            i++;
          }
        } else if (char === ',' && !inQuotes) {
          // Field separator
          result.push(current.trim());
          current = '';
          i++;
        } else {
          current += char;
          i++;
        }
      }
      
      // Add final field
      result.push(current.trim());
      return result;
    };

    // Parse headers with validation
    const headers = parseCSVLine(lines[0]).map(h => h.replace(/^\"|\"$/g, '').trim());
    
    // 🎯 FIX: Filter out empty headers caused by trailing commas or formatting issues
    const validHeaders = headers.filter(h => h !== '');
    
    if (isTargetFile) {
      console.log(`🚨 Headers parsed from 3.csv:`);
      console.log(`All headers (${headers.length}):`, headers);
      console.log(`Valid headers (${validHeaders.length}):`, validHeaders);
    }
    
    if (validHeaders.length === 0) {
      console.log("❌ No valid headers found after filtering empty columns");
      return c.json({ error: "Invalid CSV headers. All columns must have names." }, 400);
    }
    
    // Log if we filtered out any empty columns
    if (validHeaders.length < headers.length) {
      console.log(`📋 Filtered ${headers.length - validHeaders.length} empty columns from headers`);
    }

    // 🎯 FIX: Sanitize function to handle Unicode escape sequences and special characters
    const sanitizeValue = (value: string): string => {
      if (!value || typeof value !== 'string') return value;
      
      // Replace backslashes that could cause Unicode escape issues
      // This preserves the actual data but prevents JSON.stringify errors
      return value
        .replace(/\\/g, '\\\\')  // Escape backslashes
        .replace(/\u0000/g, '')  // Remove null bytes
        .replace(/[\u0001-\u0008\u000B-\u000C\u000E-\u001F]/g, ''); // Remove control characters
    };

    // Parse data rows with comprehensive validation
    const rows = [];
    const errors: string[] = [];
    
    // 🎯 FIX: Create a mapping of valid headers to their original column positions
    const headerIndexMap: number[] = [];
    headers.forEach((header, index) => {
      if (header !== '') {
        headerIndexMap.push(index);
      }
    });
    
    for (let i = 1; i < lines.length; i++) {
      const lineNumber = i + 1;
      const values = parseCSVLine(lines[i]).map(v => v.replace(/^\"|\"$/g, '').trim());
      
      // 🎯 FIX: Skip completely blank rows (where all values are empty)
      const isBlankRow = values.every(v => !v || v.trim() === '');
      if (isBlankRow) {
        console.log(`⏭️ Skipping blank row at line ${lineNumber}`);
        continue;
      }
      
      // 🎯 FIX: Map values to valid headers using original column positions
      const row: Record<string, string> = {};
      validHeaders.forEach((header, validIndex) => {
        const originalIndex = headerIndexMap[validIndex];
        const value = originalIndex < values.length ? values[originalIndex] : '';
        // 🎯 FIX: Sanitize each value to prevent Unicode escape errors
        row[header] = sanitizeValue(value || '');
      });
      
      rows.push(row);
    }
    
    if (isTargetFile) {
      console.log(`🚨 Rows parsed from 3.csv:`);
      console.log(`Total rows: ${rows.length}`);
      console.log(`First 3 rows:`, rows.slice(0, 3));
    }

    // Log parsing statistics for debugging
    const blankRowsSkipped = lines.length - 1 - rows.length; // Total lines minus header minus actual rows
    console.log(`CSV Parsing Results:
      - Headers: ${validHeaders.length} [${validHeaders.join(', ')}]
      - Empty headers filtered: ${headers.length - validHeaders.length}
      - Data rows: ${rows.length}
      - Blank rows skipped: ${blankRowsSkipped}
      - Errors: ${errors.length}
    `);

    // Generate analysis ID
    const analysisId = crypto.randomUUID();
    
    // Store raw data
    await kv.set(`analysis_${analysisId}_raw`, {
      fileName: file.name,
      headers: validHeaders,
      rows,
      uploadedAt: new Date().toISOString()
    });

    console.log("🧮 Starting data analysis...");
    
    // Perform basic analysis with fallback
    let analysis;
    try {
      analysis = performDataAnalysis(validHeaders, rows, file.name);
    } catch (analysisError) {
      console.log("⚠️ Advanced analysis failed, trying basic analysis:", analysisError);
      analysis = performBasicDataAnalysis(validHeaders, rows);
    }
    
    console.log(`📊 Analysis complete: ${Object.keys(analysis.metrics).length} metrics, ${analysis.chartData.length} chart points`);
    
    // Store analysis results
    await kv.set(`analysis_${analysisId}_results`, analysis);

    console.log("✅ CSV processing successful");

    return c.json({ 
      analysisId,
      fileName: file.name,
      rowCount: rows.length,
      columnCount: validHeaders.length,
      analysis 
    });

  } catch (error) {
    console.log("❌ CSV upload error:", error);
    console.log("Error details:", {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    return c.json({ 
      error: `Failed to process CSV file: ${error instanceof Error ? error.message : String(error)}`,
      details: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    }, 500);
  }
});

// Get analysis results
app.get("/make-server-0115f08a/analysis/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    const results = await kv.get(`analysis_${analysisId}_results`);
    
    if (!rawData || !results) {
      return c.json({ error: "Analysis not found" }, 404);
    }

    return c.json({
      raw: rawData,
      analysis: results
    });

  } catch (error) {
    console.log("Get analysis error:", error);
    return c.json({ error: "Failed to retrieve analysis" }, 500);
  }
});

// Generate AI insights endpoint
app.post("/make-server-0115f08a/generate-insights", async (c) => {
  try {
    const { analysisId } = await c.req.json();
    
    if (!analysisId) {
      return c.json({ error: "Analysis ID is required" }, 400);
    }

    // Get existing analysis data
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    const results = await kv.get(`analysis_${analysisId}_results`);
    
    if (!rawData || !results) {
      return c.json({ error: "Analysis not found" }, 404);
    }

    // Prepare data summary for OpenAI
    const dataSummary = {
      fileName: rawData.fileName,
      totalRows: rawData.rows.length,
      columns: rawData.headers,
      metrics: results.metrics,
      sampleData: rawData.rows.slice(0, 5) // First 5 rows as sample
    };

    const prompt = `Analyze this marketing data and provide clear, actionable insights in a simple format.

Data Summary:
- File: ${dataSummary.fileName}
- Records: ${dataSummary.totalRows} data points
- Metrics: ${dataSummary.columns.join(', ')}

Key Metrics:
${Object.entries(dataSummary.metrics).map(([key, metric]: [string, any]) => 
  `- ${key}: Avg: ${metric.avg.toFixed(2)}, Total: ${metric.sum.toFixed(2)}, Range: ${metric.min.toFixed(2)}-${metric.max.toFixed(2)}`
).join('\n')}

Please provide insights in this format:

**Performance Score:** [X/10] - [Brief assessment]

**Quick Wins:**
- [Action item 1]
- [Action item 2]

**Key Insights:**
- [Insight about performance trend]
- [Insight about data pattern]

**Recommendations:**
- [Strategic recommendation 1]
- [Strategic recommendation 2]

**Issues:**
- [Problem to address]

Keep it simple, specific, and focused on what marketers need to know to improve their campaigns.`;

    // Call OpenAI API
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a marketing analyst. Provide clear, practical insights from marketing data. Be concise and focus on actionable recommendations that marketers can implement to improve their campaigns.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    if (!openAIResponse.ok) {
      const errorText = await openAIResponse.text();
      console.log("OpenAI API error:", errorText);
      return c.json({ error: "Failed to generate insights" }, 500);
    }

    const openAIData = await openAIResponse.json();
    const insights = openAIData.choices[0].message.content;

    // Store the generated insights
    await kv.set(`analysis_${analysisId}_insights`, {
      insights,
      generatedAt: new Date().toISOString()
    });

    return c.json({ insights });

  } catch (error) {
    console.log("Generate insights error:", error);
    return c.json({ error: "Failed to generate insights. Please check your OpenAI API key." }, 500);
  }
});

// Save notes endpoint
app.post("/make-server-0115f08a/save-notes", async (c) => {
  try {
    const { analysisId, notes } = await c.req.json();
    
    if (!analysisId || notes === undefined) {
      return c.json({ error: "Analysis ID and notes are required" }, 400);
    }

    await kv.set(`analysis_${analysisId}_notes`, {
      notes,
      savedAt: new Date().toISOString()
    });

    return c.json({ success: true });

  } catch (error) {
    console.log("Save notes error:", error);
    return c.json({ error: "Failed to save notes" }, 500);
  }
});

// Get notes endpoint
app.get("/make-server-0115f08a/notes/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    
    const notesData = await kv.get(`analysis_${analysisId}_notes`);
    
    return c.json({ notes: notesData?.notes || "" });

  } catch (error) {
    console.log("Get notes error:", error);
    return c.json({ error: "Failed to retrieve notes" }, 500);
  }
});

// Save events endpoint
app.post("/make-server-0115f08a/save-events", async (c) => {
  try {
    const { analysisId, events } = await c.req.json();
    
    if (!analysisId || !Array.isArray(events)) {
      return c.json({ error: "Analysis ID and events array are required" }, 400);
    }

    await kv.set(`analysis_${analysisId}_events`, {
      events,
      savedAt: new Date().toISOString()
    });

    return c.json({ success: true });

  } catch (error) {
    console.log("Save events error:", error);
    return c.json({ error: "Failed to save events" }, 500);
  }
});

// Get events endpoint
app.get("/make-server-0115f08a/events/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    
    const eventsData = await kv.get(`analysis_${analysisId}_events`);
    
    return c.json({ events: eventsData?.events || [] });

  } catch (error) {
    console.log("Get events error:", error);
    return c.json({ error: "Failed to retrieve events" }, 500);
  }
});

// Save checklist endpoint
app.post("/make-server-0115f08a/save-checklist", async (c) => {
  try {
    const { analysisId, checklist } = await c.req.json();
    
    if (!analysisId || !Array.isArray(checklist)) {
      return c.json({ error: "Analysis ID and checklist array are required" }, 400);
    }

    await kv.set(`analysis_${analysisId}_checklist`, {
      checklist,
      savedAt: new Date().toISOString()
    });

    return c.json({ success: true });

  } catch (error) {
    console.log("Save checklist error:", error);
    return c.json({ error: "Failed to save checklist" }, 500);
  }
});

// Get checklist endpoint
app.get("/make-server-0115f08a/checklist/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    
    const checklistData = await kv.get(`analysis_${analysisId}_checklist`);
    
    return c.json({ checklist: checklistData?.checklist || [] });

  } catch (error) {
    console.log("Get checklist error:", error);
    return c.json({ error: "Failed to retrieve checklist" }, 500);
  }
});

// Save participants endpoint
app.post("/make-server-0115f08a/save-participants", async (c) => {
  try {
    const { analysisId, participants } = await c.req.json();
    
    if (!analysisId || !Array.isArray(participants)) {
      return c.json({ error: "Analysis ID and participants array are required" }, 400);
    }

    await kv.set(`analysis_${analysisId}_participants`, {
      participants,
      savedAt: new Date().toISOString()
    });

    return c.json({ success: true });

  } catch (error) {
    console.log("Save participants error:", error);
    return c.json({ error: "Failed to save participants" }, 500);
  }
});

// Get participants endpoint
app.get("/make-server-0115f08a/participants/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    
    const participantsData = await kv.get(`analysis_${analysisId}_participants`);
    
    return c.json({ participants: participantsData?.participants || [] });

  } catch (error) {
    console.log("Get participants error:", error);
    return c.json({ error: "Failed to retrieve participants" }, 500);
  }
});

// Save tasks endpoint
app.post("/make-server-0115f08a/save-tasks", async (c) => {
  try {
    const { analysisId, tasks } = await c.req.json();
    
    if (!analysisId || !Array.isArray(tasks)) {
      return c.json({ error: "Analysis ID and tasks array are required" }, 400);
    }

    await kv.set(`make_tasks_${analysisId}`, tasks);

    return c.json({ success: true });

  } catch (error) {
    console.log("Save tasks error:", error);
    return c.json({ error: "Failed to save tasks" }, 500);
  }
});

// Get tasks endpoint
app.get("/make-server-0115f08a/tasks/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    const tasksData = await kv.get(`make_tasks_${analysisId}`);
    
    if (!tasksData) {
      return c.json({ tasks: [] });
    }
    
    return c.json({ tasks: tasksData });
  } catch (error) {
    console.log("Error fetching tasks:", error);
    return c.json({ error: "Failed to fetch tasks" }, 500);
  }
});

// Save campaign names endpoint
app.post("/make-server-0115f08a/campaign-names", async (c) => {
  try {
    const { campaignName } = await c.req.json();
    
    if (!campaignName || typeof campaignName !== 'string') {
      return c.json({ error: "Campaign name is required" }, 400);
    }
    
    // Get existing campaign names
    const existingNames = await kv.get('make_campaign_names') || [];
    
    // Add new name if it doesn't exist (case-insensitive check)
    if (!existingNames.some((name: string) => name.toLowerCase() === campaignName.toLowerCase())) {
      existingNames.push(campaignName);
      await kv.set('make_campaign_names', existingNames);
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.log("Error saving campaign name:", error);
    return c.json({ error: "Failed to save campaign name" }, 500);
  }
});

// Get campaign names endpoint
app.get("/make-server-0115f08a/campaign-names", async (c) => {
  try {
    const campaignNames = await kv.get('make_campaign_names') || [];
    return c.json({ campaignNames });
  } catch (error) {
    console.log("Error fetching campaign names:", error);
    return c.json({ error: "Failed to fetch campaign names" }, 500);
  }
});

// Get campaign names from CSV data for a specific analysis
app.get("/make-server-0115f08a/analysis/:analysisId/campaigns", async (c) => {
  try {
    const analysisId = c.req.param('analysisId');
    
    // Get the raw data for this analysis
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    
    if (!rawData) {
      return c.json({ campaigns: [] });
    }
    
    const { headers, rows } = rawData;
    
    // Detect campaign column - look for headers like "campaign", "campaign name", "campaign_name", etc.
    const campaignColumnPatterns = [
      /^campaign$/i,
      /^campaign[_ ]?name$/i,
      /^campaign[_ ]?title$/i,
      /campaign$/i,
    ];
    
    let campaignColumn = null;
    for (const header of headers) {
      for (const pattern of campaignColumnPatterns) {
        if (pattern.test(header)) {
          campaignColumn = header;
          console.log(`✅ Found campaign column: ${header}`);
          break;
        }
      }
      if (campaignColumn) break;
    }
    
    if (!campaignColumn) {
      console.log("❌ No campaign column found in CSV");
      return c.json({ campaigns: [] });
    }
    
    // Extract unique campaign names
    const campaignSet = new Set<string>();
    for (const row of rows) {
      const campaignName = row[campaignColumn];
      if (campaignName && campaignName.trim()) {
        campaignSet.add(campaignName.trim());
      }
    }
    
    const campaigns = Array.from(campaignSet).sort();
    console.log(`📊 Found ${campaigns.length} unique campaigns:`, campaigns);
    
    // Save detected campaigns to campaign names storage
    const existingCampaignsData = await kv.get('make_campaign_names');
    const existingCampaigns: string[] = existingCampaignsData || [];
    
    // Merge new campaigns with existing ones (avoid duplicates)
    const mergedCampaigns = [...new Set([...existingCampaigns, ...campaigns])];
    await kv.set('make_campaign_names', mergedCampaigns);
    console.log(`💾 Saved ${campaigns.length} campaigns to storage (total: ${mergedCampaigns.length})`);
    
    return c.json({ campaigns, campaignColumn });
  } catch (error) {
    console.log("Error fetching campaigns from analysis:", error);
    return c.json({ error: "Failed to fetch campaigns" }, 500);
  }
});

// Get campaign metrics for a specific campaign
app.get("/make-server-0115f08a/analysis/:analysisId/campaign/:campaignName/metrics", async (c) => {
  try {
    const analysisId = c.req.param('analysisId');
    const campaignName = decodeURIComponent(c.req.param('campaignName'));
    
    console.log(`📊 Fetching metrics for campaign "${campaignName}" in analysis ${analysisId}`);
    
    // Get the raw data and analysis results
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    const analysisResults = await kv.get(`analysis_${analysisId}_results`);
    
    if (!rawData || !analysisResults) {
      return c.json({ error: "Analysis not found" }, 404);
    }
    
    const { headers, rows } = rawData;
    
    // Detect campaign column
    const campaignColumnPatterns = [
      /^campaign$/i,
      /^campaign[_ ]?name$/i,
      /^campaign[_ ]?title$/i,
      /campaign$/i,
    ];
    
    let campaignColumn = null;
    for (const header of headers) {
      for (const pattern of campaignColumnPatterns) {
        if (pattern.test(header)) {
          campaignColumn = header;
          break;
        }
      }
      if (campaignColumn) break;
    }
    
    if (!campaignColumn) {
      return c.json({ error: "No campaign column found" }, 400);
    }
    
    // Filter rows for this specific campaign
    const campaignRows = rows.filter(row => row[campaignColumn] === campaignName);
    
    console.log(`📊 Found ${campaignRows.length} rows for campaign "${campaignName}"`);
    
    if (campaignRows.length === 0) {
      return c.json({ metrics: {} });
    }
    
    // Calculate metrics for this campaign
    const metrics: Record<string, any> = {};
    
    // Get numeric columns from the analysis results
    const numericColumns = Object.keys(analysisResults.metrics || {});
    
    for (const column of numericColumns) {
      const values: number[] = [];
      
      for (const row of campaignRows) {
        const value = row[column];
        if (value) {
          const cleanValue = value.replace(/[$,%,\\s,€,£,¥,₹]/g, '').replace(/[()]/g, '');
          const parsed = parseFloat(cleanValue);
          if (!isNaN(parsed) && isFinite(parsed)) {
            values.push(parsed);
          }
        }
      }
      
      if (values.length > 0) {
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / values.length;
        const min = Math.min(...values);
        const max = Math.max(...values);
        
        // Use the same metadata from the overall analysis
        const originalMetric = analysisResults.metrics[column] || {};
        
        metrics[column] = {
          sum,
          avg,
          min,
          max,
          count: values.length,
          ...originalMetric,
        };
      }
    }
    
    console.log(`✅ Calculated ${Object.keys(metrics).length} metrics for campaign "${campaignName}"`);
    
    return c.json({ 
      campaign: campaignName,
      metrics,
      rowCount: campaignRows.length 
    });
  } catch (error) {
    console.log("Error fetching campaign metrics:", error);
    return c.json({ error: "Failed to fetch campaign metrics" }, 500);
  }
});

// Debug endpoint to inspect CTR values for specific date
app.get("/make-server-0115f08a/debug-ctr/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    console.log(`🔍 DEBUG CTR VALUES: ${analysisId}...`);
    
    // Get raw data
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    
    if (!rawData) {
      return c.json({ error: "Analysis data not found" }, 404);
    }
    
    console.log(`🔍 Examining ${rawData.rows.length} rows for CTR data`);
    
    // Find CTR columns
    const ctrColumns = rawData.headers.filter(h => {
      const lower = h.toLowerCase();
      return lower.includes('ctr') || 
             lower.includes('click-through') ||
             lower.includes('clickthrough') ||
             (lower.includes('click') && lower.includes('rate'));
    });
    
    const dateColumn = rawData.headers.find(h => h.toLowerCase().includes('date'));
    
    if (ctrColumns.length === 0 || !dateColumn) {
      return c.json({ error: "No CTR or date columns found", headers: rawData.headers }, 400);
    }
    
    console.log(`🎯 Found CTR columns: ${ctrColumns.join(', ')}`);
    console.log(`🎯 Date column: ${dateColumn}`);
    
    // Filter rows for 9/01 (various formats)
    const sept01Rows = rawData.rows.filter(row => {
      const date = row[dateColumn];
      return date && (
        date.includes('9/01') || 
        date.includes('09/01') || 
        date.includes('9/1') || 
        date.includes('09/1') ||
        date.includes('2024-09-01') ||
        date.includes('2025-09-01') ||
        date.includes('01/09') ||
        date.includes('1/9')
      );
    });
    
    console.log(`🎯 Found ${sept01Rows.length} rows for 9/01`);
    
    // Extract CTR values for each row
    const ctrDebugInfo = sept01Rows.map((row, index) => {
      const debugRow = {
        rowIndex: index,
        date: row[dateColumn],
        ctrValues: {}
      };
      
      ctrColumns.forEach(col => {
        const rawValue = row[col];
        const cleanValue = rawValue ? rawValue.replace(/[$,%,\s,€,£,¥,₹]/g, '').replace(/[()]/g, '') : '';
        const numericValue = parseFloat(cleanValue);
        
        debugRow.ctrValues[col] = {
          raw: rawValue,
          cleaned: cleanValue,
          numeric: !isNaN(numericValue) ? numericValue : null,
          formatted: !isNaN(numericValue) ? `${numericValue.toFixed(6)}` : 'Invalid'
        };
      });
      
      return debugRow;
    });
    
    // Calculate expected averages
    const expectedAverages = {};
    ctrColumns.forEach(col => {
      const validValues = sept01Rows
        .map(row => {
          const rawValue = row[col];
          const cleanValue = rawValue ? rawValue.replace(/[$,%,\s,€,£,¥,₹]/g, '').replace(/[()]/g, '') : '';
          const numericValue = parseFloat(cleanValue);
          return !isNaN(numericValue) ? numericValue : null;
        })
        .filter(v => v !== null);
      
      if (validValues.length > 0) {
        const sum = validValues.reduce((a, b) => a + b, 0);
        const avg = sum / validValues.length;
        expectedAverages[col] = {
          values: validValues,
          count: validValues.length,
          sum: sum,
          average: avg,
          calculation: `${validValues.join(' + ')} / ${validValues.length} = ${avg.toFixed(6)}`,
          percentage: `${(avg).toFixed(2)}%`
        };
      }
    });
    
    console.log(`✅ CTR DEBUG COMPLETE for 9/01`);
    
    return c.json({
      analysisId,
      dateColumn,
      ctrColumns,
      totalRows: rawData.rows.length,
      sept01RowCount: sept01Rows.length,
      sept01Rows: ctrDebugInfo,
      expectedAverages,
      sampleAllRows: rawData.rows.slice(0, 3) // First 3 rows for context
    });

  } catch (error) {
    console.log("Debug CTR error:", error);
    return c.json({ error: "Failed to debug CTR values" }, 500);
  }
});

// Reprocess analysis endpoint - TARGETED CTR & CONVERSION RATE FIX
app.post("/make-server-0115f08a/reprocess/:id", async (c) => {
  try {
    const analysisId = c.req.param('id');
    console.log(`🔄 TARGETED CTR & CONVERSION RATE FIX: ${analysisId}...`);
    
    // Get both raw data and current analysis
    const rawData = await kv.get(`analysis_${analysisId}_raw`);
    const currentResults = await kv.get(`analysis_${analysisId}_results`);
    
    if (!rawData || !currentResults) {
      return c.json({ error: "Analysis data not found" }, 404);
    }
    
    console.log(`🔄 Targeted fix for ${rawData.rows.length} rows`);
    
    // 🎯 TARGETED FIX: Only fix CTR and Conversion Rate columns
    const specificRateColumns = rawData.headers.filter(h => {
      const lower = h.toLowerCase();
      return lower.includes('ctr') || 
             (lower.includes('conversion') && lower.includes('rate')) ||
             lower === 'conversionrate';
    });
    
    const dateColumnName = rawData.headers.find(h => h.toLowerCase().includes('date'));
    
    if (specificRateColumns.length === 0 || !dateColumnName) {
      return c.json({ error: "No CTR or Conversion Rate columns found" }, 400);
    }
    
    console.log(`🎯 Found specific rate columns to fix: ${specificRateColumns.join(', ')}`);
    
    // Group rows by date and calculate proper averages ONLY for CTR and Conversion Rate
    const dateGroups = new Map();
    
    rawData.rows.forEach(row => {
      const date = row[dateColumnName];
      
      if (date) {
        if (!dateGroups.has(date)) {
          dateGroups.set(date, {});
        }
        
        // Collect values ONLY for specific rate columns
        specificRateColumns.forEach(column => {
          const value = parseFloat(row[column]);
          if (!isNaN(value)) {
            if (!dateGroups.get(date)[column]) {
              dateGroups.get(date)[column] = [];
            }
            dateGroups.get(date)[column].push(value);
          }
        });
      }
    });
    
    // Track detailed calculations for frontend
    const calculationDetails = [];
    
    // Update chart data with corrected rate values for CTR and Conversion Rate ONLY
    const updatedChartData = currentResults.chartData.map(point => {
      const dateValues = dateGroups.get(point.date);
      if (dateValues) {
        const updatedPoint = { ...point };
        
        specificRateColumns.forEach(column => {
          const values = dateValues[column];
          if (values && values.length > 1) {
            // Calculate proper average with 6 decimal precision
            const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
            const preciseAvg = Math.round(avg * 1000000) / 1000000;
            
            const calculation = {
              date: point.date,
              column: column,
              values: values,
              calculation: `${values.join(' + ')} / ${values.length} = ${preciseAvg.toFixed(6)}`,
              percentage: `${(preciseAvg * 100).toFixed(2)}%`,
              oldValue: point[column] ? (point[column] * 100).toFixed(2) + '%' : 'N/A',
              newValue: `${(preciseAvg * 100).toFixed(2)}%`
            };
            
            calculationDetails.push(calculation);
            
            console.log(`🎯 Fixed ${point.date} ${column}: ${values.join('+')}/${values.length} = ${preciseAvg} (${(preciseAvg * 100).toFixed(2)}%)`);
            
            updatedPoint[column] = preciseAvg;
          }
        });
        
        return updatedPoint;
      }
      return point;
    });
    
    // Update just the chart data and mark as reprocessed
    const updatedResults = {
      ...currentResults,
      chartData: updatedChartData,
      reprocessedAt: new Date().toISOString()
    };
    
    await kv.set(`analysis_${analysisId}_results`, updatedResults);
    
    // Find the fixed values for 2025-09-01
    const sept01Point = updatedChartData.find(p => p.date && p.date.includes('2025-09-01'));
    const fixedValues = specificRateColumns.map(col => {
      const value = sept01Point ? sept01Point[col] : null;
      return value ? `${col}: ${(value * 100).toFixed(2)}%` : `${col}: Not found`;
    }).join(', ');
    
    console.log(`✅ TARGETED CTR & CONVERSION RATE FIX COMPLETE: ${fixedValues}`);
    
    return c.json({ 
      success: true, 
      message: "CTR & Conversion Rate averaging fixed",
      chartDataPoints: updatedChartData.length,
      fixedValues: fixedValues,
      calculationDetails: calculationDetails,
      columnsFixed: specificRateColumns,
      totalCalculations: calculationDetails.length
    });

  } catch (error) {
    console.log("Targeted fix error:", error);
    return c.json({ error: "Failed to fix CTR & Conversion Rate metrics" }, 500);
  }
});

function performDataAnalysis(headers: string[], rows: Record<string, string>[], fileName?: string) {
  try {
    console.log("🔍 Starting performDataAnalysis with:", { fileName, headerCount: headers.length, rowCount: rows.length });
    
    // 🚨 SPECIAL TRACKING FOR 3.csv
    if (fileName === '3.csv') {
      console.log(`🚨🚨🚨 performDataAnalysis: PROCESSING "3.csv" 🚨🚨🚨`);
      console.log(`Headers:`, headers);
      console.log(`Sample rows (first 3):`, rows.slice(0, 3));
    }
    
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
      metricOrder: numericColumns, // 🎯 PRESERVE ORIGINAL COLUMN ORDER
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
            
            // Summable currency (exclude cost ratios like cost/conv AND conversion value)
            const isSummableCurrency = (columnLower.includes('revenue') ||
                                       columnLower.includes('spend') ||
                                       columnLower.includes('budget') ||
                                       columnLower.includes('price') ||
                                       (columnLower.includes('value') && !columnLower.includes('conversion'))) &&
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
            
            // 🎯 CRITICAL: ROAS detection (must happen BEFORE currency/percentage detection)
            const isROAS = columnLower.includes('roas') || 
                          columnLower === 'mer' || 
                          columnLower.includes('return on ad spend') ||
                          columnLower.includes('return_on_ad_spend');
            
            if (isROAS) {
              // ROAS is a decimal ratio that shows averages with 'x' suffix (e.g., "23.90x")
              dataType = 'decimal';
              symbol = 'x';
              decimalPlaces = 2;
              shouldSum = false; // Must show average, not sum
              isPercentage = false;
              console.log(`🎯 ROAS DETECTED: "${column}" → dataType=decimal, symbol=x, decimalPlaces=2, preferSum=false`);
            } else if (isCurrency) {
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

    // Enhanced chart data generation with comprehensive date handling and validation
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
    
    // 🚨 DEBUG FOR ALL FILES
    console.log(`🚨🚨🚨 FILE UPLOAD DEBUG 🚨🚨🚨`);
    console.log(`🚨 fileName: "${fileName}"`);
    console.log(`🚨 All headers: [${headers.join(', ')}]`);
    console.log(`🚨 Date columns detected: [${dateColumns.join(', ')}]`);
    console.log(`🚨 Numeric columns: [${numericColumns.join(', ')}]`);
    console.log(`🚨 First data row:`, rows[0]);

    if (dateColumns.length > 0 && numericColumns.length > 0) {
      const dateColumn = dateColumns[0];
      console.log(`🚀 ELITE PROCESSING: Using intelligent duplicate aggregation for date column: ${dateColumn}`);
      
      // 🧠 Use the intelligent chart data processor with duplicate date aggregation
      try {
        analysis.chartData = processChartDataWithDuplicateAggregation(rows, dateColumn, numericColumns, fileName);
        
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
          
          // Try multiple date formats
          let parsedDate: Date | null = null;
          const dateFormats = [
            // ISO formats
            () => new Date(dateValue),
            // US format MM/DD/YYYY
            () => {
              const match = dateValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
              return match ? new Date(parseInt(match[3]), parseInt(match[1]) - 1, parseInt(match[2])) : null;
            },
            // European format DD/MM/YYYY
            () => {
              const match = dateValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
              return match ? new Date(parseInt(match[3]), parseInt(match[2]) - 1, parseInt(match[1])) : null;
            },
            // YYYY-MM-DD
            () => {
              const match = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
              return match ? new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3])) : null;
            }
          ];
          
          for (const formatFn of dateFormats) {
            try {
              const testDate = formatFn();
              if (testDate && !isNaN(testDate.getTime()) && testDate.getFullYear() > 1900 && testDate.getFullYear() < 2100) {
                parsedDate = testDate;
                break;
              }
            } catch (e) {
              // Continue to next format
            }
          }
          
          if (!parsedDate) {
            console.log(`Warning: Could not parse date "${dateValue}" in row ${index + 1}`);
            return null;
          }
          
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

function performBasicDataAnalysis(headers: string[], rows: Record<string, string>[]) {
  console.log("🔄 Falling back to basic data analysis");
  
  const numericColumns = headers.filter(header => {
    const validNumbers = rows.filter(row => {
      const value = row[header];
      if (!value || value.trim() === '') return false;
      const parsed = parseFloat(value.replace(/[^0-9.-]/g, ''));
      return !isNaN(parsed);
    });
    return validNumbers.length > rows.length * 0.5; // At least 50% valid numbers
  });

  const analysis = {
    summary: {
      totalRows: rows.length,
      totalColumns: headers.length,
      numericColumns: numericColumns.length,
      completeness: 85 // Basic estimate
    },
    metrics: {} as Record<string, any>,
    metricOrder: numericColumns, // 🎯 PRESERVE ORIGINAL COLUMN ORDER
    trends: [],
    insights: [],
    chartData: []
  };

  // Basic metric calculation
  numericColumns.forEach(column => {
    const values = rows.map(row => {
      const value = row[column];
      if (!value || value.trim() === '') return null;
      const parsed = parseFloat(value.replace(/[^0-9.-]/g, ''));
      return !isNaN(parsed) ? parsed : null;
    }).filter(v => v !== null) as number[];
    
    if (values.length > 0) {
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      
      analysis.metrics[column] = {
        sum: sum,
        avg: avg,
        min: Math.min(...values),
        max: Math.max(...values),
        count: values.length,
        totalRows: rows.length,
        preferSum: true, // Default to sum for basic analysis
        isPercentage: false,
        dataType: 'number',
        symbol: '',
        decimalPlaces: 2
      };
    }
  });

  return analysis;
}

function calculateCompleteness(rows: Record<string, string>[], headers: string[]): number {
  const totalCells = rows.length * headers.length;
  const filledCells = rows.reduce((count, row) => {
    return count + headers.filter(header => row[header] && row[header].trim() !== '').length;
  }, 0);
  
  return Math.round((filledCells / totalCells) * 100);
}

// Google Drive Sync Endpoints
app.get("/make-server-0115f08a/google-auth", async (c) => {
  return await initGoogleAuth(c);
});

app.post("/make-server-0115f08a/google-callback", async (c) => {
  return await handleGoogleCallback(c);
});

app.post("/make-server-0115f08a/sync-to-drive", async (c) => {
  return await syncToGoogleDrive(c);
});

// 🔧 FIX ROAS METADATA ENDPOINT - Updates existing data with correct ROAS formatting
app.post("/make-server-0115f08a/fix-roas-metadata", async (c) => {
  try {
    console.log("🔧 Fix ROAS metadata request received");
    
    const { analysisId } = await c.req.json();
    
    if (!analysisId) {
      return c.json({ error: "Analysis ID is required" }, 400);
    }
    
    // Get the existing results
    const resultsKey = `analysis_${analysisId}_results`;
    const existingResults = await kv.get(resultsKey);
    
    if (!existingResults) {
      return c.json({ error: "Analysis not found" }, 404);
    }
    
    console.log(`📊 Found analysis ${analysisId}, checking for ROAS metrics...`);
    
    // Find and update ROAS metrics
    let updatedCount = 0;
    const updatedMetrics = { ...existingResults.metrics };
    
    Object.keys(updatedMetrics).forEach(metricKey => {
      const metricLower = metricKey.toLowerCase();
      // Check if this is a ROAS metric
      if (metricLower.includes('roas') || metricLower === 'mer' || metricLower.includes('return on ad spend')) {
        console.log(`🎯 Updating ROAS metric: ${metricKey}`);
        
        // 🔧 CRITICAL: Store the original sum/avg values before updating
        const currentMetric = updatedMetrics[metricKey];
        
        // Update metadata to use decimal format with 'x' symbol
        updatedMetrics[metricKey] = {
          ...updatedMetrics[metricKey],
          dataType: 'decimal',
          symbol: 'x',
          decimalPlaces: 2,
          category: 'ratio',
          marketingTerm: 'roas',
          isPercentage: false,
          preferSum: false  // 🔧 CRITICAL: ROAS should show AVERAGE, not SUM
        };
        
        updatedCount++;
        console.log(`✅ Updated ${metricKey}: dataType=decimal, symbol=x, decimalPlaces=2, preferSum=false`);
        console.log(`   Current values: sum=${currentMetric.sum}, avg=${currentMetric.avg}, count=${currentMetric.count}`);
      }
    });
    
    if (updatedCount === 0) {
      return c.json({ 
        message: "No ROAS metrics found in this analysis",
        metricsChecked: Object.keys(updatedMetrics)
      });
    }
    
    // Save updated results
    const updatedResults = {
      ...existingResults,
      metrics: updatedMetrics,
      roasMetadataFixed: true,
      roasFixedAt: new Date().toISOString()
    };
    
    await kv.set(resultsKey, updatedResults);
    
    console.log(`✅ Fixed ${updatedCount} ROAS metrics in analysis ${analysisId}`);
    
    return c.json({ 
      success: true,
      message: `Successfully updated ${updatedCount} ROAS metric(s)`,
      updatedMetrics: Object.keys(updatedMetrics).filter(k => k.toLowerCase().includes('roas') || k.toLowerCase() === 'mer'),
      analysisId
    });
    
  } catch (error) {
    console.log("❌ Fix ROAS metadata error:", error);
    return c.json({ 
      error: `Failed to fix ROAS metadata: ${error instanceof Error ? error.message : String(error)}` 
    }, 500);
  }
});

// 🎯 CORRELATION ANALYSIS ENDPOINT - World-Class Actionable Intelligence
app.post("/make-server-0115f08a/analyze-correlations", async (c) => {
  try {
    console.log("🔬 Correlation analysis request received");
    
    const { analysisId, metricNames, dateRange } = await c.req.json();
    
    if (!analysisId || !metricNames || !Array.isArray(metricNames) || metricNames.length === 0) {
      return c.json({ error: "Invalid request: analysisId and metricNames array required" }, 400);
    }
    
    console.log(`📊 Analyzing correlations for ${analysisId}: ${metricNames.length} metrics`);
    
    // Get the raw data and analysis for this upload
    const rawDataKey = `analysis_${analysisId}_raw`;
    const analysisKey = `analysis_${analysisId}`;
    
    const rawData = await kv.get(rawDataKey);
    const analysisData = await kv.get(analysisKey);
    
    if (!rawData || !analysisData) {
      console.log("❌ Analysis data not found for ID:", analysisId);
      return c.json({ error: "Analysis data not found" }, 404);
    }
    
    // Import correlation engine dynamically
    const { analyzeCorrelations, generateAIInsights } = await import("./correlation-engine.tsx");
    
    // Parse date range
    const from = dateRange?.from ? new Date(dateRange.from) : new Date(analysisData.analysis.chartData[0]?.date);
    const to = dateRange?.to ? new Date(dateRange.to) : new Date(analysisData.analysis.chartData[analysisData.analysis.chartData.length - 1]?.date);
    
    console.log(`📅 Date range: ${from.toISOString()} to ${to.toISOString()}`);
    
    // Filter chart data to date range
    const chartData = analysisData.analysis.chartData.filter((row: any) => {
      if (!row.date) return false;
      const rowDate = new Date(row.date);
      return rowDate >= from && rowDate <= to;
    });
    
    console.log(`📈 Filtered to ${chartData.length} data points in date range`);
    
    if (chartData.length < 3) {
      return c.json({ error: "Insufficient data points for correlation analysis (minimum 3 required)" }, 400);
    }
    
    // Run the correlation analysis
    const correlationResult = await analyzeCorrelations(
      chartData,
      metricNames,
      analysisData.analysis.metrics,
      { from, to }
    );
    
    console.log("✅ Correlation analysis complete:", {
      correlations: correlationResult.correlations.length,
      insights: correlationResult.insights.length,
      actions: correlationResult.actions.length,
      healthScore: correlationResult.summary.overallHealthScore
    });
    
    // Optionally enhance with AI insights if OpenAI key is available
    let aiEnhancedSummary = null;
    const openAiKey = Deno.env.get("OPENAI_API_KEY");
    
    if (openAiKey) {
      console.log("🤖 Generating AI-enhanced insights...");
      try {
        aiEnhancedSummary = await generateAIInsights(
          correlationResult,
          chartData,
          { from, to },
          openAiKey
        );
        console.log("✅ AI insights generated");
      } catch (error) {
        console.log("⚠️ AI insights generation failed:", error);
        // Continue without AI insights
      }
    }
    
    // Return the complete analysis
    return c.json({
      success: true,
      analysis: correlationResult,
      aiInsights: aiEnhancedSummary,
      metadata: {
        analysisId,
        metricsAnalyzed: metricNames.length,
        dataPoints: chartData.length,
        dateRange: {
          from: from.toISOString(),
          to: to.toISOString()
        },
        generatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error("❌ Correlation analysis error:", error);
    return c.json({ 
      error: "Failed to analyze correlations",
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// 🎯 NEW: Cross-Channel Insights endpoint
app.post("/make-server-0115f08a/cross-channel-insights", async (c) => {
  try {
    const { charts } = await c.req.json();
    
    if (!Array.isArray(charts) || charts.length < 2) {
      return c.json({ error: "At least 2 charts are required for cross-channel analysis" }, 400);
    }

    console.log(`🔄 Generating cross-channel insights for ${charts.length} charts...`);

    // Prepare a comprehensive summary of all charts
    const chartsSummary = charts.map((chart: any, index: number) => {
      const metricsText = Object.entries(chart.metrics || {})
        .map(([name, data]: [string, any]) => {
          if (data && typeof data === 'object') {
            const value = data.sum || data.avg || 0;
            const type = data.marketingTerm || name;
            return `${name}: ${value.toFixed(2)} (${data.dataType || 'number'})`;
          }
          return `${name}: ${data}`;
        })
        .slice(0, 10) // Limit to top 10 metrics per chart
        .join(', ');

      return `
Chart ${index + 1}: "${chart.fileName}"
- Data Points: ${chart.dataPoints}
- Date Range: ${chart.dateRange?.start || 'N/A'} to ${chart.dateRange?.end || 'N/A'}
- Key Metrics: ${metricsText}
`;
    }).join('\n');

    const prompt = `You are a marketing analyst specializing in cross-channel performance analysis. Analyze the following ${charts.length} marketing data sources and provide actionable insights.

${chartsSummary}

Your task:
1. Compare performance across all channels
2. Identify which channel is most efficient (best ROAS, lowest CPA, highest conversion rate, etc.)
3. Spot budget reallocation opportunities
4. Detect any concerning trends or anomalies
5. Provide 3-5 specific, actionable recommendations

Format your response as a JSON array of insight objects:
[
  {
    "type": "opportunity" | "warning" | "trend" | "recommendation",
    "title": "Brief title (max 60 chars)",
    "description": "Clear, specific insight with numbers (max 200 chars)",
    "channels": ["Channel 1", "Channel 2"],
    "metric": "Relevant metric name (optional)",
    "change": percentage_change (optional, can be positive or negative)
  }
]

Focus on insights that help marketers make budget decisions and optimize their campaigns. Be specific with numbers and percentages.`;

    // Call OpenAI API
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a marketing analyst. Always respond with valid JSON arrays. Be concise and specific with insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!openAIResponse.ok) {
      const errorText = await openAIResponse.text();
      console.log("OpenAI API error:", errorText);
      throw new Error("OpenAI API request failed");
    }

    const openAIData = await openAIResponse.json();
    let insights = [];
    
    try {
      const content = openAIData.choices[0].message.content;
      const parsed = JSON.parse(content);
      
      // Handle both array format and object with insights array
      insights = Array.isArray(parsed) ? parsed : (parsed.insights || []);
      
      console.log(`✅ Generated ${insights.length} insights`);
    } catch (parseError) {
      console.log("Error parsing OpenAI response:", parseError);
      // Return empty array on parse error
      insights = [];
    }

    return c.json({ insights });

  } catch (error) {
    console.log("Cross-channel insights error:", error);
    return c.json({ 
      error: "Failed to generate cross-channel insights",
      insights: [] // Return empty insights array so frontend can show fallback
    }, 500);
  }
});

// 📢 SYSTEM NOTIFICATIONS ENDPOINTS - Broadcast notifications to all users

// Create system notification (admin only - password protected)
app.post("/make-server-0115f08a/admin/system-notification", async (c) => {
  try {
    console.log("📢 Admin: Create system notification request");
    
    const { adminPassword, type, message, expiresAt, priority } = await c.req.json();
    
    // Simple password check (in production, use proper auth)
    const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || 'datainsight2026';
    
    if (adminPassword !== ADMIN_PASSWORD) {
      return c.json({ error: "Unauthorized: Invalid admin password" }, 401);
    }
    
    if (!type || !message) {
      return c.json({ error: "Type and message are required" }, 400);
    }
    
    // Generate notification ID
    const timestamp = new Date().toISOString();
    const notificationId = `system_notification_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    
    const notification = {
      id: notificationId,
      type, // 'success' | 'error' | 'info' | 'warning'
      message,
      createdAt: timestamp,
      expiresAt: expiresAt || null, // Optional expiration date
      priority: priority || 'normal', // 'high' | 'normal' | 'low'
      active: true
    };
    
    // Store notification
    await kv.set(notificationId, notification);
    
    console.log(`✅ System notification created: ${notificationId}`);
    
    return c.json({ 
      success: true,
      notification
    });
    
  } catch (error) {
    console.log("Create system notification error:", error);
    return c.json({ error: "Failed to create system notification" }, 500);
  }
});

// Get all active system notifications (public endpoint)
app.get("/make-server-0115f08a/system-notifications", async (c) => {
  try {
    console.log("📢 Fetching system notifications");
    
    // Get all keys with the system_notification prefix
    const allNotifications = await kv.getByPrefix('system_notification_');
    
    if (!allNotifications || allNotifications.length === 0) {
      return c.json({ notifications: [] });
    }
    
    // Return ALL notifications for admin panel (including paused)
    // The frontend will filter based on whether it's the admin panel or user view
    const notifications = allNotifications
      .sort((a: any, b: any) => {
        // Sort by priority (high first) then by creation date (newest first)
        const priorityOrder = { high: 3, normal: 2, low: 1 };
        const priorityDiff = (priorityOrder[b.priority as keyof typeof priorityOrder] || 2) - 
                            (priorityOrder[a.priority as keyof typeof priorityOrder] || 2);
        
        if (priorityDiff !== 0) return priorityDiff;
        
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    
    console.log(`✅ Found ${notifications.length} system notifications`);
    
    return c.json({ notifications });
    
  } catch (error) {
    console.log("Get system notifications error:", error);
    return c.json({ error: "Failed to fetch system notifications" }, 500);
  }
});

// Delete system notification (admin only)
app.delete("/make-server-0115f08a/admin/system-notification/:id", async (c) => {
  try {
    const notificationId = c.req.param('id');
    const { adminPassword } = await c.req.json();
    
    const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || 'datainsight2026';
    
    if (adminPassword !== ADMIN_PASSWORD) {
      return c.json({ error: "Unauthorized: Invalid admin password" }, 401);
    }
    
    await kv.del(notificationId);
    
    console.log(`🗑️ System notification deleted: ${notificationId}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log("Delete system notification error:", error);
    return c.json({ error: "Failed to delete system notification" }, 500);
  }
});

// Pause system notification (admin only) - sets active to false
app.post("/make-server-0115f08a/admin/system-notification/:id/pause", async (c) => {
  try {
    const notificationId = c.req.param('id');
    const { adminPassword } = await c.req.json();
    
    const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || 'datainsight2026';
    
    if (adminPassword !== ADMIN_PASSWORD) {
      return c.json({ error: "Unauthorized: Invalid admin password" }, 401);
    }
    
    // Get existing notification
    const notification = await kv.get(notificationId);
    
    if (!notification) {
      return c.json({ error: "Notification not found" }, 404);
    }
    
    // Update notification to set active = false
    notification.active = false;
    await kv.set(notificationId, notification);
    
    console.log(`⏸️ System notification paused: ${notificationId}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log("Pause system notification error:", error);
    return c.json({ error: "Failed to pause system notification" }, 500);
  }
});

// Expire system notification (admin only) - sets expiresAt to now
app.post("/make-server-0115f08a/admin/system-notification/:id/expire", async (c) => {
  try {
    const notificationId = c.req.param('id');
    const { adminPassword } = await c.req.json();
    
    const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || 'datainsight2026';
    
    if (adminPassword !== ADMIN_PASSWORD) {
      return c.json({ error: "Unauthorized: Invalid admin password" }, 401);
    }
    
    // Get existing notification
    const notification = await kv.get(notificationId);
    
    if (!notification) {
      return c.json({ error: "Notification not found" }, 404);
    }
    
    // Update notification to expire immediately
    notification.expiresAt = new Date().toISOString();
    await kv.set(notificationId, notification);
    
    console.log(`⏰ System notification expired: ${notificationId}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log("Expire system notification error:", error);
    return c.json({ error: "Failed to expire system notification" }, 500);
  }
});

// Activate system notification (admin only) - sets active to true
app.post("/make-server-0115f08a/admin/system-notification/:id/activate", async (c) => {
  try {
    const notificationId = c.req.param('id');
    const { adminPassword } = await c.req.json();
    
    const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || 'datainsight2026';
    
    if (adminPassword !== ADMIN_PASSWORD) {
      return c.json({ error: "Unauthorized: Invalid admin password" }, 401);
    }
    
    // Get existing notification
    const notification = await kv.get(notificationId);
    
    if (!notification) {
      return c.json({ error: "Notification not found" }, 404);
    }
    
    // Update notification to set active = true
    notification.active = true;
    await kv.set(notificationId, notification);
    
    console.log(`▶️ System notification activated: ${notificationId}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log("Activate system notification error:", error);
    return c.json({ error: "Failed to activate system notification" }, 500);
  }
});

// Email preferences endpoints
app.get("/make-server-0115f08a/email-preferences", async (c) => {
  try {
    const userId = c.req.header('X-User-ID') || 'anonymous';
    console.log(`📧 GET email preferences for user: ${userId}`);
    
    const preferences = await kv.get(`email_preferences_${userId}`);
    
    if (!preferences) {
      // Return default preferences
      return c.json({
        preferences: {
          productUpdates: true,
          insightsTips: true,
        }
      });
    }
    
    return c.json({ preferences });
  } catch (error) {
    console.log("Get email preferences error:", error);
    return c.json({ error: "Failed to get email preferences" }, 500);
  }
});

app.post("/make-server-0115f08a/email-preferences", async (c) => {
  try {
    const userId = c.req.header('X-User-ID') || 'anonymous';
    const body = await c.req.json();
    const { preferences } = body;
    
    console.log(`📧 POST email preferences for user: ${userId}`, preferences);
    
    if (!preferences) {
      return c.json({ error: "Preferences are required" }, 400);
    }
    
    // Save preferences to KV store
    await kv.set(`email_preferences_${userId}`, preferences);
    
    // Log unsubscribe if all preferences are false
    const allDisabled = Object.values(preferences).every(val => val === false);
    if (allDisabled) {
      console.log(`🚫 User ${userId} unsubscribed from all emails`);
    }
    
    return c.json({ success: true, preferences });
  } catch (error) {
    console.log("Save email preferences error:", error);
    return c.json({ error: "Failed to save email preferences" }, 500);
  }
});

// 🔗 Save custom slug for dashboard sharing
app.post("/make-server-0115f08a/save-slug", async (c) => {
  try {
    const { analysisId, slug } = await c.req.json();
    
    if (!analysisId || !slug) {
      return c.json({ error: "Missing analysisId or slug" }, 400);
    }

    // Validate slug format (alphanumeric, hyphens, underscores only)
    if (!/^[a-zA-Z0-9_-]+$/.test(slug)) {
      return c.json({ error: "Invalid slug format. Use only letters, numbers, hyphens, and underscores." }, 400);
    }

    // Check if slug is already taken by another analysis
    const existingMapping = await kv.get(`slug:${slug}`);
    if (existingMapping && existingMapping !== analysisId) {
      return c.json({ error: "This link name is already taken. Please choose another." }, 409);
    }

    // Save the slug mapping
    await kv.set(`slug:${slug}`, analysisId);
    // Also save the reverse mapping for easy lookup
    await kv.set(`analysis:${analysisId}:slug`, slug);

    console.log(`✅ Saved slug mapping: ${slug} -> ${analysisId}`);
    
    return c.json({ success: true, slug, analysisId });
  } catch (error) {
    console.log("Save slug error:", error);
    return c.json({ error: "Failed to save slug" }, 500);
  }
});

// 🔗 Get analysis ID from custom slug
app.get("/make-server-0115f08a/get-analysis-from-slug/:slug", async (c) => {
  try {
    const slug = c.req.param('slug');
    
    if (!slug) {
      return c.json({ error: "Missing slug parameter" }, 400);
    }

    const analysisId = await kv.get(`slug:${slug}`);
    
    if (!analysisId) {
      return c.json({ error: "Link not found" }, 404);
    }

    console.log(`✅ Retrieved analysis from slug: ${slug} -> ${analysisId}`);
    
    return c.json({ analysisId, slug });
  } catch (error) {
    console.log("Get analysis from slug error:", error);
    return c.json({ error: "Failed to retrieve analysis" }, 500);
  }
});

// 🔗 Get custom slug from analysis ID (reverse lookup)
app.get("/make-server-0115f08a/get-slug-from-analysis/:analysisId", async (c) => {
  try {
    const analysisId = c.req.param('analysisId');
    
    if (!analysisId) {
      return c.json({ error: "Missing analysisId parameter" }, 400);
    }

    const slug = await kv.get(`analysis:${analysisId}:slug`);
    
    if (!slug) {
      return c.json({ error: "No custom slug found for this analysis" }, 404);
    }

    console.log(`✅ Retrieved slug from analysis: ${analysisId} -> ${slug}`);
    
    return c.json({ analysisId, slug });
  } catch (error) {
    console.log("Get slug from analysis error:", error);
    return c.json({ error: "Failed to retrieve slug" }, 500);
  }
});

// 📧 SEND INVITATION EMAIL - Direct email sending via Resend
app.post("/make-server-0115f08a/send-invitation-email", async (c) => {
  try {
    const { email, shareUrl } = await c.req.json();

    if (!email || !shareUrl) {
      return c.json({ error: "Email and share URL are required" }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: "Invalid email address format" }, 400);
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error("❌ RESEND_API_KEY not configured");
      return c.json({ error: "Email service not configured. Please add RESEND_API_KEY." }, 500);
    }

    console.log(`📧 Sending invitation email to: ${email}`);

    // Send email via Resend API
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "DataInsight <onboarding@resend.dev>", // You can customize this with your verified domain
        to: [email],
        subject: "Join me on DataInsight Dashboard",
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; background-color: #f8fafc; margin: 0; padding: 20px;">
              <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <!-- Header -->
                <div style="background: linear-gradient(to right, #3B82F6, #2563EB); padding: 32px 24px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">DataInsight Dashboard</h1>
                  <p style="color: #BFDBFE; margin: 8px 0 0; font-size: 14px;">You've been invited to collaborate</p>
                </div>
                
                <!-- Content -->
                <div style="padding: 32px 24px;">
                  <p style="margin: 0 0 16px; font-size: 16px;">Hi there!</p>
                  
                  <p style="margin: 0 0 24px; font-size: 16px;">
                    You've been invited to collaborate on a DataInsight dashboard. Join now to access real-time data analytics, AI-powered insights, and collaborative features.
                  </p>
                  
                  <!-- CTA Button -->
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="${shareUrl}" style="display: inline-block; background: linear-gradient(to right, #3B82F6, #2563EB); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      Access Dashboard
                    </a>
                  </div>
                  
                  <p style="margin: 24px 0 0; font-size: 14px; color: #64748b;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${shareUrl}" style="color: #3B82F6; word-break: break-all;">${shareUrl}</a>
                  </p>
                  
                  <!-- Features -->
                  <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e2e8f0;">
                    <h3 style="margin: 0 0 16px; font-size: 16px; font-weight: 600; color: #1e293b;">What you can do:</h3>
                    <ul style="margin: 0; padding-left: 20px; color: #64748b; font-size: 14px;">
                      <li style="margin-bottom: 8px;">View and analyze data in real-time</li>
                      <li style="margin-bottom: 8px;">See live cursors and typing indicators</li>
                      <li style="margin-bottom: 8px;">Collaborate on meeting notes and tasks</li>
                      <li style="margin-bottom: 8px;">Get AI-powered insights</li>
                    </ul>
                  </div>
                </div>
                
                <!-- Footer -->
                <div style="background-color: #f8fafc; padding: 24px; text-align: center; border-top: 1px solid #e2e8f0;">
                  <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                    DataInsight - Transform raw data into actionable business insights
                  </p>
                </div>
              </div>
            </body>
          </html>
        `,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("❌ Resend API error:", result);
      return c.json({ error: "Failed to send email", details: result }, response.status);
    }

    console.log(`✅ Email sent successfully to: ${email}, ID: ${result.id}`);
    
    return c.json({ 
      success: true, 
      message: "Invitation sent successfully",
      emailId: result.id 
    });

  } catch (error) {
    console.error("Send invitation email error:", error);
    return c.json({ error: "Failed to send invitation email" }, 500);
  }
});

// Start the server
Deno.serve(app.fetch);