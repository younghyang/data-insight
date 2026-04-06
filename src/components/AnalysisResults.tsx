import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { 
  Download, 
  RotateCcw, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Target,
  Eye,
  Share
} from 'lucide-react';
import { PerformanceChart } from './PerformanceChart';
import { KPICards } from './KPICards';
import { InsightsPanel } from './InsightsPanel';
import { DataTable } from './DataTable';

interface AnalysisResultsProps {
  fileName: string;
  onStartOver: () => void;
}

export function AnalysisResults({ fileName, onStartOver }: AnalysisResultsProps) {
  // Mock data - in a real app this would come from your analysis
  const analysisDate = new Date().toLocaleDateString();
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <BarChart3 className="h-6 w-6 text-primary" />
              <div>
                <h1 className="text-xl">Analysis Report</h1>
                <p className="text-sm text-muted-foreground">
                  {fileName} • Generated on {analysisDate}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline" size="sm" onClick={onStartOver}>
                <RotateCcw className="h-4 w-4 mr-2" />
                New Analysis
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Executive Summary */}
        <Card className="p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl mb-2">Executive Summary</h2>
              <p className="text-muted-foreground">
                Your data analysis reveals significant insights and opportunities for optimization.
              </p>
            </div>
            <Badge variant="default" className="bg-green-100 text-green-800">
              Analysis Complete
            </Badge>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="font-medium">Data Quality: Excellent</div>
                <div className="text-sm text-muted-foreground">98% complete records</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium">Growth Trend: Positive</div>
                <div className="text-sm text-muted-foreground">+24% vs. previous period</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="font-medium">3 Areas for Improvement</div>
                <div className="text-sm text-muted-foreground">Detailed below</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">Overview</TabsTrigger>
            <TabsTrigger value="insights" className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">Insights</TabsTrigger>
            <TabsTrigger value="recommendations" className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">Recommendations</TabsTrigger>
            <TabsTrigger value="data" className="data-[state=active]:bg-[#3B82F6] data-[state=active]:text-white">Raw Data</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <KPICards />
            <PerformanceChart />
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <InsightsPanel />
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl mb-4">Strategic Recommendations</h3>
              <div className="space-y-6">
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-medium text-green-700 mb-2">High Priority - Quick Win</h4>
                  <p className="mb-2">Optimize your highest-performing campaigns by increasing budget allocation by 25%.</p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Expected Impact:</strong> +15% revenue increase within 30 days
                  </p>
                </div>
                
                <Separator />
                
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-medium text-blue-700 mb-2">Medium Priority - Process Improvement</h4>
                  <p className="mb-2">Implement automated bidding for campaigns with CTR below 2%.</p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Expected Impact:</strong> +8% efficiency improvement within 60 days
                  </p>
                </div>
                
                <Separator />
                
                <div className="border-l-4 border-orange-500 pl-4">
                  <h4 className="font-medium text-orange-700 mb-2">Long-term - Strategic Initiative</h4>
                  <p className="mb-2">Develop new creative variants for underperforming audience segments.</p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Expected Impact:</strong> +20% engagement rates within 90 days
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-6">
            <DataTable />
          </TabsContent>
        </Tabs>

        {/* Call to Action */}
        <Card className="p-6 mt-8 bg-primary text-primary-foreground">
          <div className="text-center">
            <h3 className="text-xl mb-2">Ready to implement these insights?</h3>
            <p className="mb-4 opacity-90">
              Get personalized recommendations and ongoing monitoring with our premium features.
            </p>
            <div className="flex justify-center space-x-4">
              <Button variant="secondary">
                <Target className="h-4 w-4 mr-2" />
                Schedule Consultation
              </Button>
              <Button variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <Eye className="h-4 w-4 mr-2" />
                View Premium Features
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}