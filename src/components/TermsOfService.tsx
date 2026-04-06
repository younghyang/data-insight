import React, { useState } from 'react';
import { BarChart3, FileText, Shield, Key, Lock, AlertTriangle, ArrowDown, Info, CheckCircle, Calendar, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface TermsOfServiceProps {
  onGetStarted: () => void;
  onLogoClick?: () => void;
  onPrivacyPolicy?: () => void;
}

export function TermsOfService({ onGetStarted, onLogoClick, onPrivacyPolicy }: TermsOfServiceProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      console.log('Newsletter signup:', email);
      setEmail('');
      alert('Thank you for subscribing to Marketing Insights!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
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

          {/* CTA */}
          <Button
            onClick={onGetStarted}
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            {/* Left Content */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
                Terms of Service
              </h1>
              <p className="text-lg text-slate-600 mb-6">
                Welcome to DataInsight. Please read these terms carefully before using our services. These terms govern your access to and use of DataInsight.
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>Last updated March 15, 2026</span>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="flex justify-center">
              <div className="relative w-64 h-64">
                {/* Main card with document icon */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl shadow-2xl transform rotate-3 flex items-center justify-center">
                  <div className="bg-white rounded-2xl w-32 h-40 shadow-lg flex flex-col items-center justify-center relative">
                    {/* Document lines */}
                    <div className="w-20 h-2 bg-blue-300 rounded mb-2"></div>
                    <div className="w-16 h-2 bg-blue-200 rounded mb-2"></div>
                    <div className="w-20 h-2 bg-blue-300 rounded mb-2"></div>
                    <div className="w-12 h-2 bg-blue-200 rounded"></div>
                    
                    {/* Checkmark badge */}
                    <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                      <CheckCircle className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
                
                {/* Floating elements */}
                <div className="absolute top-4 -left-8 w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center">
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
                <div className="absolute bottom-8 -right-4 w-12 h-12 bg-blue-500 rounded-xl shadow-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Terms Cards Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {/* Acceptance of Terms */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Acceptance of Terms
              </h3>
              <p className="text-slate-600">
                By using DataInsight, you agree to these Terms.
              </p>
            </div>

            {/* Acceptable Use */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Acceptable Use
              </h3>
              <p className="text-slate-600">
                Guidelines for using DataInsight responsibly and lawfully.
              </p>
            </div>

            {/* Account Registration */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Key className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Account Registration
              </h3>
              <p className="text-slate-600">
                Requirements for creating and maintaining your account.
              </p>
            </div>

            {/* Privacy & Data Security */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Privacy & Data Security
              </h3>
              <p className="text-slate-600">
                How we protect your data and your privacy rights.
              </p>
            </div>

            {/* Termination */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Termination
              </h3>
              <p className="text-slate-600">
                Conditions under which we may suspend or terminate your account.
              </p>
            </div>

            {/* Limitations of Liability */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <ArrowDown className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Limitations of Liability
              </h3>
              <p className="text-slate-600">
                Our limitations on liability related to use of our services.
              </p>
            </div>
          </div>

          {/* Please Note Section */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-16 relative overflow-hidden">
            {/* Decorative bookmark */}
            <div className="absolute top-0 right-8 w-12 h-16 bg-blue-500 rounded-b-lg flex items-center justify-center">
              <div className="w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-t-[12px] border-t-blue-600 absolute bottom-0"></div>
            </div>
            
            <h2 className="text-2xl font-bold text-slate-900 mb-4 text-center">
              Please Note
            </h2>
            <p className="text-slate-600 text-center max-w-2xl mx-auto">
              These Terms apply to all users of DataInsight. By using the service, you agree to these Terms.
            </p>
          </div>

          {/* Trust Badges */}
          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {/* Clear & Transparent */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Info className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Clear & Transparent</h3>
                <p className="text-sm text-slate-600">Easy to understand language</p>
              </div>
            </div>

            {/* Secure & Compliant */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Secure & Compliant</h3>
                <p className="text-sm text-slate-600">Protecting your data and privacy</p>
              </div>
            </div>

            {/* Fair & Ethical */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">Responsible Use</h3>
                <p className="text-sm text-slate-600">Ensuring respectful use of our services</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              {/* Brand */}
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="relative">
                    <BarChart3 className="h-8 w-8 text-primary" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-lime-400 rounded-full"></div>
                  </div>
                  <span className="text-xl font-semibold text-[#3B82F6]">DataInsight</span>
                </div>
                <p className="text-sm text-slate-600 mb-4">
                  Turn marketing data into decisions.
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
                    <button
                      onClick={onGetStarted}
                      className="text-slate-600 hover:text-[#3B82F6] transition-colors text-sm"
                    >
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
                    <button
                      onClick={onPrivacyPolicy}
                      className="text-slate-600 hover:text-[#3B82F6] transition-colors text-sm"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <span className="text-slate-600 text-sm">Terms of Service</span>
                  </li>
                </ul>
              </div>

              {/* Newsletter */}
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Marketing Insights</h4>
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                    required
                  />
                  <Button
                    type="submit"
                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-3"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}