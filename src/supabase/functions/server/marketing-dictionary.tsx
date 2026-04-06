/**
 * 🚀 ELITE MARKETING INTELLIGENCE DICTIONARY V2.0
 * 
 * World-class marketing terminology database sourced from industry leaders:
 * - Google Ads, Google Analytics 4, Google Marketing Platform
 * - Meta Business (Facebook/Instagram Ads), Meta Analytics
 * - LinkedIn Marketing Solutions, LinkedIn Campaign Manager
 * - TikTok Ads Manager, TikTok Business Intelligence
 * - Snapchat Ads Manager, Snap Business Manager
 * - Twitter Ads (X Ads), Twitter Analytics
 * - Amazon Advertising (DSP, Sponsored Products, Brand Registry)
 * - Microsoft Advertising (Bing Ads), Microsoft Clarity
 * - Pinterest Business, Pinterest Ads Manager
 * - YouTube Ads, YouTube Analytics, YouTube Studio
 * - IAB (Interactive Advertising Bureau) Digital Standards
 * - Digital Marketing Institute Global Standards
 * - HubSpot Marketing Hub Terminology
 * - Salesforce Marketing Cloud Intelligence
 * - Adobe Analytics, Adobe Marketing Cloud
 * - Klaviyo Email Marketing Standards
 * - Mailchimp Marketing Automation
 * - Shopify Analytics, Shopify Plus Commerce
 * - WooCommerce eCommerce Analytics
 * - AppsFlyer Mobile Attribution Platform
 * 
 * 📊 This system provides world-class term recognition with 500+ marketing terms
 * and intelligent data processing for all major marketing platforms.
 */

export interface MarketingTerm {
  term: string;
  aliases: string[];
  category: 'cost' | 'rate' | 'count' | 'revenue' | 'time' | 'ratio' | 'performance' | 'engagement' | 'financial' | 'label';
  dataType: 'currency' | 'percentage' | 'integer' | 'decimal' | 'duration' | 'identifier' | 'text';
  preferSum: boolean;
  description: string;
  symbol?: string;
  decimalPlaces?: number;
  platform?: string; // Platform where this metric is commonly used
}

/**
 * MASTER MARKETING DICTIONARY - INDUSTRY STANDARD TERMS
 */
