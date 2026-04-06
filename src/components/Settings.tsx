import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { BarChart3, ArrowLeft, Mail, Bell, MessageSquare, TrendingUp, Save, Check } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface SettingsProps {
  onBack: () => void;
  onLogoClick?: () => void;
}

export function Settings({ onBack, onLogoClick }: SettingsProps) {
  const [emailPreferences, setEmailPreferences] = useState({
    productUpdates: true,
    insightsTips: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load saved preferences on mount
  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/email-preferences`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.preferences) {
          setEmailPreferences(data.preferences);
        }
      }
    } catch (error) {
      console.error('Error loading email preferences:', error);
    }
  };

  const savePreferences = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/email-preferences`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ preferences: emailPreferences }),
        }
      );

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        console.error('Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving email preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const togglePreference = (key: keyof typeof emailPreferences) => {
    setEmailPreferences(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const unsubscribeFromAll = () => {
    setEmailPreferences({
      productUpdates: false,
      insightsTips: false,
    });
  };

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
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <Button
              onClick={onBack}
              variant="outline"
              className="flex items-center gap-2 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Email Preferences
            </h1>
            <p className="text-lg text-slate-600">
              Manage your email notifications and stay in control of your inbox.
            </p>
          </div>

          {/* Settings Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#3B82F6] to-[#2563EB] p-6">
              <div className="flex items-center gap-3 text-white">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Notification Settings</h2>
                  <p className="text-sm text-blue-100">Choose what you want to hear about</p>
                </div>
              </div>
            </div>

            {/* Settings List */}
            <div className="p-6 space-y-4">
              {/* Product Updates */}
              <div className="flex items-start justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Bell className="w-5 h-5 text-[#3B82F6]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 mb-1">Product Updates</h3>
                    <p className="text-sm text-slate-600">
                      Important updates about DataInsight and new features.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => togglePreference('productUpdates')}
                  className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0 ml-4 ${
                    emailPreferences.productUpdates ? 'bg-[#3B82F6]' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                      emailPreferences.productUpdates ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Insights & Tips */}
              <div className="flex items-start justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <MessageSquare className="w-5 h-5 text-pink-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 mb-1">Insights & Tips</h3>
                    <p className="text-sm text-slate-600">
                      Occasional marketing emails with marketing insights and product announcements.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => togglePreference('insightsTips')}
                  className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0 ml-4 ${
                    emailPreferences.insightsTips ? 'bg-[#3B82F6]' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                      emailPreferences.insightsTips ? 'translate-x-7' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-slate-50 p-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
                <button
                  onClick={unsubscribeFromAll}
                  className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
                >
                  Unsubscribe from all emails
                </button>
                <Button
                  onClick={savePreferences}
                  disabled={isSaving}
                  className={`bg-[#3B82F6] hover:bg-[#2563EB] text-white px-8 py-2.5 rounded-lg font-medium transition-all ${
                    saveSuccess ? 'bg-green-500 hover:bg-green-600' : ''
                  }`}
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : saveSuccess ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Saved!
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Preferences
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-[#3B82F6] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">i</span>
              </div>
              <div>
                <p className="text-sm text-slate-700">
                  <strong>Note:</strong> Even if you unsubscribe from marketing emails, we'll still send you important account-related notifications such as security alerts and critical product updates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}