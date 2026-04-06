/**
 * 🧠 ONTOLOGY-BASED CSV ANALYZER
 * 
 * Integrates the world-class marketing ontology engine
 * for superior metric detection and classification
 */

import { MarketingIntelligence } from './marketing-dictionary.tsx';

// ===== INLINE ONTOLOGY ENGINE (to avoid import path issues) =====

export interface CanonicalMetric {
  canonical_name: string;
  confidence: number;
  data_type: 'currency' | 'percentage' | 'integer' | 'float' | 'decimal' | 'ratio' | 'identifier' | 'text' | 'date';
  prefer_sum: boolean;
  symbol?: string;
  decimal_places: number;
  category: 'cost' | 'revenue' | 'rate' | 'count' | 'engagement' | 'conversion' | 'label' | 'performance' | 'financial';
  alternate_names: string[];
  description: string;
  platforms?: string[];
}

export interface OntologyResponse {
  detected_source_hints: string[];
  canonical_mapping: Record<string, CanonicalMetric>;
  unrecognized_headers: string[];
}

export interface EnhancedMetricAnalysis {
  originalName: string;
  canonicalName: string;
  confidence: number;
  dataType: string;
  preferSum: boolean;
  symbol?: string;
  decimalPlaces: number;
  category: string;
  alternateName?: string[];
  detectedPlatforms?: string[];
}

export interface OntologyAnalysisResult {
  metrics: Record<string, EnhancedMetricAnalysis>;
  detectedPlatforms: string[];
  unrecognizedColumns: string[];
  confidence: {
    high: string[];  // confidence >= 0.95
    medium: string[]; // 0.85 <= confidence < 0.95
    low: string[];    // confidence < 0.85
  };
}

/**
 * Analyze CSV headers using advanced ontology
 */
export function analyzeHeadersWithOntology(headers: string[]): OntologyAnalysisResult {
  console.log('🧠 Starting ontology-based header analysis...');
  console.log(`📊 Analyzing ${headers.length} headers:`, headers);
  
  // Use the world-class ontology engine
  const ontologyResult: OntologyResponse = MarketingIntelligence.processHeaders(headers);
  
  // Organize results
  const metrics: Record<string, EnhancedMetricAnalysis> = {};
  const confidence = {
    high: [] as string[],
    medium: [] as string[],
    low: [] as string[]
  };
  
  // Process each mapped header
  for (const [originalName, canonicalMetric] of Object.entries(ontologyResult.canonical_mapping)) {
    const analysis: EnhancedMetricAnalysis = {
      originalName,
      canonicalName: canonicalMetric.canonical_name,
      confidence: canonicalMetric.confidence,
      dataType: canonicalMetric.data_type,
      preferSum: canonicalMetric.prefer_sum,
      symbol: canonicalMetric.symbol,
      decimalPlaces: canonicalMetric.decimal_places,
      category: canonicalMetric.category,
      alternateName: canonicalMetric.alternate_names,
      detectedPlatforms: canonicalMetric.platforms
    };
    
    metrics[originalName] = analysis;
    
    // Classify by confidence
    if (canonicalMetric.confidence >= 0.95) {
      confidence.high.push(originalName);
    } else if (canonicalMetric.confidence >= 0.85) {
      confidence.medium.push(originalName);
    } else {
      confidence.low.push(originalName);
    }
    
    console.log(`✅ Mapped: "${originalName}" → ${canonicalMetric.canonical_name} (confidence: ${(canonicalMetric.confidence * 100).toFixed(0)}%)`);
  }
  
  // Log unrecognized headers
  if (ontologyResult.unrecognized_headers.length > 0) {
    console.log(`⚠️ Unrecognized headers (${ontologyResult.unrecognized_headers.length}):`, ontologyResult.unrecognized_headers);
    
    // Fallback to legacy dictionary for unrecognized headers
    for (const header of ontologyResult.unrecognized_headers) {
      const legacyMatch = MarketingIntelligence.detectTerm(header);
      if (legacyMatch) {
        console.log(`🔄 Legacy fallback matched: "${header}" → ${legacyMatch.term}`);
        metrics[header] = {
          originalName: header,
          canonicalName: legacyMatch.term,
          confidence: 0.75, // Lower confidence for legacy matches
          dataType: legacyMatch.dataType,
          preferSum: legacyMatch.preferSum,
          symbol: legacyMatch.symbol,
          decimalPlaces: legacyMatch.decimalPlaces || 2,
          category: legacyMatch.category,
          alternateName: legacyMatch.aliases
        };
        confidence.low.push(header);
      }
    }
  }
  
  const result: OntologyAnalysisResult = {
    metrics,
    detectedPlatforms: ontologyResult.detected_source_hints,
    unrecognizedColumns: ontologyResult.unrecognized_headers.filter(h => !metrics[h]),
    confidence
  };
  
  console.log(`✅ Ontology analysis complete:`);
  console.log(`   - High confidence: ${confidence.high.length} metrics`);
  console.log(`   - Medium confidence: ${confidence.medium.length} metrics`);
  console.log(`   - Low confidence: ${confidence.low.length} metrics`);
  console.log(`   - Unrecognized: ${result.unrecognizedColumns.length} columns`);
  console.log(`   - Detected platforms: ${result.detectedPlatforms.join(', ') || 'None'}`);
  
  return result;
}

/**
 * Convert ontology metric to legacy format for compatibility
 */
export function convertToLegacyFormat(metric: EnhancedMetricAnalysis) {
  return {
    term: metric.canonicalName,
    aliases: metric.alternateName || [],
    category: metric.category as any,
    dataType: metric.dataType as any,
    preferSum: metric.preferSum,
    symbol: metric.symbol,
    decimalPlaces: metric.decimalPlaces,
    description: `${metric.canonicalName} (detected with ${(metric.confidence * 100).toFixed(0)}% confidence)`,
    platform: metric.detectedPlatforms?.join(', ')
  };
}

/**
 * Check if column should be included in charts
 */
export function isChartSuitableOntology(columnName: string, metric?: EnhancedMetricAnalysis): boolean {
  // If we have ontology data, use it
  if (metric) {
    // Exclude identifiers and labels
    if (metric.category === 'label' || metric.dataType === 'identifier' || metric.dataType === 'text') {
      console.log(`❌ CHART EXCLUSION (ontology): "${columnName}" excluded (${metric.category}/${metric.dataType})`);
      return false;
    }
    
    // Include performance metrics
    if (['cost', 'revenue', 'rate', 'count', 'engagement', 'conversion', 'performance', 'financial'].includes(metric.category)) {
      console.log(`✅ CHART INCLUSION (ontology): "${columnName}" suitable (${metric.category})`);
      return true;
    }
  }
  
  // Fallback to legacy detection
  return MarketingIntelligence.isChartSuitable(columnName);
}

export default {
  analyzeHeadersWithOntology,
  convertToLegacyFormat,
  isChartSuitableOntology
};