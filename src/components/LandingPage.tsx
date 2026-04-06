import React, { useState } from 'react';
import { Upload, TrendingUp, Target, ArrowRight, CheckCircle2, Sparkles, Zap, BarChart3, Eye, Share2, Mail, CheckSquare } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'motion/react';

interface LandingPageProps {
  onGetStarted: () => void;
  onViewSample: () => void;
  onViewDesigns?: () => void;
  onPrivacyPolicy?: () => void;
  onTermsOfService?: () => void;
  onSettings?: () => void;
}

export function LandingPage({ onGetStarted, onViewSample, onViewDesigns, onPrivacyPolicy, onTermsOfService, onSettings }: LandingPageProps) {
  // SIMPLIFIED: No sign-in modal on homepage - just navigate to upload page
  // The upload page will handle authentication if needed
  const handleAnalyzeDataClick = () => {
    console.log('🚀 Navigating to upload page...');
    onGetStarted();
  };

  return (
    <div className="min-h-screen">
      {/* Header + Hero Combined Section - Clean Modern Theme */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30">
        {/* Animated Gradient Orbs - Reduced on mobile for performance */}
        <div className="hidden md:block absolute top-20 right-10 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="hidden md:block absolute bottom-20 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-purple-400/15 to-pink-400/15 rounded-full blur-3xl"></div>
        <div className="hidden md:block absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-gradient-to-br from-lime-400/10 to-blue-400/10 rounded-full blur-3xl"></div>
        
        {/* Floating Geometric Shapes - Hidden on mobile */}
        <div className="hidden lg:block absolute top-40 left-20 w-20 h-20 border-2 border-blue-300/30 rounded-lg rotate-12 animate-pulse"></div>
        <div className="hidden lg:block absolute top-60 right-32 w-16 h-16 border-2 border-purple-300/30 rounded-full"></div>
        <div className="hidden lg:block absolute bottom-40 right-20 w-24 h-24 border-2 border-lime-300/30 rounded-lg -rotate-12"></div>

        {/* Content Container */}
        <div className="relative z-10">
          {/* Header - Mobile Optimized */}
          <header className="border-b border-slate-200/50 bg-white/60 backdrop-blur-md">
            <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2 cursor-pointer">
                <div className="relative">
                  <BarChart3 className="h-6 w-6 md:h-8 md:w-8 text-primary" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 md:w-3 md:h-3 bg-lime-400 rounded-full animate-pulse"></div>
                </div>
                <span className="text-lg md:text-xl font-semibold text-[#3B82F6]">DataInsight</span>
              </div>
              <div className="flex items-center gap-2 md:gap-4">
                <Button 
                  variant="ghost"
                  onClick={() => {
                    window.history.pushState({}, '', '/how-it-works');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }}
                  className="text-slate-600 hover:text-slate-900 text-xs sm:text-sm md:text-base px-2 sm:px-3 md:px-4"
                  size="sm"
                >
                  How It Works
                </Button>
                <Button 
                  onClick={onGetStarted} 
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-xs sm:text-sm md:text-base px-3 py-2 sm:px-4 md:px-6"
                  size="sm"
                >
                  Get Started
                </Button>
              </div>
            </div>
          </header>

          {/* Hero Section - Mobile Optimized */}
          <section className="py-12 md:py-16 lg:py-20 px-4">
            <div className="container mx-auto text-center max-w-4xl">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl mb-4 md:mb-6 leading-tight">
                Meeting starts in <span className="text-primary relative inline-block">
                  5?
                  <svg className="absolute -bottom-1 md:-bottom-2 left-0 w-full" height="12" viewBox="0 0 100 12" preserveAspectRatio="none">
                    <path d="M0,7 Q25,2 50,7 T100,7" stroke="#3B82F6" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  </svg>
                </span><br />
                You're already done.
              </h1>
              
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-600 mb-8 md:mb-12 leading-relaxed px-4">
                Prepare for meetings instantly. Meet briefly. Decide faster. Scale quickly.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center mb-8 md:mb-16 px-4">
                <Button 
                  size="lg" 
                  onClick={handleAnalyzeDataClick} 
                  className="w-full sm:w-auto text-base md:text-lg px-6 md:px-8 py-5 md:py-6 bg-[#3B82F6] hover:bg-[#2563EB] rounded-xl shadow-[0_8px_30px_rgb(59,130,246,0.12)] hover:shadow-[0_8px_40px_rgb(59,130,246,0.2)] transition-all duration-300 active:scale-95"
                >
                  <Upload className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                  Analyze My Data
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="w-full sm:w-auto text-base md:text-lg px-6 md:px-8 py-5 md:py-6 border-2 border-blue-300 bg-white/80 backdrop-blur-sm text-blue-700 hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95" 
                  onClick={onViewSample}
                >
                  <Eye className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                  View Sample Report
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* How It Works - Mobile Optimized */}
      <section className="py-12 md:py-16 px-4 bg-gradient-to-b from-slate-50 via-white to-slate-50 pb-16 md:pb-24">
        <div className="container mx-auto max-w-7xl">
          {/* Section Header */}
          <div className="text-center mb-16 md:mb-20">
            <h2 className="text-4xl md:text-6xl font-bold mb-3 text-slate-950 tracking-tight leading-[1.1]">
              How It Works
            </h2>
            <div className="inline-block">
              <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-xs md:text-sm font-semibold uppercase tracking-wider">
                Simple Process
              </span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 max-w-6xl mx-auto">
            {/* Step 1: Upload your data */}
            <div className="flex flex-col relative group">
              {/* Connecting Line - Desktop Only */}
              <div className="hidden md:block absolute top-16 left-[calc(100%-2rem)] w-[calc(100%+3rem)] h-0.5 bg-gradient-to-r from-blue-300 via-purple-200 to-transparent z-0"></div>
              
              {/* Step Number Badge - Desktop Only */}
              <div className="hidden md:flex mx-auto mb-8 relative">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-2xl shadow-blue-600/30 z-10 border-4 border-white relative group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-black text-3xl md:text-4xl">1</span>
                </div>
                {/* Pulse Ring */}
                <div className="absolute inset-0 w-20 h-20 md:w-24 md:h-24 bg-blue-600 rounded-full animate-ping opacity-20"></div>
              </div>
              
              {/* Step Number Badge - Mobile Only */}
              <div className="md:hidden flex justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-2xl shadow-blue-600/30 border-4 border-white">
                  <span className="text-white font-black text-2xl">1</span>
                </div>
              </div>
              
              {/* Visual Preview Card */}
              <div className="bg-white rounded-3xl p-8 md:p-10 flex flex-col items-center justify-center h-[260px] mb-8 shadow-xl border border-slate-100 group-hover:shadow-2xl group-hover:border-blue-200 transition-all duration-300">
                <div className="relative w-full max-w-[200px] h-[180px] flex flex-col justify-center">
                  {/* Browser Window Mockup */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0">
                    <div className="flex gap-1.5 mb-6">
                      <div className="w-3 h-3 rounded-full bg-red-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400 shadow-sm"></div>
                    </div>
                    {/* File Rows */}
                    <div className="mt-8 space-y-3">
                      <div className="h-3 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full w-full shadow-sm"></div>
                      <div className="h-3 bg-gradient-to-r from-purple-200 to-purple-300 rounded-full w-5/6 shadow-sm"></div>
                      <div className="h-3 bg-gradient-to-r from-blue-200 to-blue-300 rounded-full w-4/6 shadow-sm"></div>
                    </div>
                  </div>
                  {/* Upload Icon Overlay */}
                  <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Upload className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="text-center">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900">Upload your data</h3>
                <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-6 max-w-xs mx-auto">
                  Drag & drop your .csv or .xlsx files.
                </p>
                
                {/* Feature Pills */}
                <div className="flex flex-wrap justify-center gap-2 text-xs">
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium text-blue-700">Up to 3 files • Free</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Instant intelligence */}
            <div className="flex flex-col relative group">
              {/* Connecting Line - Desktop Only */}
              <div className="hidden md:block absolute top-16 left-[calc(100%-2rem)] w-[calc(100%+3rem)] h-0.5 bg-gradient-to-r from-purple-300 via-green-200 to-transparent z-0"></div>
              
              {/* Step Number Badge - Desktop Only */}
              <div className="hidden md:flex mx-auto mb-8 relative">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center shadow-2xl shadow-purple-600/30 z-10 border-4 border-white relative group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-black text-3xl md:text-4xl">2</span>
                </div>
                {/* Pulse Ring */}
                <div className="absolute inset-0 w-20 h-20 md:w-24 md:h-24 bg-purple-600 rounded-full animate-ping opacity-20"></div>
              </div>
              
              {/* Step Number Badge - Mobile Only */}
              <div className="md:hidden flex justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center shadow-2xl shadow-purple-600/30 border-4 border-white">
                  <span className="text-white font-black text-2xl">2</span>
                </div>
              </div>
              
              {/* Visual Preview Card - Simplified 4-Chart Grid */}
              <div className="bg-white rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center h-[260px] mb-8 shadow-xl border border-slate-100 group-hover:shadow-2xl group-hover:border-purple-200 transition-all duration-300">
                <div className="relative w-full max-w-[200px] h-[180px] flex flex-col justify-center">
                  {/* Browser Window Mockup */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0">
                    <div className="flex gap-1.5 mb-6">
                      <div className="w-3 h-3 rounded-full bg-red-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400 shadow-sm"></div>
                    </div>
                    
                    {/* 2x2 Grid of Mini Charts */}
                    <div className="grid grid-cols-2 gap-2 mt-6">
                      {/* Chart 1 - Blue */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-2 shadow-sm border border-blue-200">
                        <div className="flex items-end gap-0.5 h-10">
                          {[50, 60, 55, 70].map((height, i) => (
                            <div 
                              key={i} 
                              className="flex-1 bg-gradient-to-t from-blue-400 to-blue-500 rounded-t" 
                              style={{ height: `${height}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Chart 2 - Purple */}
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-2 shadow-sm border border-purple-200">
                        <div className="flex items-end gap-0.5 h-10">
                          {[65, 55, 70, 60].map((height, i) => (
                            <div 
                              key={i} 
                              className="flex-1 bg-gradient-to-t from-purple-400 to-purple-500 rounded-t" 
                              style={{ height: `${height}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Chart 3 - Green */}
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-2 shadow-sm border border-green-200">
                        <div className="flex items-end gap-0.5 h-10">
                          {[55, 70, 65, 75].map((height, i) => (
                            <div 
                              key={i} 
                              className="flex-1 bg-gradient-to-t from-green-400 to-green-500 rounded-t" 
                              style={{ height: `${height}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Chart 4 - Orange */}
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-2 shadow-sm border border-orange-200">
                        <div className="flex items-end gap-0.5 h-10">
                          {[60, 65, 58, 72].map((height, i) => (
                            <div 
                              key={i} 
                              className="flex-1 bg-gradient-to-t from-orange-400 to-orange-500 rounded-t" 
                              style={{ height: `${height}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* View Icon Overlay */}
                  <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="text-center">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900">Unified view</h3>
                <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xs mx-auto">
                  See what's driving performance.
                </p>
              </div>
            </div>

            {/* Step 3: Make decisions */}
            <div className="flex flex-col relative group">
              {/* Step Number Badge - Desktop Only */}
              <div className="hidden md:flex mx-auto mb-8 relative">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center shadow-2xl shadow-green-600/30 z-10 border-4 border-white relative group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-black text-3xl md:text-4xl">3</span>
                </div>
                {/* Pulse Ring */}
                <div className="absolute inset-0 w-20 h-20 md:w-24 md:h-24 bg-green-600 rounded-full animate-ping opacity-20"></div>
              </div>
              
              {/* Step Number Badge - Mobile Only */}
              <div className="md:hidden flex justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center shadow-2xl shadow-green-600/30 border-4 border-white">
                  <span className="text-white font-black text-2xl">3</span>
                </div>
              </div>
              
              {/* Visual Preview Card - Decision Making with Notes & Tasks */}
              <div className="bg-white rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center h-[260px] mb-8 shadow-xl border border-slate-100 group-hover:shadow-2xl group-hover:border-green-200 transition-all duration-300 overflow-hidden">
                <div className="relative w-full max-w-[200px] h-[180px] flex flex-col justify-center">
                  {/* Browser Window Mockup */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0">
                    <div className="flex gap-1.5 mb-6">
                      <div className="w-3 h-3 rounded-full bg-red-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400 shadow-sm"></div>
                    </div>
                    
                    {/* Notes/Insights Section (Left) + Tasks (Right) */}
                    <div className="grid grid-cols-[1fr,60px] gap-2 mt-6">
                      {/* Left: Insights/Notes */}
                      <div className="space-y-1.5">
                        {/* Insight 1 - Revenue Decision */}
                        <div className="flex items-center gap-1.5 p-1 bg-gradient-to-r from-green-50 to-green-100 rounded-md border border-green-200 shadow-sm">
                          <div className="w-4 h-4 rounded bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center flex-shrink-0">
                            <TrendingUp className="w-2.5 h-2.5 text-white" />
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <div className="h-1.5 bg-green-600 rounded-full w-3/4"></div>
                            <div className="h-1 bg-green-400 rounded-full w-1/2"></div>
                          </div>
                        </div>
                        
                        {/* Insight 2 - Action Item */}
                        <div className="flex items-center gap-1.5 p-1 bg-gradient-to-r from-blue-50 to-blue-100 rounded-md border border-blue-200 shadow-sm">
                          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                            <Target className="w-2.5 h-2.5 text-white" />
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <div className="h-1.5 bg-blue-600 rounded-full w-2/3"></div>
                            <div className="h-1 bg-blue-400 rounded-full w-1/3"></div>
                          </div>
                        </div>
                        
                        {/* Insight 3 - Decision Made */}
                        <div className="flex items-center gap-1.5 p-1 bg-gradient-to-r from-purple-50 to-purple-100 rounded-md border border-purple-200 shadow-sm">
                          <div className="w-4 h-4 rounded bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-2.5 h-2.5 text-white" />
                          </div>
                          <div className="flex-1 space-y-0.5">
                            <div className="h-1.5 bg-purple-600 rounded-full w-4/5"></div>
                            <div className="h-1 bg-purple-400 rounded-full w-2/5"></div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Right: Task Checklist */}
                      <div className="space-y-1.5">
                        {/* Task 1 - Checked */}
                        <div className="flex items-center justify-center p-1 bg-gradient-to-br from-green-50 to-green-100 rounded-md border border-green-200 shadow-sm h-[27px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 fill-green-600" />
                        </div>
                        
                        {/* Task 2 - Checked */}
                        <div className="flex items-center justify-center p-1 bg-gradient-to-br from-green-50 to-green-100 rounded-md border border-green-200 shadow-sm h-[27px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 fill-green-600" />
                        </div>
                        
                        {/* Task 3 - Pending */}
                        <div className="flex items-center justify-center p-1 bg-gradient-to-br from-slate-50 to-slate-100 rounded-md border border-slate-200 shadow-sm h-[27px]">
                          <div className="w-3.5 h-3.5 rounded border-2 border-slate-400"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Decision Icon Overlay */}
                  <div className="absolute bottom-0 right-0 w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <CheckSquare className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
              
              {/* Content */}
              <div className="text-center">
                <h3 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900">Make decisions</h3>
                <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xs mx-auto">
                  Decide with confidence.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features - Premium Apple-Level Product Moment */}
      <section className="pt-20 md:pt-28 pb-28 md:pb-36 px-4 bg-gradient-to-b from-slate-50 via-white to-slate-50/50">
        <div className="container mx-auto max-w-7xl">
          {/* Section Header - Premium Refined */}
          <div className="text-center mb-14 md:mb-16">
            <h2 className="text-4xl md:text-6xl font-bold mb-3 text-slate-950 tracking-tight leading-[1.1]">
              Move Faster. Decide Smarter.
            </h2>
            <div className="inline-block">
              <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-xs md:text-sm font-semibold uppercase tracking-wider">
                From data to decisions—instantly.
              </span>
            </div>
          </div>
          
          {/* Feature Cards - Premium 3-Column Layout with Enhanced Hierarchy */}
          <div className="grid md:grid-cols-3 gap-5 md:gap-6 max-w-6xl mx-auto items-center">
            {/* Left Card - No Manual Work */}
            <motion.div 
              className="flex flex-col items-center text-center group cursor-default md:scale-95 md:opacity-90"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ y: -3, scale: 0.96, opacity: 1, transition: { duration: 0.12 } }}
            >
              <div className="bg-white border border-slate-200/80 rounded-2xl p-7 md:p-9 w-full transition-all duration-150 group-hover:shadow-lg group-hover:border-slate-300/80 group-hover:shadow-slate-200/40 shadow-sm">
                {/* Micro Product UI Preview - Left Card (Multiple Spreadsheets) */}
                <div className="mb-5 h-32 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-xl p-4 relative overflow-hidden">
                  {/* Multiple Stacked Spreadsheets */}
                  <div className="relative w-full h-full">
                    {/* Spreadsheet 3 - Background (Most Faded) */}
                    <div className="absolute top-4 left-2 right-2 h-20 bg-gradient-to-br from-emerald-100 to-emerald-200/80 rounded-lg shadow-md border border-emerald-300/50 transform -rotate-3 opacity-40">
                      <div className="p-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-emerald-400/60 rounded"></div>
                          <div className="h-1.5 bg-emerald-400/60 rounded"></div>
                          <div className="h-1.5 bg-emerald-400/60 rounded"></div>
                          <div className="h-1.5 bg-emerald-400/60 rounded"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Spreadsheet 2 - Middle */}
                    <div className="absolute top-3 left-1 right-1 h-20 bg-gradient-to-br from-blue-100 to-blue-200/90 rounded-lg shadow-lg border border-blue-300/60 transform rotate-2 opacity-60">
                      <div className="p-2 space-y-1">
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-blue-400/70 rounded"></div>
                          <div className="h-1.5 bg-blue-400/70 rounded"></div>
                          <div className="h-1.5 bg-blue-400/70 rounded"></div>
                          <div className="h-1.5 bg-blue-400/70 rounded"></div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-blue-300/50 rounded"></div>
                          <div className="h-1.5 bg-blue-300/50 rounded"></div>
                          <div className="h-1.5 bg-blue-300/50 rounded"></div>
                          <div className="h-1.5 bg-blue-300/50 rounded"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Spreadsheet 1 - Front (Most Visible) */}
                    <div className="absolute top-2 left-0 right-0 h-20 bg-gradient-to-br from-white to-slate-50 rounded-lg shadow-xl border border-slate-300 relative z-10">
                      {/* Spreadsheet Header Row */}
                      <div className="flex items-center justify-between px-2 py-1 border-b border-slate-200 bg-slate-100/50">
                        <div className="flex gap-1">
                          <div className="w-1 h-1 bg-red-400 rounded-full"></div>
                          <div className="w-1 h-1 bg-yellow-400 rounded-full"></div>
                          <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                          <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                          <span className="text-[8px] font-semibold text-emerald-700">AUTO</span>
                        </div>
                      </div>
                      
                      {/* Spreadsheet Grid */}
                      <div className="p-2 space-y-1">
                        {/* Column Headers */}
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-slate-400 rounded"></div>
                          <div className="h-1.5 bg-slate-400 rounded"></div>
                          <div className="h-1.5 bg-slate-400 rounded"></div>
                          <div className="h-1.5 bg-slate-400 rounded"></div>
                        </div>
                        {/* Data Rows */}
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                          <div className="h-1.5 bg-blue-300 rounded"></div>
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                          <div className="h-1.5 bg-emerald-300 rounded"></div>
                          <div className="h-1.5 bg-slate-300 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <h3 className="text-xl md:text-2xl font-bold mb-2 text-slate-950 tracking-tight leading-tight">
                  No Manual Work
                </h3>
                <p className="text-sm md:text-base text-slate-600 leading-snug">
                  Insights ready instantly.
                </p>
              </div>
            </motion.div>

            {/* Center Card - Decisions in Minutes (FOCAL POINT) */}
            <motion.div 
              className="flex flex-col items-center text-center group cursor-default md:scale-[1.08] relative"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ y: -4, scale: 1.1, transition: { duration: 0.12 } }}
            >
              {/* Radial Glow Background */}
              <div className="absolute inset-0 bg-gradient-radial from-blue-500/5 via-transparent to-transparent blur-2xl group-hover:from-blue-500/8 transition-all duration-150 pointer-events-none"></div>
              
              <div className="bg-white border border-slate-300/90 rounded-2xl p-8 md:p-10 w-full transition-all duration-150 group-hover:shadow-2xl group-hover:border-blue-300/60 group-hover:shadow-blue-200/20 shadow-xl relative z-10 ring-1 ring-slate-200/50">
                {/* Micro Product UI Preview - Center Card (Decision Insight) */}
                <div className="mb-5 h-36 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-xl p-4 relative overflow-hidden">
                  {/* Simulated Decision Dashboard with Highlighted Insight */}
                  <div className="w-full h-full flex flex-col justify-between">
                    {/* Top Metric Row */}
                    <div className="flex justify-between items-center">
                      <div className="space-y-1.5">
                        <div className="h-1.5 bg-slate-300/60 rounded-full w-16"></div>
                        <div className="h-3 bg-blue-400 rounded-md w-12 shadow-sm"></div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-1.5 bg-slate-300/60 rounded-full w-14"></div>
                        <div className="h-3 bg-slate-300 rounded-md w-10"></div>
                      </div>
                    </div>
                    
                    {/* KEY DECISION INSIGHT - Highlighted */}
                    <div className="relative bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg p-3 shadow-lg ring-2 ring-blue-400/30">
                      {/* Accent Indicator Dot */}
                      <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-emerald-400 rounded-full shadow-lg animate-pulse"></div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="h-2 bg-white/90 rounded-full w-3/4 shadow-sm"></div>
                          <div className="h-1.5 bg-white/60 rounded-full w-1/2"></div>
                        </div>
                        <div className="w-6 h-6 bg-white/90 rounded flex items-center justify-center ml-2">
                          <div className="w-2 h-2 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Bottom Row */}
                    <div className="flex gap-2">
                      <div className="flex-1 h-2 bg-slate-300/40 rounded-full"></div>
                      <div className="flex-1 h-2 bg-slate-300/40 rounded-full"></div>
                    </div>
                  </div>
                </div>
                
                <h3 className="text-xl md:text-2xl font-bold mb-2 text-slate-950 tracking-tight leading-tight">
                  Decisions in Minutes
                </h3>
                <p className="text-sm md:text-base text-slate-600 leading-snug">
                  No debate. Just decisions.
                </p>
              </div>
            </motion.div>

            {/* Right Card - Know What Matters */}
            <motion.div 
              className="flex flex-col items-center text-center group cursor-default md:scale-95 md:opacity-90"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ y: -3, scale: 0.96, opacity: 1, transition: { duration: 0.12 } }}
            >
              <div className="bg-white border border-slate-200/80 rounded-2xl p-7 md:p-9 w-full transition-all duration-150 group-hover:shadow-lg group-hover:border-slate-300/80 group-hover:shadow-slate-200/40 shadow-sm">
                {/* Micro Product UI Preview - Right Card (Performance Clarity) */}
                <div className="mb-5 h-32 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-xl p-4 relative overflow-hidden">
                  {/* Simulated Bar Chart with Clear Winner */}
                  <div className="w-full h-full flex items-end justify-center gap-2 pb-2">
                    {/* Bar 1 - Faded */}
                    <div className="flex-1 bg-gradient-to-t from-slate-300/50 to-slate-400/50 rounded-t-md h-[40%] opacity-40"></div>
                    {/* Bar 2 - Winner (Dominant) */}
                    <div className="flex-1 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-md h-[85%] shadow-lg relative">
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-lg"></div>
                    </div>
                    {/* Bar 3 - Faded */}
                    <div className="flex-1 bg-gradient-to-t from-slate-300/50 to-slate-400/50 rounded-t-md h-[55%] opacity-40"></div>
                    {/* Bar 4 - Faded */}
                    <div className="flex-1 bg-gradient-to-t from-slate-300/50 to-slate-400/50 rounded-t-md h-[30%] opacity-40"></div>
                  </div>
                </div>
                
                <h3 className="text-xl md:text-2xl font-bold mb-2 text-slate-950 tracking-tight leading-tight">
                  Know What Matters
                </h3>
                <p className="text-sm md:text-base text-slate-600 leading-snug">
                  See winners. Cut waste.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto text-center max-w-3xl">
          <h2 className="text-3xl mb-4">Ready to unlock your data's potential?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of businesses making data-driven decisions with our platform.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={onGetStarted}
            className="text-lg px-8 py-3"
          >
            Start Your Analysis Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand Section */}
            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-2 mb-4">
                <div className="relative">
                  <BarChart3 className="h-8 w-8 text-[#3B82F6]" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-lime-400 rounded-full animate-pulse"></div>
                </div>
                <span className="text-xl font-semibold text-[#3B82F6]">DataInsight</span>
              </div>
              <p className="text-slate-600 text-sm text-center md:text-left">
                Make faster decisions with instant insights
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col items-center md:items-start">
              <h4 className="font-semibold text-slate-900 mb-4">Product</h4>
              <div className="flex flex-col gap-2 text-sm">
                <button 
                  onClick={onGetStarted}
                  className="text-slate-600 hover:text-[#3B82F6] transition-colors text-center md:text-left"
                >
                  Get Started
                </button>
                <button 
                  onClick={onViewSample}
                  className="text-slate-600 hover:text-[#3B82F6] transition-colors text-center md:text-left"
                >
                  View Sample Report
                </button>
                {onViewDesigns && (
                  <button 
                    onClick={onViewDesigns}
                    className="text-slate-600 hover:text-[#3B82F6] transition-colors text-center md:text-left"
                  >
                    Design Options
                  </button>
                )}
              </div>
            </div>

            {/* Legal Links */}
            <div className="flex flex-col items-center md:items-start">
              <h4 className="font-semibold text-slate-900 mb-4">Legal</h4>
              <div className="flex flex-col gap-2 text-sm">
                <a 
                  href="https://datainsight.la/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
                <a 
                  href="https://datainsight.la/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Terms of Service
                </a>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t pt-8 text-center">
            <p className="text-slate-500 text-sm">
              &copy; 2026 DataInsight. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}