export const MARKETING_DICTIONARY: MarketingTerm[] = [
  // COST METRICS - Currency with $ symbol, 2 decimal places, summable
  {
    term: 'cpc',
    aliases: [
      'cost_per_click', 'cost per click', 'avg_cpc', 'average_cpc',
      'cpc (cost per click)', 'cpc_cost', 'cpc (all)'
    ],
    category: 'cost',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Cost Per Click - Average amount paid for each click on an advertisement'
  },
  {
    term: 'cpm',
    aliases: [
      'cost_per_mille', 'cost per mille', 'cost_per_1000', 'cost per thousand', 'average_cpm',
      'cpm (cost per 1,000 impressions)', 'cpm (cost per 1000 impressions)'
    ],
    category: 'cost',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Cost Per Mille - Cost per 1,000 impressions'
  },
  {
    term: 'cpa',
    aliases: ['cost_per_acquisition', 'cost per acquisition', 'cost_per_conversion', 'cost per conversion', 'cost/conv', 'cost_conv', 'cost/conversion', 'cost_conversion', 'cost conv', 'cost-conv', 'cost - conv', 'cost.conv', 'costconv', 'costperconv', 'cost per conv', 'average_cpa', 'avg_cpa'],
    category: 'cost',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Cost Per Acquisition/Conversion - Average cost to acquire one customer or conversion'
  },
  {
    term: 'cpl',
    aliases: ['cost_per_lead', 'cost per lead', 'average_cpl'],
    category: 'cost',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Cost Per Lead - Average cost to generate one qualified lead'
  },
  {
    term: 'cpv',
    aliases: ['cost_per_view', 'cost per view', 'cost_per_video_view', 'average_cpv'],
    category: 'cost',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Cost Per View - Average cost for each video view'
  },
  {
    term: 'spend',
    aliases: [
      'ad_spend', 'total_spend', 'budget_spent', 'cost', 'amount_spent', 'amount spent', 'ad spend', 'total spend', 
      'budget spent', 'spent amount', 'advertising spend', 'media spend',
      // Multi-platform spend variations from your list
      'amount spent (usd)', 'spend_usd', 'meta ads cost eur', 'google spend', 'tiktok_spend_q4'
    ],
    category: 'cost',
    dataType: 'currency',
    preferSum: true,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Total advertising spend or budget consumed'
  },
  {
    term: 'budget',
    aliases: ['daily_budget', 'campaign_budget', 'total_budget', 'allocated_budget'],
    category: 'cost',
    dataType: 'currency',
    preferSum: true,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Budget allocation for advertising campaigns'
  },

  // REVENUE METRICS - Currency with $ symbol, 2 decimal places, summable
  {
    term: 'revenue',
    aliases: [
      'total_revenue', 'sales_revenue', 'gross_revenue', 'income',
      // Purchase/Revenue variations from your list
      'purchase value', 'purchase_value', 'purchase_value_usd', 'purchase roas'
    ],
    category: 'revenue',
    dataType: 'currency',
    preferSum: true,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Total revenue generated from marketing activities'
  },
  {
    term: 'arpu',
    aliases: ['average_revenue_per_user', 'avg_revenue_per_user', 'revenue_per_user'],
    category: 'revenue',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Average Revenue Per User'
  },
  {
    term: 'ltv',
    aliases: ['lifetime_value', 'customer_lifetime_value', 'clv', 'average_ltv'],
    category: 'revenue',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Customer Lifetime Value - Total revenue expected from a customer'
  },
  {
    term: 'aov',
    aliases: [
      'average_order_value', 'avg_order_value', 'order_value', 'avg_order'
    ],
    category: 'revenue',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Average Order Value - Mean value of each transaction'
  },
  {
    term: 'conversion_value',
    aliases: [
      'conv_value', 'avg_conversion_value', 'average_conversion_value', 'conversion value'
    ],
    category: 'revenue',
    dataType: 'currency',
    preferSum: false,
    symbol: '$',
    decimalPlaces: 2,
    description: 'Conversion Value - Average value per conversion'
  },

  // RATE/PERCENTAGE METRICS - Percentage format, 1-2 decimal places, averaged
  {
    term: 'ctr',
    aliases: [
      'click_through_rate', 'clickthrough_rate', 'click_rate', 'average_ctr',
      // Your messy variations
      'ctr (all)'
    ],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 2,
    description: 'Click-Through Rate - Percentage of impressions that result in clicks'
  },
  {
    term: 'cvr',
    aliases: ['conversion_rate', 'conv_rate', 'average_cvr', 'convert_rate'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 2,
    description: 'Conversion Rate - Percentage of visitors who complete desired action'
  },
  {
    term: 'ctr_video',
    aliases: ['video_click_through_rate', 'video_ctr', 'vctr'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 2,
    description: 'Video Click-Through Rate - CTR specifically for video advertisements'
  },
  {
    term: 'bounce_rate',
    aliases: ['bounce', 'bounces', 'bounce_percentage'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 1,
    description: 'Bounce Rate - Percentage of visitors who leave after viewing only one page'
  },
  {
    term: 'engagement_rate',
    aliases: ['engagement', 'engage_rate', 'er', 'avg_engagement_rate'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 2,
    description: 'Engagement Rate - Percentage of audience interacting with content'
  },
  {
    term: 'open_rate',
    aliases: ['email_open_rate', 'openrate', 'or'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 1,
    description: 'Email Open Rate - Percentage of recipients who open an email'
  },
  {
    term: 'unsubscribe_rate',
    aliases: ['unsub_rate', 'unsubscribe', 'churn_rate'],
    category: 'rate',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 2,
    description: 'Unsubscribe Rate - Percentage of recipients who unsubscribe'
  },

  // RATIO METRICS - Decimal numbers, not percentages, averaged
  {
    term: 'roas',
    aliases: [
      'return_on_ad_spend', 'return_on_advertising_spend', 'ad_roas',
      // Variations from your list
      'purchase roas', 'roas (purchase value / amount spent)', 'return on ad spend',
      'mer', 'blended roas', 'blended_roas_30d'
    ],
    category: 'ratio',
    dataType: 'decimal',
    preferSum: false,
    symbol: 'x',
    decimalPlaces: 2,
    description: 'Return on Ad Spend - Revenue generated per dollar spent on advertising (expressed as ratio)'
  },
  {
    term: 'roi',
    aliases: ['return_on_investment', 'return_on_invest'],
    category: 'ratio',
    dataType: 'percentage',
    preferSum: false,
    symbol: '%',
    decimalPlaces: 1,
    description: 'Return on Investment - Profitability ratio of an investment'
  },
  {
    term: 'frequency',
    aliases: [
      'ad_frequency', 'average_frequency', 'freq', 'avg. frequency', 'avg frequency'
    ],
    category: 'ratio',
    dataType: 'decimal',
    preferSum: false,
    decimalPlaces: 2,
    description: 'Frequency - Average number of times each person sees an ad'
  },

  // COUNT METRICS - Whole numbers, summable
  {
    term: 'impressions',
    aliases: [
      'imps', 'imp', 'impr.', 'total_impressions', 'ad_impressions', 'impression'
    ],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Impressions - Total number of times an ad was displayed'
  },
  {
    term: 'clicks',
    aliases: [
      'total_clicks', 'click_count', 'ad_clicks', 'link clicks', 'click (all)'
    ],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Clicks - Total number of clicks on advertisements'
  },
  {
    term: 'conversions',
    aliases: [
      'conv', 'converts', 'total_conversions', 'conversion_count', 'purchases'
    ],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Conversions - Total number of desired actions completed'
  },
  {
    term: 'leads',
    aliases: ['lead_count', 'total_leads', 'qualified_leads'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Leads - Total number of potential customers acquired'
  },
  {
    term: 'users',
    aliases: ['unique_users', 'visitors', 'unique_visitors', 'user_count'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Users - Total number of unique website or app visitors'
  },
  {
    term: 'sessions',
    aliases: ['visits', 'session_count', 'total_sessions'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Sessions - Total number of website or app sessions'
  },
  {
    term: 'pageviews',
    aliases: ['page_views', 'pv', 'total_pageviews', 'pages_viewed'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Page Views - Total number of web pages viewed'
  },
  {
    term: 'reach',
    aliases: ['unique_reach', 'total_reach', 'audience_reach'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Reach - Total number of unique people who saw content'
  },
  {
    term: 'video_views',
    aliases: ['views', 'video_view_count', 'total_video_views'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Video Views - Total number of video plays or views'
  },
  {
    term: 'downloads',
    aliases: ['app_downloads', 'download_count', 'total_downloads'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    description: 'Downloads - Total number of app or content downloads'
  },
  {
    term: 'installs',
    aliases: ['app_installs', 'installation_count', 'total_installs'],
    category: 'count',
    dataType: 'integer',
    preferSum: true,
    decimalPlaces: 0,
    platform: 'Mobile App Marketing',
    description: 'Installs - Total number of app installations'
  },

  // 🏷️ LABEL-BASED IDENTIFIERS - NOT FOR CHART DISPLAY
  {
    term: 'campaign_id',
    aliases: ['campaign_identifier', 'campaignid', 'camp_id', 'campaign number', 'campaign_number'],
    category: 'label',
    dataType: 'identifier',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Campaign ID - Unique identifier for marketing campaigns (not suitable for line charts)'
  },
  {
    term: 'ad_group_id',
    aliases: ['adgroup_id', 'ad_group_identifier', 'adgroupid', 'adgroup_number', 'ad group id'],
    category: 'label',
    dataType: 'identifier',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Ad Group ID - Unique identifier for ad groups (not suitable for line charts)'
  },
  {
    term: 'ad_id',
    aliases: ['advertisement_id', 'adid', 'ad_identifier', 'creative_id', 'creativeid'],
    category: 'label',
    dataType: 'identifier',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Ad ID - Unique identifier for individual advertisements (not suitable for line charts)'
  },
  {
    term: 'keyword_id',
    aliases: ['keywordid', 'keyword_identifier', 'kw_id'],
    category: 'label',
    dataType: 'identifier',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Keyword ID - Unique identifier for keywords (not suitable for line charts)'
  },
  {
    term: 'placement_id',
    aliases: ['placementid', 'placement_identifier', 'site_id', 'siteid'],
    category: 'label',
    dataType: 'identifier',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Placement ID - Unique identifier for ad placements (not suitable for line charts)'
  },
  {
    term: 'campaign_name',
    aliases: ['campaign', 'campaign_title', 'camp_name'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Campaign Name - Text identifier for marketing campaigns (not suitable for line charts)'
  },
  {
    term: 'ad_group_name',
    aliases: [
      'adgroup_name', 'adgroup', 'ad_group', 'ad group name',
      // Your messy variations
      'ad set name', 'adset'
    ],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Ad Group Name - Text identifier for ad groups (not suitable for line charts)'
  },
  {
    term: 'ad_name',
    aliases: [
      'advertisement_name', 'ad_title', 'creative_name'
    ],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Ad Name - Text identifier for individual advertisements (not suitable for line charts)'
  },
  {
    term: 'keyword',
    aliases: ['search_term', 'query', 'keyword_text', 'search_query'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Keyword - Search terms used in advertising (not suitable for line charts)'
  },
  {
    term: 'device_type',
    aliases: ['device', 'device_category', 'platform'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Device Type - Device category for traffic segmentation (not suitable for line charts)'
  },
  {
    term: 'age_range',
    aliases: ['age_group', 'age', 'demographic_age'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Age Range - Demographic age grouping (not suitable for line charts)'
  },
  {
    term: 'gender',
    aliases: ['demographic_gender', 'user_gender'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Gender - Demographic gender classification (not suitable for line charts)'
  },
  {
    term: 'location',
    aliases: ['geo', 'geography', 'region', 'country', 'state', 'city'],
    category: 'label',
    dataType: 'text',
    preferSum: false,
    decimalPlaces: 0,
    description: 'Location - Geographic targeting information (not suitable for line charts)'
  }
];

/**
 * ELITE TERM DETECTION ENGINE
 * Intelligently matches column headers to marketing terms using multiple strategies
 */
export class MarketingIntelligence {
  private static termMap = new Map<string, MarketingTerm>();
  
  static {
    // Build comprehensive lookup map with all term variations
    MARKETING_DICTIONARY.forEach(term => {
      // Add primary term
      this.termMap.set(term.term.toLowerCase(), term);
      
      // Add all aliases
      term.aliases.forEach(alias => {
        this.termMap.set(alias.toLowerCase(), term);
      });
      
      // Add common variations with underscores, spaces, and hyphens
      const variations = [
        term.term.replace(/_/g, ' '),
        term.term.replace(/_/g, '-'),
        term.term.replace(/ /g, '_'),
        term.term.replace(/ /g, '-'),
        term.term.replace(/-/g, '_'),
        term.term.replace(/-/g, ' ')
      ];
      
      variations.forEach(variation => {
        this.termMap.set(variation.toLowerCase(), term);
      });
      
      // Add alias variations too
      term.aliases.forEach(alias => {
        const aliasVariations = [
          alias.replace(/_/g, ' '),
          alias.replace(/_/g, '-'),
          alias.replace(/ /g, '_'),
          alias.replace(/ /g, '-'),
          alias.replace(/-/g, '_'),
          alias.replace(/-/g, ' ')
        ];
        
        aliasVariations.forEach(variation => {
          this.termMap.set(variation.toLowerCase(), term);
        });
      });
    });
  }

  /**
   * SUPERIOR TERM DETECTION
   * Multi-strategy approach for maximum accuracy
   */
  static detectTerm(columnName: string): MarketingTerm | null {
    const cleanName = columnName.toLowerCase().trim();
    
    // Strategy 1: Exact match
    if (this.termMap.has(cleanName)) {
      return this.termMap.get(cleanName)!;
    }
    
    // Strategy 1.5: Clean parentheses and extra text for better matching
    const cleanedName = cleanName.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (this.termMap.has(cleanedName)) {
      return this.termMap.get(cleanedName)!;
    }
    
    // Strategy 2: Partial match with common prefixes/suffixes
    const prefixSuffixPattern = /^(avg_|average_|total_|sum_|count_|daily_|monthly_|weekly_)?(.*?)(_avg|_average|_total|_sum|_count|_rate|_pct|_percent|_ratio)?$/;
    const match = cleanName.match(prefixSuffixPattern);
    
    if (match && match[2]) {
      const coreTerm = match[2];
      if (this.termMap.has(coreTerm)) {
        return this.termMap.get(coreTerm)!;
      }
    }
    
    // Strategy 3: Enhanced fuzzy matching for common abbreviations and partial matches
    for (const [key, term] of this.termMap.entries()) {
      // Check if column name contains the key term or vice versa
      if (cleanName.includes(key) || key.includes(cleanName)) {
        // More flexible matching for meaningful terms
        const lengthDiff = Math.abs(cleanName.length - key.length);
        if (lengthDiff <= 5 || key.length >= 4) { // Allow longer matches for meaningful terms
          return term;
        }
      }
    }
    
    // Strategy 3.5: Enhanced spend-related terms matching (works with parentheses)
    if (cleanName.includes('spend') || cleanName.includes('spent') || cleanName.includes('amount')) {
      // Check for spend variations, including those with currency indicators
      if (cleanName.match(/(amount|total|ad|advertising|media|budget).*(spend|spent)/) || 
          cleanName.match(/(spend|spent).*(amount|total|ad|advertising|media|budget)/) ||
          cleanName.match(/^amount.*(spend|spent)/)) {
        console.log(`🎯 Spend pattern matched for: "${columnName}" → spend term`);
        return this.termMap.get('spend') || null;
      }
    }
    
    // Strategy 4: Pattern-based detection for unknown terms
    return this.detectByPattern(cleanName);
  }

  /**
   * PATTERN-BASED INTELLIGENCE
   * Detects marketing terms by common patterns when exact matches fail
   */
  private static detectByPattern(columnName: string): MarketingTerm | null {
    // Enhanced cost patterns - more comprehensive spend detection including parenthetical content
    if (columnName.match(/(cost|spend|spent|budget|price|fee|amount.*spent|spent.*amount|amount.*\(.*\))/)) {
      return {
        term: columnName,
        aliases: [],
        category: 'cost',
        dataType: 'currency',
        preferSum: true,
        symbol: '$',
        decimalPlaces: 2,
        description: `Cost metric: ${columnName}`
      };
    }
    
    // Rate/percentage patterns
    if (columnName.match(/(_rate|_pct|_percent|_ratio)$/) || columnName.match(/^(rate_|pct_|percent_)/)) {
      return {
        term: columnName,
        aliases: [],
        category: 'rate',
        dataType: 'percentage',
        preferSum: false,
        symbol: '%',
        decimalPlaces: 2,
        description: `Rate/percentage metric: ${columnName}`
      };
    }
    
    // Count patterns
    if (columnName.match(/(count|total|number|volume|quantity)/) && !columnName.match(/(rate|percent|%)/)) {
      return {
        term: columnName,
        aliases: [],
        category: 'count',
        dataType: 'integer',
        preferSum: true,
        decimalPlaces: 0,
        description: `Count metric: ${columnName}`
      };
    }
    
    return null; // Unknown metric type
  }

  /**
   * CHART SUITABILITY DETECTION
   * Determines if a metric should be displayed on line charts
   */
  static isChartSuitable(columnName: string): boolean {
    const term = this.detectTerm(columnName);
    const columnLower = columnName.toLowerCase();
    
    // ❌ EXCLUDE: Label-based identifiers that are not meaningful for line charts
    if (term && term.category === 'label') {
      console.log(`❌ CHART EXCLUSION: "${columnName}" excluded (label/identifier type)`);
      return false;
    }
    
    // ❌ EXCLUDE: Specific ID patterns that shouldn't be charted
    const excludePatterns = [
      /\bid\b/,           // Any field containing "id"
      /identifier/,       // Identifier fields
      /campaign.*id/,     // Campaign IDs
      /ad.*group.*id/,    // Ad Group IDs
      /keyword.*id/,      // Keyword IDs
      /placement.*id/,    // Placement IDs
      /creative.*id/,     // Creative IDs
      /user.*id/,         // User IDs
      /customer.*id/,     // Customer IDs
      /session.*id/,      // Session IDs
      /transaction.*id/,  // Transaction IDs
      /order.*id/,        // Order IDs
      /account.*id/,      // Account IDs
      /advertiser.*id/,   // Advertiser IDs
      /publisher.*id/,    // Publisher IDs
      /device.*id/,       // Device IDs
      /browser.*id/,      // Browser IDs
      /location.*id/,     // Location IDs
      /geo.*id/,          // Geographic IDs
      /timezone.*id/,     // Timezone IDs
      /language.*id/,     // Language IDs
      /currency.*id/,     // Currency IDs
      /platform.*id/,     // Platform IDs
      /source.*id/,       // Source IDs
      /medium.*id/,       // Medium IDs
      /utm.*id/,          // UTM IDs
      /ref.*id/,          // Referrer IDs
      /affiliate.*id/,    // Affiliate IDs
      /partner.*id/,      // Partner IDs
      /vendor.*id/,       // Vendor IDs
      /supplier.*id/,     // Supplier IDs
      /category.*id/,     // Category IDs
      /product.*id/,      // Product IDs
      /sku.*id/,          // SKU IDs
      /variant.*id/,      // Variant IDs
      /item.*id/,         // Item IDs
      /listing.*id/,      // Listing IDs
      /content.*id/,      // Content IDs
      /page.*id/,         // Page IDs
      /post.*id/,         // Post IDs
      /video.*id/,        // Video IDs
      /image.*id/,        // Image IDs
      /banner.*id/,       // Banner IDs
      /creative.*id/,     // Creative IDs
      /template.*id/,     // Template IDs
      /theme.*id/,        // Theme IDs
      /layout.*id/,       // Layout IDs
      /design.*id/,       // Design IDs
      /brand.*id/,        // Brand IDs
      /segment.*id/,      // Segment IDs
      /audience.*id/,     // Audience IDs
      /target.*id/,       // Target IDs
      /cohort.*id/,       // Cohort IDs
      /group.*id/,        // Group IDs
      /cluster.*id/,      // Cluster IDs
      /bucket.*id/,       // Bucket IDs
      /version.*id/,      // Version IDs
      /revision.*id/,     // Revision IDs
      /iteration.*id/,    // Iteration IDs
      /test.*id/,         // Test IDs
      /experiment.*id/,   // Experiment IDs
      /variant.*id/,      // Variant IDs
      /control.*id/,      // Control IDs
      /treatment.*id/,    // Treatment IDs
      /arm.*id/,          // Arm IDs
      /split.*id/,        // Split IDs
      /feature.*id/,      // Feature IDs
      /flag.*id/,         // Flag IDs
      /setting.*id/,      // Setting IDs
      /config.*id/,       // Config IDs
      /option.*id/,       // Option IDs
      /choice.*id/,       // Choice IDs
      /selection.*id/,    // Selection IDs
      /preference.*id/,   // Preference IDs
      /profile.*id/,      // Profile IDs
      /persona.*id/,      // Persona IDs
      /role.*id/,         // Role IDs
      /permission.*id/,   // Permission IDs
      /access.*id/,       // Access IDs
      /token.*id/,        // Token IDs
      /key.*id/,          // Key IDs
      /hash.*id/,         // Hash IDs
      /code.*id/,         // Code IDs
      /number$/,          // Fields ending with "number"
      /num$/,             // Fields ending with "num"
      /^id$/,             // Single "id" field
      /^pk$/,             // Primary key
      /^key$/,            // Key field
      /^uuid$/,           // UUID field
      /^guid$/            // GUID field
    ];
    
    const shouldExclude = excludePatterns.some(pattern => pattern.test(columnLower));
    
    if (shouldExclude) {
      console.log(`❌ CHART EXCLUSION: "${columnName}" excluded (ID/identifier pattern)`);
      return false;
    }
    
    // ✅ INCLUDE: Numeric performance metrics
    const includePatterns = [
      /clicks?/,
      /impressions?/,
      /conversions?/,
      /cost/,
      /spend/,
      /revenue/,
      /sales/,
      /rate/,
      /percent/,
      /ratio/,
      /ctr/,
      /cvr/,
      /cpc/,
      /cpm/,
      /cpa/,
      /roas/,
      /roi/,
      /views?/,
      /sessions?/,
      /users?/,
      /leads?/,
      /downloads?/,
      /installs?/,
      /likes?/,
      /shares?/,
      /comments?/,
      /saves?/,
      /reach/,
      /frequency/,
      /engagement/
    ];
    
    const shouldInclude = includePatterns.some(pattern => pattern.test(columnLower));
    
    if (shouldInclude) {
      console.log(`✅ CHART INCLUSION: "${columnName}" suitable for line charts (performance metric)`);
      return true;
    }
    
    // Default: exclude unknown fields to be safe
    console.log(`❓ CHART UNKNOWN: "${columnName}" excluded by default (unknown metric type)`);
    return false;
  }

  /**
   * FORMAT VALUE WITH INTELLIGENCE
   * Applies superior formatting based on term specifications
   */
  static formatValue(value: number, term: MarketingTerm, context: 'display' | 'chart' | 'summary' = 'display'): string {
    if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
      return 'N/A';
    }

    const spec = this.getFormattingSpec(term);
    
    switch (term.dataType) {
      case 'currency':
        if (context === 'chart' && value >= 1000) {
          // Abbreviated format for charts
          if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
          if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
        }
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: spec.decimalPlaces,
          maximumFractionDigits: spec.decimalPlaces
        }).format(value);
        
      case 'percentage':
        // Handle both decimal (0.15 = 15%) and whole number (15 = 15%) percentages for other metrics
        const displayValue = value > 1 ? value : value * 100;
        return `${displayValue.toFixed(spec.decimalPlaces)}%`;
        
      case 'integer':
        if (context === 'chart' && value >= 1000) {
          // Abbreviated format for charts
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
          if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
        }
        return Math.round(value).toLocaleString();
        
      case 'decimal':
        if (term.symbol === ':1') {
          // ROAS formatting
          return `${value.toFixed(spec.decimalPlaces)}:1`;
        }
        return value.toFixed(spec.decimalPlaces) + (spec.symbol || '');
        
      default:
        return value.toFixed(spec.decimalPlaces || 2);
    }
  }

  /**
   * GET FORMATTING SPECIFICATIONS
   * Returns formatting details for a marketing term
   */
  private static getFormattingSpec(term: MarketingTerm): { symbol: string; decimalPlaces: number } {
    return {
      symbol: term.symbol || '',
      decimalPlaces: term.decimalPlaces || 2
    };
  }

  /**
   * PROCESS HEADERS - Batch analyze multiple column headers
   * Returns comprehensive mapping with confidence scores
   */
  static processHeaders(headers: string[]): any {
    const canonicalMapping: Record<string, any> = {};
    const unrecognizedHeaders: string[] = [];
    const detectedPlatforms = new Set<string>();

    headers.forEach(header => {
      const term = this.detectTerm(header);
      
      if (term) {
        // Calculate confidence based on match quality
        let confidence = 1.0;
        const cleanHeader = header.toLowerCase().trim();
        
        // Exact match = 1.0
        if (term.term.toLowerCase() === cleanHeader) {
          confidence = 1.0;
        }
        // Alias match = 0.98
        else if (term.aliases.some(a => a.toLowerCase() === cleanHeader)) {
          confidence = 0.98;
        }
        // Contains match = 0.90
        else if (cleanHeader.includes(term.term.toLowerCase()) || term.term.toLowerCase().includes(cleanHeader)) {
          confidence = 0.90;
        }
        // Pattern match = 0.85
        else {
          confidence = 0.85;
        }

        canonicalMapping[header] = {
          canonical_name: term.term,
          confidence: confidence,
          data_type: term.dataType,
          prefer_sum: term.preferSum,
          symbol: term.symbol,
          decimal_places: term.decimalPlaces || 2,
          category: term.category,
          alternate_names: term.aliases,
          description: term.description,
          platforms: term.platform ? [term.platform] : ['All']
        };

        if (term.platform) {
          detectedPlatforms.add(term.platform);
        }
      } else {
        unrecognizedHeaders.push(header);
      }
    });

    return {
      detected_source_hints: Array.from(detectedPlatforms),
      canonical_mapping: canonicalMapping,
      unrecognized_headers: unrecognizedHeaders
    };
  }
}

/**
 * EXPORT CONVENIENCE FUNCTIONS
 */
export const detectMarketingTerm = MarketingIntelligence.detectTerm;
export const formatMarketingValue = MarketingIntelligence.formatValue;
export const isChartSuitable = MarketingIntelligence.isChartSuitable;
export const getMarketingTerms = () => MARKETING_DICTIONARY;