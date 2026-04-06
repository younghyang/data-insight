import React from 'react';
import { Button } from './ui/button';
import { ChevronRight, User, CreditCard, FileText, Shield, Settings, Calendar, Check, Info, Lock, BarChart3 } from 'lucide-react';

interface PrivacyPolicyProps {
  onGetStarted: () => void;
  onLogoClick?: () => void;
  onManageEmailPreferences?: () => void;
  onTermsOfService?: () => void;
}

export function PrivacyPolicy({ onGetStarted, onLogoClick, onManageEmailPreferences, onTermsOfService }: PrivacyPolicyProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={onLogoClick}>
            <div className="relative">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-lime-400 rounded-full animate-pulse"></div>
            </div>
            <span className="text-xl font-semibold text-[#3B82F6]">DataInsight</span>
          </div>

          {/* Get Started Button */}
          <Button
            onClick={onGetStarted}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-6 py-2 rounded-lg font-medium"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            {/* Left Side - Text */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                Privacy Policy
              </h1>
              <p className="text-lg text-slate-600 mb-6">
                Your privacy matters. Here's how DataInsight collects, uses, and protects your information.
              </p>
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Last updated: March 15, 2026</span>
              </div>
            </div>

            {/* Right Side - Illustration */}
            <div className="relative">
              <div className="relative w-full h-64 flex items-center justify-center">
                {/* Background glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-3xl opacity-50" />
                
                {/* Main shield */}
                <div className="relative z-10 w-48 h-48 bg-gradient-to-br from-[#3B82F6] to-[#2563EB] rounded-3xl flex items-center justify-center shadow-2xl rotate-6">
                  <Lock className="w-24 h-24 text-white" />
                </div>

                {/* Floating icons */}
                <div className="absolute top-12 left-8 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-[#3B82F6]" />
                </div>
                <div className="absolute bottom-12 left-16 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#3B82F6]" />
                </div>
                <div className="absolute top-8 right-8 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
                <div className="absolute bottom-16 right-12 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#3B82F6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 3v18h18" />
                    <path d="M18 17V9" />
                    <path d="M13 17V5" />
                    <path d="M8 17v-3" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Content Cards Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* Information We Collect */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <User className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Information We Collect
              </h3>
              <p className="text-slate-600 mb-4 text-sm">
                When you sign in with Google, we collect:
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Name</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Email address</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Profile image</span>
                </div>
              </div>
            </div>

            {/* How We Use Your Information */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <CreditCard className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                How We Use Your Information
              </h3>
              <p className="text-slate-600 mb-4 text-sm">
                We use your information to:
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Create and manage your account</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Authenticate users</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Provide data analysis, reports, and collaboration features</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Display your name and profile image in shared meeting notes</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Send important product updates and optional marketing communications</span>
                </div>
              </div>
            </div>

            {/* Google User Data */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Google User Data
              </h3>
              <p className="text-slate-600 mb-3 text-sm">
                DataInsight uses Google account information to authenticate users and display basic profile information inside the product.
              </p>
              <p className="text-slate-600 mb-3 text-sm">
                We may use your email address to send product updates and marketing communications. You can unsubscribe at any time.
              </p>
              <p className="text-slate-600 text-sm font-medium">
                We do not sell Google user data to third parties.
              </p>
            </div>

            {/* Uploaded Data */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Uploaded Data
              </h3>
              <p className="text-slate-600 mb-4 text-sm">
                Files you upload are used solely to provide analytics and reports inside DataInsight.
              </p>
              <div className="flex items-start gap-2 text-slate-600 bg-blue-50 p-3 rounded-lg">
                <Info className="w-4 h-4 text-[#3B82F6] mt-0.5 flex-shrink-0" />
                <span className="text-sm">
                  You control your data. You can delete anytime.
                </span>
              </div>
            </div>

            {/* Data Security */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Data Security
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-[#3B82F6]" />
                  <span className="text-sm">Encryption in transit & at rest</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-[#3B82F6]" />
                  <span className="text-sm">Secure cloud infrastructure</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-[#3B82F6]" />
                  <span className="text-sm">Regular security audits</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Check className="w-4 h-4 text-[#3B82F6]" />
                  <span className="text-sm">Limited access & permissions</span>
                </div>
              </div>
            </div>

            {/* Your Choices */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Settings className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Your Choices
              </h3>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Access your data</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Export your files</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm">Delete your account</span>
                </div>
                <button 
                  onClick={onManageEmailPreferences}
                  className="flex items-start gap-2 text-slate-700 hover:text-[#3B82F6] transition-colors group w-full text-left"
                >
                  <span className="text-[#3B82F6]">•</span>
                  <span className="text-sm group-hover:underline">Manage email preferences</span>
                </button>
              </div>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200">
            <h3 className="text-2xl font-bold text-slate-900 mb-4 text-center">
              We Respect Your Privacy
            </h3>
            <p className="text-slate-600 text-center mb-8">
              We're committed to transparency, security, and your trust.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {/* GDPR Compliant */}
              <div className="flex flex-col items-center text-center p-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-[#3B82F6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>
                <h4 className="font-bold text-slate-900 mb-1">GDPR Compliant</h4>
                <p className="text-sm text-slate-600">Following EU data protection standards</p>
              </div>

              {/* Secure & Encrypted */}
              <div className="flex flex-col items-center text-center p-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                  <Lock className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="font-bold text-slate-900 mb-1">Secure & Encrypted</h4>
                <p className="text-sm text-slate-600">Bank-level encryption for your data</p>
              </div>

              {/* No Data Selling */}
              <div className="flex flex-col items-center text-center p-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                  </svg>
                </div>
                <h4 className="font-bold text-slate-900 mb-1">No Data Selling</h4>
                <p className="text-sm text-slate-600">We never sell your information</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center space-x-2 mb-4 cursor-pointer" onClick={onLogoClick}>
                <div className="relative">
                  <BarChart3 className="h-8 w-8 text-primary" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-lime-400 rounded-full animate-pulse"></div>
                </div>
                <span className="text-xl font-semibold text-[#3B82F6]">DataInsight</span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Make decisions faster with instant insights.
              </p>
              <p className="text-xs text-slate-500">
                © 2026 DataInsight. All rights reserved.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Product</h4>
              <ul className="space-y-2">
                <li>
                  <button onClick={onGetStarted} className="text-sm text-slate-600 hover:text-[#3B82F6] transition-colors">
                    Get Started
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <button className="text-sm text-slate-600 hover:text-[#3B82F6] transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button onClick={onTermsOfService} className="text-sm text-slate-600 hover:text-[#3B82F6] transition-colors">
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>

            {/* Stay Updated */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Stay Updated</h4>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent outline-none"
                />
                <Button className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-4 py-2 rounded-lg">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}