import React, { useState, useCallback, DragEvent } from 'react';
import { Upload, FileText, X, BarChart3, ChevronLeft, FileSpreadsheet } from 'lucide-react';
import { Button } from './ui/button';
import { GoogleSignInModal } from './GoogleSignInModal';
import { useNotification } from '../contexts/NotificationContext';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import type { User } from '@supabase/supabase-js';

// 🔍 PERSISTENT LOGGING
const logToPersistentStorage = (message: string, data?: any) => {
  const logs = JSON.parse(sessionStorage.getItem('auth_debug_logs') || '[]');
  logs.push({
    timestamp: new Date().toISOString(),
    message,
    data
  });
  if (logs.length > 50) logs.shift();
  sessionStorage.setItem('auth_debug_logs', JSON.stringify(logs));
  console.log(message, data || '');
};

// Helper functions for API calls
const getApiUrl = (endpoint: string) => {
  return `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/${endpoint}`;
};

const getApiHeaders = () => {
  return {
    'Authorization': `Bearer ${publicAnonKey}`
  };
};

interface UploadInterfaceProps {
  user: User | null;
  authLoading: boolean;
  onFileUpload: (analysisId: string, fileName: string) => void;
  onBack: () => void;
}

export function UploadInterface({ user, authLoading, onFileUpload, onBack }: UploadInterfaceProps) {
  const { addNotification } = useNotification();
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const MAX_FILES = 4;
  
  // 🔍 Log when component mounts and when modal state changes
  React.useEffect(() => {
    logToPersistentStorage('📍 [UPLOAD] UploadInterface mounted', {
      hasUser: !!user,
      authLoading,
      email: user?.email,
      route: window.location.pathname
    });
    
    return () => {
      logToPersistentStorage('📍 [UPLOAD] UploadInterface UNMOUNTED', {
        route: window.location.pathname
      });
    };
  }, []);
  
  React.useEffect(() => {
    if (showSignInModal) {
      logToPersistentStorage('🚨 [TRIGGER - UPLOAD] Sign-in modal OPENED from UploadInterface', {
        hasUser: !!user,
        authLoading,
        email: user?.email,
        selectedFilesCount: selectedFiles.length,
        route: window.location.pathname,
        stack: new Error().stack // Capture stack trace to see what triggered it
      });
    }
  }, [showSignInModal]);
  
  // 🚨 CRITICAL: Block all auth prompts while authLoading === true
  React.useEffect(() => {
    if (authLoading) {
      logToPersistentStorage('⏳ [UPLOAD] Auth still loading, blocking UI interactions', {
        hasUser: !!user,
        route: window.location.pathname
      });
    }
  }, [authLoading]);

  const handleDrag = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragOut = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    handleFileSelection(files);
  }, [selectedFiles]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFileSelection(files);
  };

  const handleFileSelection = (files: File[]) => {
    if (files.length === 0) return;

    // Filter for CSV and XLSX files only
    const validFiles = files.filter(file => {
      const fileName = file.name.toLowerCase();
      return fileName.endsWith('.csv') || fileName.endsWith('.xlsx');
    });
    
    if (validFiles.length === 0) {
      addNotification('error', 'Please upload CSV or XLSX files only');
      return;
    }

    // Check for files that are too large
    const sizeValidFiles = validFiles.filter(file => {
      if (file.size > 100 * 1024 * 1024) {
        addNotification('error', `${file.name} is too large (max 100MB)`);
        return false;
      }
      return true;
    });

    if (sizeValidFiles.length === 0) return;

    // Add files, respecting the max limit
    const currentCount = selectedFiles.length;
    const availableSlots = MAX_FILES - currentCount;
    
    if (availableSlots === 0) {
      addNotification('error', `Maximum ${MAX_FILES} files allowed`);
      return;
    }

    const filesToAdd = sizeValidFiles.slice(0, availableSlots);
    const newFiles = [...selectedFiles, ...filesToAdd];
    
    setSelectedFiles(newFiles);

    if (sizeValidFiles.length > availableSlots) {
      addNotification('info', `Only ${availableSlots} file(s) added (max ${MAX_FILES})`);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  // Step 1: When "Analyze Data" is clicked, check if signed in
  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) return;
    
    // 🔐 CRITICAL: Check the global user state from App.tsx
    console.log('🔍 [TRIGGER 3] handleAnalyze called - Checking auth state:', {
      hasUser: !!user,
      authLoading,
      email: user?.email,
      route: window.location.pathname
    });
    
    // 🚨 BLOCK if still loading auth
    if (authLoading) {
      console.log('⏳ [TRIGGER 3] Auth still loading, blocking analyze action');
      return;
    }
    
    if (user) {
      // ✅ User is signed in - proceed with analysis
      const userInfo = {
        id: user.id,
        name: user.user_metadata?.full_name || user.email || 'User',
        email: user.email || '',
        photoUrl: user.user_metadata?.avatar_url,
      };
      console.log('✅ [TRIGGER 3] User is signed in, proceeding with analysis - NO sign-in modal:', userInfo.email);
      proceedWithAnalysis(userInfo);
    } else {
      // ❌ User is NOT signed in - store files and show sign-in modal
      console.log('🚨 [TRIGGER 3] No user session - OPENING sign-in modal');
      
      // 🚨 CRITICAL: Store files DIRECTLY to oauthPendingFiles (single key only)
      try {
        const fileDataArray = await Promise.all(
          selectedFiles.map(async (file) => ({
            name: file.name,
            size: file.size,
            type: file.type,
            data: await fileToBase64(file)
          }))
        );
        
        localStorage.setItem('oauthPendingFiles', JSON.stringify(fileDataArray));
        console.log(`💾 [STORAGE] Stored ${fileDataArray.length} files in localStorage (key: oauthPendingFiles):`, {
          fileNames: fileDataArray.map(f => f.name),
          totalSize: fileDataArray.reduce((sum, f) => sum + f.size, 0),
        });
      } catch (storageError) {
        console.error('❌ [STORAGE] Failed to save files - may be too large:', storageError);
        // Show error toast
        const { toast } = await import('./ui/sonner');
        toast.error('Files are too large to save during sign-in. Please try smaller files.');
        return;
      }
      
      // Show sign-in modal - will trigger OAuth which redirects to dashboard
      console.log('🚨 [TRIGGER 3] Setting showSignInModal = true');
      setShowSignInModal(true);
    }
  };

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Step 2: After sign-in (or skip), proceed with upload and save participant
  const proceedWithAnalysis = async (user: { id: string; name: string; email: string; photoUrl?: string } | null) => {
    try {
      // Clear all goals when starting a new analysis
      localStorage.removeItem('smartGoals');
      console.log('🧹 [NEW ANALYSIS] Cleared all previous goals from localStorage');
      
      // Upload ALL files in parallel for instant display
      const uploadPromises = selectedFiles.map(async (file, index) => {
        const formData = new FormData();
        formData.append('csv_file', file);

        const response = await fetch(getApiUrl('upload-csv'), {
          method: 'POST',
          headers: {
            'Authorization': getApiHeaders()['Authorization']
          },
          body: formData
        });

        const result = await response.json();

        if (!response.ok) {
          console.error(`Server error for ${file.name}:`, result);
          throw new Error(result.details || result.error || `Upload failed for ${file.name}`);
        }
        
        // Validate response has required fields
        if (!result.analysisId) {
          console.error(`Invalid response for ${file.name}:`, result);
          throw new Error(`Server response missing analysisId for ${file.name}`);
        }

        return {
          success: true,
          fileName: file.name,
          analysisId: result.analysisId,
          analysis: result.analysis,
          index
        };
      });

      // Wait for all uploads to complete in parallel using allSettled
      const settledResults = await Promise.allSettled(uploadPromises);
      
      // Filter out successful results
      const results = settledResults
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map(result => result.value);
      
      // Log any failed uploads
      const failedResults = settledResults.filter(result => result.status === 'rejected');
      if (failedResults.length > 0) {
        failedResults.forEach((result, index) => {
          console.error(`Failed to upload file ${index + 1}:`, result.reason);
        });
      }
      
      // Validate we have at least one successful result
      if (!results || results.length === 0) {
        throw new Error('No files were successfully uploaded');
      }
      
      // Use the first file as primary
      const primaryResult = results[0];
      
      // Double-check primaryResult exists and has required fields
      if (!primaryResult || !primaryResult.analysisId || !primaryResult.fileName) {
        throw new Error('Invalid upload result - missing required data');
      }
      
      // Clean up any old pending file data
      localStorage.removeItem('additionalCsvFiles');
      (window as any).__pendingCsvFiles = undefined;
      
      // Store all analysis data for MultiChartManager to load instantly
      if (results.length > 1) {
        const additionalAnalyses = results.slice(1).map(r => ({
          analysisId: r.analysisId,
          fileName: r.fileName,
          analysis: r.analysis
        }));
        
        localStorage.setItem('additionalAnalyses', JSON.stringify(additionalAnalyses));
        console.log(`📊 Stored ${additionalAnalyses.length} additional analyses for instant loading`);
      }

      // If user signed in, save them as a participant
      if (user) {
        try {
          console.log('👤 Saving participant:', user);
          await fetch(getApiUrl(`participants/${primaryResult.analysisId}`), {
            method: 'POST',
            headers: {
              ...getApiHeaders(),
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              participants: [{
                id: user.id,
                name: user.name,
                email: user.email,
                photoUrl: user.photoUrl
              }]
            })
          });
          console.log('✅ Participant saved successfully');
        } catch (participantError) {
          console.error('Error saving participant:', participantError);
          // Don't fail the analysis if participant save fails
        }
      }

      // Upload successful - proceed to results
      onFileUpload(primaryResult.analysisId, primaryResult.fileName);

    } catch (error) {
      console.error('Upload error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Upload failed';
      addNotification('error', `Upload error: ${errorMsg}`);
    }
  };

  const handleSignInComplete = (user: { id: string; name: string; email: string; photoUrl?: string }) => {
    console.log('🎉 Sign-in complete:', user);
    setShowSignInModal(false);
    // Proceed with analysis and save user as participant
    proceedWithAnalysis(user);
  };

  const handleSkipSignIn = () => {
    console.log('⏭️  User skipped sign-in');
    setShowSignInModal(false);
    // Proceed with analysis without participant
    proceedWithAnalysis(null);
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.toLowerCase().split('.').pop();
    if (extension === 'xlsx') {
      return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
    }
    return <FileText className="h-5 w-5 text-blue-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Logo Header - Clickable to return to home */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity group"
            aria-label="Return to home"
          >
            <div className="relative">
              <BarChart3 className="h-7 w-7 md:h-8 md:w-8 text-[#3B82F6]" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 md:w-3 md:h-3 bg-lime-400 rounded-full animate-pulse"></div>
            </div>
            <span className="text-lg md:text-xl font-semibold text-[#3B82F6] group-hover:text-[#2563EB] transition-colors">
              DataInsight
            </span>
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 md:py-20 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
            Upload Your Data
          </h1>
          <p className="text-base md:text-lg text-slate-600">
            Bring all your channel data together in one clear view.
          </p>
        </div>

        {/* ⚠️ CRITICAL: Show sign-in prompt if user is NOT signed in */}
        {!user && (
          <div className="bg-blue-50 border-2 border-[#3B82F6] rounded-2xl p-8 md:p-10 mb-8 text-center">
            <div className="mx-auto w-16 h-16 mb-4 bg-[#3B82F6] rounded-2xl flex items-center justify-center">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">
              Please Sign In First
            </h2>
            <p className="text-base text-slate-600 mb-6">
              You need to sign in with Google before uploading and analyzing data.
            </p>
            <Button
              onClick={() => {
                console.log('🔍 [TRIGGER 4] Sign In button clicked on /upload banner');
                console.log('  → authLoading:', authLoading);
                console.log('  → user:', user);
                console.log('  → route:', window.location.pathname);
                console.log('  → Setting showSignInModal = true');
                setShowSignInModal(true);
              }}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              Sign In with Google
            </Button>
          </div>
        )}

        {/* Main Upload Card - Only show if user is signed in */}
        {user && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            {/* Upload Drop Zone */}
            <div
              className={`border-2 border-dashed rounded-xl p-8 md:p-12 text-center transition-all mb-8 ${
                isDragOver 
                  ? 'border-[#3B82F6] bg-blue-50/50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              onDrag={handleDrag}
              onDragStart={handleDrag}
              onDragEnd={handleDrag}
              onDragOver={handleDrag}
              onDragEnter={handleDragIn}
              onDragLeave={handleDragOut}
              onDrop={handleDrop}
            >
              {/* Upload Icon */}
              <div className="mx-auto w-16 h-16 mb-6 bg-blue-50 rounded-2xl flex items-center justify-center">
                <Upload className="h-8 w-8 text-[#3B82F6]" />
              </div>
              
              {/* Upload Text */}
              <p className="text-lg text-slate-700 mb-6 font-medium">
                Drag .csv or .xlsx files here
              </p>
              
              {/* Select Files Button */}
              <input
                type="file"
                accept=".csv, .xlsx"
                onChange={handleFileInput}
                className="hidden"
                id="file-upload"
                multiple
              />
              
              <button
                onClick={() => document.getElementById('file-upload')?.click()}
                className="inline-flex items-center text-slate-600 hover:text-[#3B82F6] transition-colors text-sm font-medium mb-4 px-4 py-2 border border-slate-300 rounded-lg hover:border-[#3B82F6]"
              >
                <span className="text-xl mr-2">+</span>
                Select files
              </button>
              
              {/* Helper Text */}
              <p className="text-sm text-slate-500 mb-6">
                Up to {MAX_FILES} files
              </p>

              {/* Selected Files - Inside Drop Zone */}
              {selectedFiles.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4 text-left">
                    Selected files ({selectedFiles.length}/{MAX_FILES})
                  </h3>
                  <div className="space-y-2">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors group"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {/* File Icon */}
                          {getFileIcon(file.name)}
                          
                          {/* File Name */}
                          <span className="text-sm text-slate-700 font-medium truncate">
                            {file.name}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {/* File Size */}
                          <span className="text-xs text-slate-500 whitespace-nowrap">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                          
                          {/* Remove Button */}
                          <button
                            onClick={() => handleRemoveFile(index)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Analyze Button */}
            <Button
              size="lg"
              onClick={handleAnalyze}
              disabled={selectedFiles.length === 0}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold py-6 rounded-xl text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Analyze Data
            </Button>
          </div>
        )}
      </div>

      {/* Google Sign-In Modal */}
      <GoogleSignInModal
        isOpen={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        onSignInComplete={handleSignInComplete}
        onSkip={handleSkipSignIn}
      />
    </div>
  );
}