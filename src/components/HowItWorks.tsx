// How It Works - 10x Premium Interactive Experience
// Elon/Steve Jobs approved: Show, don't tell. Make it feel inevitable.

import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView } from 'motion/react';
import { 
  ArrowRight, 
  X, 
  BarChart3, 
  Upload, 
  Brain, 
  Target, 
  Zap,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  LineChart,
  PieChart,
  Activity
} from 'lucide-react';
import { Button } from './ui/button';

interface HowItWorksProps {
  onClose?: () => void;
  onGetStarted?: () => void;
}

export function HowItWorks({ onClose, onGetStarted }: HowItWorksProps) {
  const [activeStep, setActiveStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Smooth spring animation for scroll progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-white overflow-x-hidden">
      {/* Floating Header with Progress Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between max-w-7xl">
          <div className="flex items-center space-x-2 md:space-x-3">
            <div className="relative">
              <BarChart3 className="h-6 w-6 md:h-8 md:w-8 text-[#3B82F6]" />
              <div className="absolute -top-1 -right-1 w-2 h-2 md:w-3 md:h-3 bg-cyan-400 rounded-full animate-pulse shadow-lg shadow-cyan-400/50"></div>
            </div>
            <span className="text-lg md:text-xl font-semibold bg-gradient-to-r from-[#3B82F6] to-cyan-500 bg-clip-text text-transparent">
              DataInsight
            </span>
          </div>
          
          {onClose && (
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full h-8 w-8 md:h-10 md:w-10 p-0"
            >
              <X className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          )}
        </div>
        
        {/* Progress Bar */}
        <motion.div 
          className="h-1 bg-gradient-to-r from-[#3B82F6] via-purple-500 to-cyan-500"
          style={{
            scaleX: smoothProgress,
            transformOrigin: "0%"
          }}
        />
      </header>

      {/* Hero Section - Full Screen Impact */}
      <section className="min-h-screen flex items-center justify-center pt-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200/50 rounded-full mb-6 md:mb-8"
              animate={{ 
                boxShadow: [
                  "0 0 20px rgba(59, 130, 246, 0.1)",
                  "0 0 40px rgba(59, 130, 246, 0.2)",
                  "0 0 20px rgba(59, 130, 246, 0.1)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-3 w-3 md:h-4 md:w-4 text-[#3B82F6]" />
              <span className="text-xs md:text-sm font-medium bg-gradient-to-r from-[#3B82F6] to-cyan-600 bg-clip-text text-transparent">
                Built for Gen Z Marketers
              </span>
            </motion.div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-6 md:mb-8 leading-[1.1] md:leading-[1.05]">
              <span className="block text-slate-900">Stop looking at</span>
              <span className="block bg-gradient-to-r from-[#3B82F6] via-purple-600 to-cyan-500 bg-clip-text text-transparent">
                dashboards.
              </span>
              <span className="block text-slate-900 mt-2 md:mt-4">Start making</span>
              <span className="block bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                decisions.
              </span>
            </h1>

            <p className="text-base md:text-xl lg:text-2xl text-slate-600 mb-8 md:mb-12 max-w-3xl mx-auto font-light leading-relaxed px-4">
              Upload your CSV. Get AI-powered insights, predictions, and actionable decisions.
              <br className="hidden sm:block" />
              <span className="font-medium text-slate-900">No setup. No learning curve. Just results.</span>
            </p>

            <motion.div
              className="flex items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {onGetStarted && (
                <Button
                  onClick={onGetStarted}
                  size="lg"
                  className="bg-gradient-to-r from-[#3B82F6] to-cyan-500 hover:from-[#2563EB] hover:to-cyan-600 text-white text-lg px-10 py-7 rounded-2xl shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
                >
                  Try it now — it's free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              )}
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-6 h-10 border-2 border-slate-300 rounded-full flex items-start justify-center p-2">
              <motion.div 
                className="w-1.5 h-1.5 bg-slate-400 rounded-full"
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <InteractiveDemo />

      {/* The Problem → Solution Flow */}
      <ProblemSolutionFlow />

      {/* How It Actually Works - Step by Step */}
      <HowItActuallyWorks />

      {/* Live Example with Real Insights */}
      <LiveInsightExample />

      {/* Why This Changes Everything */}
      <WhyItMatters />

      {/* Final CTA */}
      <FinalCTA onGetStarted={onGetStarted} />

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="container mx-auto px-4 text-center max-w-7xl">
          <p className="text-sm text-slate-500">
            © 2026 DataInsight. Built for marketers who move fast.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Interactive Demo Component
function InteractiveDemo() {
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.5 });

  return (
    <section ref={ref} className="py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Watch it work
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Hover to see the transformation from raw data to actionable intelligence
          </p>
        </motion.div>

        <motion.div
          className="relative max-w-4xl mx-auto"
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 overflow-hidden">
            {/* Before State - Raw Data */}
            <motion.div
              className="absolute inset-8"
              initial={{ opacity: 1 }}
              animate={{ opacity: isHovered ? 0 : 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-6">
                <Upload className="h-5 w-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-500">marketing_data.csv</span>
              </div>
              <div className="space-y-3">
                {['Campaign A, 45000, 1200, 850, 2.67%', 'Campaign B, 38000, 980, 720, 2.58%', 'Campaign C, 52000, 1450, 1100, 2.79%'].map((row, i) => (
                  <motion.div
                    key={i}
                    className="font-mono text-sm text-slate-600 bg-slate-50 px-4 py-3 rounded-lg border border-slate-200"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    {row}
                  </motion.div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <p className="text-sm text-slate-400 italic">Raw CSV data...</p>
              </div>
            </motion.div>

            {/* After State - AI Insights */}
            <motion.div
              className="absolute inset-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-6">
                <Brain className="h-5 w-5 text-[#3B82F6]" />
                <span className="text-sm font-medium text-slate-900">AI Analysis Complete</span>
                <span className="ml-auto text-xs text-emerald-600 font-medium">High Confidence</span>
              </div>
              
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200 mb-4">
                <p className="text-lg font-medium text-slate-900 mb-3">
                  Campaign C is your top performer with 2.79% conversion rate
                </p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    +17% vs average
                  </span>
                  <span className="text-slate-600">1,100 conversions</span>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4 text-purple-600" />
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    Recommended Action
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  Shift 30% of Campaign A budget to Campaign C to maximize ROI
                </p>
              </div>
            </motion.div>
          </div>

          {/* Hover Instruction */}
          <motion.div
            className="text-center mt-6"
            animate={{ opacity: isHovered ? 0 : 1 }}
          >
            <p className="text-sm text-slate-400">
              ← Hover to see the magic →
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// Problem → Solution Flow
function ProblemSolutionFlow() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });

  return (
    <section ref={ref} className="py-32 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            The old way vs. the new way
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Old Way */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="bg-white rounded-2xl p-8 border-2 border-slate-200 h-full opacity-60">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-red-100 rounded-xl">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-700">Old Analytics</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full flex-shrink-0" />
                  <p className="text-slate-600">Hours staring at dashboards</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full flex-shrink-0" />
                  <p className="text-slate-600">Manually connecting patterns</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full flex-shrink-0" />
                  <p className="text-slate-600">Guessing what to do next</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full flex-shrink-0" />
                  <p className="text-slate-600">Decisions delayed by analysis paralysis</p>
                </div>
              </div>

              {/* Mock Complex Dashboard */}
              <div className="mt-8 space-y-2 opacity-40">
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-12 bg-slate-100 rounded border border-slate-200" />
                  <div className="h-12 bg-slate-100 rounded border border-slate-200" />
                  <div className="h-12 bg-slate-100 rounded border border-slate-200" />
                </div>
                <div className="h-16 bg-slate-100 rounded border border-slate-200" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-12 bg-slate-100 rounded border border-slate-200" />
                  <div className="h-12 bg-slate-100 rounded border border-slate-200" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* New Way */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-[#3B82F6] via-purple-500 to-cyan-500 rounded-2xl opacity-20 blur-xl"
              animate={{
                opacity: [0.2, 0.3, 0.2]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <div className="relative bg-white rounded-2xl p-8 border-2 border-[#3B82F6] h-full shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-br from-[#3B82F6] to-cyan-500 rounded-xl">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">DataInsight</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <p className="text-slate-900 font-medium">Upload CSV, get insights in seconds</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <p className="text-slate-900 font-medium">AI finds patterns automatically</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <p className="text-slate-900 font-medium">Get exact actions to take</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500 flex-shrink-0" />
                  <p className="text-slate-900 font-medium">Make confident decisions instantly</p>
                </div>
              </div>

              {/* Mock Clean Output */}
              <div className="mt-8 space-y-3">
                <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                  <div className="h-2 bg-gradient-to-r from-[#3B82F6] to-cyan-500 rounded w-3/4 mb-2" />
                  <div className="h-2 bg-blue-300 rounded w-1/2" />
                </div>
                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border-2 border-purple-300">
                  <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded w-5/6" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// How It Actually Works
function HowItActuallyWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      icon: Upload,
      title: "1. Upload Your Data",
      description: "Drop your CSV file. That's it. No configuration, no setup, no API keys.",
      color: "from-blue-500 to-cyan-500",
      demo: <UploadDemo />
    },
    {
      icon: Brain,
      title: "2. AI Analyzes Everything",
      description: "Our engine detects patterns, correlations, anomalies, and trends automatically.",
      color: "from-purple-500 to-pink-500",
      demo: <AIDemo />
    },
    {
      icon: Target,
      title: "3. Get Clear Actions",
      description: "Receive executive-level insights with confidence scores and next steps.",
      color: "from-emerald-500 to-teal-500",
      demo: <InsightsDemo />
    }
  ];

  useEffect(() => {
    if (!isInView) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isInView]);

  return (
    <section ref={ref} className="py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Three steps. Zero complexity.
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            From raw data to actionable intelligence in under 60 seconds
          </p>
        </motion.div>

        {/* Step Selector */}
        <div className="flex items-center justify-center gap-4 mb-16">
          {steps.map((step, i) => (
            <button
              key={i}
              onClick={() => setActiveStep(i)}
              className="relative group"
            >
              <motion.div
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeStep === i 
                    ? 'bg-gradient-to-r ' + step.color + ' text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Step {i + 1}
              </motion.div>
            </button>
          ))}
        </div>

        {/* Active Step Display */}
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto"
        >
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${steps[activeStep].color} mb-6 shadow-lg`}>
                {React.createElement(steps[activeStep].icon, { className: 'h-8 w-8 text-white' })}
              </div>
              <h3 className="text-4xl font-bold text-slate-900 mb-4">
                {steps[activeStep].title}
              </h3>
              <p className="text-xl text-slate-600 leading-relaxed">
                {steps[activeStep].description}
              </p>
            </div>
            <div>
              {steps[activeStep].demo}
            </div>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-2 mt-12">
          {steps.map((_, i) => (
            <motion.div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === activeStep ? 'w-12 bg-[#3B82F6]' : 'w-8 bg-slate-300'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// Demo Components
function UploadDemo() {
  return (
    <motion.div
      className="bg-white rounded-2xl p-8 border-2 border-dashed border-blue-300 hover:border-blue-500 transition-colors"
      whileHover={{ scale: 1.02 }}
    >
      <div className="text-center">
        <Upload className="h-16 w-16 text-blue-500 mx-auto mb-4" />
        <p className="text-lg font-medium text-slate-900 mb-2">marketing_data.csv</p>
        <p className="text-sm text-slate-500">Drag & drop or click to upload</p>
      </div>
    </motion.div>
  );
}

function AIDemo() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200">
      <div className="flex items-center gap-3 mb-6">
        <Brain className="h-6 w-6 text-purple-600 animate-pulse" />
        <span className="text-sm font-medium text-slate-900">Analyzing patterns...</span>
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-slate-600">Processing {progress}%</span>
        </div>
        <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {['Trends', 'Correlations', 'Anomalies', 'Predictions'].map((item, i) => (
            <motion.div
              key={i}
              className="flex items-center gap-2 text-xs text-slate-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: progress > i * 25 ? 1 : 0.3 }}
            >
              <CheckCircle2 className="h-3 w-3 text-emerald-500" />
              {item}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InsightsDemo() {
  return (
    <div className="space-y-4">
      <motion.div
        className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200"
        whileHover={{ scale: 1.02 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Target className="h-5 w-5 text-emerald-600" />
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">Top Priority</span>
        </div>
        <p className="text-base font-semibold text-slate-900">
          Shift 30% budget from Campaign A to Campaign C
        </p>
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs text-emerald-700 font-medium">Expected: +$12,500 revenue</span>
          <span className="text-xs text-emerald-600">95% confidence</span>
        </div>
      </motion.div>
      
      <motion.div
        className="bg-white rounded-xl p-5 border border-slate-200"
        whileHover={{ scale: 1.02 }}
      >
        <p className="text-sm text-slate-700">Campaign C outperforming by 17%</p>
        <div className="mt-2 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-500" />
          <span className="text-xs text-slate-500">Conversion rate: 2.79%</span>
        </div>
      </motion.div>
    </div>
  );
}

// Live Insight Example
function LiveInsightExample() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.4 });

  return (
    <section ref={ref} className="py-32 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Real insights, real impact
          </h2>
          <p className="text-xl text-slate-600">
            This is what you'll see in your dashboard
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-10"
        >
          {/* Executive Narrative */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Executive Summary</span>
            </div>
            <p className="text-2xl text-slate-900 leading-relaxed font-light mb-4">
              Revenue is declining <span className="font-semibold text-red-600">-18%</span>, driven by reduced campaign delivery across paid channels.
            </p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                High confidence
              </span>
              <span className="text-slate-500">Last 7 days vs previous period</span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Impressions', value: '-35%', color: 'red' },
              { label: 'Conversions', value: '-35%', color: 'red' },
              { label: 'Spend', value: '-22%', color: 'orange' }
            ].map((metric, i) => (
              <motion.div
                key={i}
                className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <p className="text-xs text-slate-500 mb-1">{metric.label}</p>
                <p className={`text-2xl font-bold ${
                  metric.color === 'red' ? 'text-red-600' : 'text-orange-600'
                }`}>
                  {metric.value}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Primary Action */}
          <motion.div
            className="bg-gradient-to-br from-[#3B82F6] to-cyan-500 rounded-2xl p-6 text-white"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            transition={{ delay: 0.8 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wide">Immediate Action Required</span>
            </div>
            <p className="text-lg font-semibold mb-2">
              Fix campaign delivery issues across all platforms
            </p>
            <p className="text-sm text-white/80">
              Expected impact: Restore 80% of lost revenue within 48 hours
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// Why It Matters
function WhyItMatters() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });

  const benefits = [
    {
      icon: Zap,
      title: "60 seconds to insights",
      description: "Not hours. Not days. Seconds.",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      icon: Brain,
      title: "AI that thinks ahead",
      description: "Predictions and recommendations, not just reports.",
      gradient: "from-purple-400 to-pink-500"
    },
    {
      icon: Target,
      title: "Clear next actions",
      description: "Know exactly what to do and why it matters.",
      gradient: "from-emerald-400 to-teal-500"
    }
  ];

  return (
    <section ref={ref} className="py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Built for speed. Built for clarity.
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            While others analyze, you act. While they guess, you know.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {benefits.map((benefit, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              whileHover={{ y: -10 }}
              className="group"
            >
              <div className="bg-white rounded-2xl p-8 border border-slate-200 h-full hover:shadow-2xl transition-all duration-300">
                <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${benefit.gradient} mb-6 group-hover:scale-110 transition-transform`}>
                  {React.createElement(benefit.icon, { className: 'h-8 w-8 text-white' })}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  {benefit.title}
                </h3>
                <p className="text-lg text-slate-600">
                  {benefit.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Final CTA
function FinalCTA({ onGetStarted }: { onGetStarted?: () => void }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.5 });

  return (
    <section ref={ref} className="py-32 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        className="max-w-4xl mx-auto text-center"
      >
        <h2 className="text-5xl md:text-7xl font-bold text-slate-900 mb-8 leading-tight">
          Ready to stop guessing?
        </h2>
        <p className="text-2xl text-slate-600 mb-12 font-light">
          Upload your data. Get insights. Make decisions.
          <br />
          <span className="font-medium text-slate-900">All in under 60 seconds.</span>
        </p>

        {onGetStarted && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              onClick={onGetStarted}
              size="lg"
              className="bg-gradient-to-r from-[#3B82F6] via-purple-500 to-cyan-500 hover:from-[#2563EB] hover:via-purple-600 hover:to-cyan-600 text-white text-xl px-16 py-8 rounded-2xl shadow-2xl shadow-blue-500/40 hover:shadow-blue-500/60 transition-all duration-300"
            >
              Start free — no credit card needed
              <ArrowRight className="ml-3 h-6 w-6" />
            </Button>
          </motion.div>
        )}

        <p className="mt-8 text-sm text-slate-500">
          Join 10,000+ marketers making faster, smarter decisions
        </p>
      </motion.div>
    </section>
  );
}