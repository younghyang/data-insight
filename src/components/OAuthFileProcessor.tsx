import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { getApiUrl, getApiHeaders } from '../utils/api';
import { getSupabaseClient } from '../utils/supabase/client';

interface OAuthFileProcessorProps {
  onComplete: (analysisId: string, fileName: string) => void;
  onError: () => void;
}

export function OAuthFileProcessor({ onComplete, onError }: OAuthFileProcessorProps) {
  useEffect(() => {
    const processFiles = async () => {
      try {
        console.log('🚀 [OAuthFileProcessor] Starting file processing after OAuth...');
        
        // Get user session
        const supabase = getSupabaseClient();
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          console.error('❌ [OAuthFileProcessor] No user session found');
          // Clean up on failure
          cleanupStorage();
          onError();
          return;
        }
        
        const user = {
          id: session.user.id,
          name: session.user.user_metadata?.full_name || session.user.email || 'User',
          email: session.user.email || '',
          photoUrl: session.user.user_metadata?.avatar_url,
        };
        
        console.log('✅ [OAuthFileProcessor] User session found:', user.email);
        
        // Retrieve stored files from localStorage (single key only)
        const pendingFilesJson = localStorage.getItem('oauthPendingFiles');
        
        if (!pendingFilesJson) {
          console.error('❌ [OAuthFileProcessor] CRITICAL: No pending files found in localStorage');
          console.error('   → Expected key: oauthPendingFiles');
          console.error('   → This means files were not saved before OAuth redirect');
          console.error('   → Check UploadInterface.tsx to ensure localStorage.setItem is called');
          
          // Clean up on failure
          cleanupStorage();
          
          // Show user-friendly error
          alert('Your files could not be restored after sign-in. Please upload again.');
          onError();
          return;
        }
        
        console.log('✅ [OAuthFileProcessor] Found oauthPendingFiles in localStorage');
        
        let fileDataArray;
        try {
          fileDataArray = JSON.parse(pendingFilesJson);
          console.log(`📦 [OAuthFileProcessor] Parsed ${fileDataArray.length} files from storage:`, {
            fileNames: fileDataArray.map((f: any) => f.name),
            totalSize: fileDataArray.reduce((sum: number, f: any) => sum + f.size, 0)
          });
        } catch (parseError) {
          console.error('❌ [OAuthFileProcessor] Failed to parse pendingFiles JSON:', parseError);
          console.error('   → Stored data may be corrupted or too large');
          
          // Clean up on failure
          cleanupStorage();
          
          // Show user-friendly error
          alert('Your files could not be restored after sign-in (data corrupted). Please upload again.');
          onError();
          return;
        }
        
        // Convert base64 back to File objects
        console.log('🔄 [OAuthFileProcessor] Converting base64 back to File objects...');
        const files: File[] = fileDataArray.map((fileData: any, index: number) => {
          // Convert base64 to blob
          const byteString = atob(fileData.data.split(',')[1]);
          const mimeString = fileData.data.split(',')[0].split(':')[1].split(';')[0];
          const ab = new ArrayBuffer(byteString.length);
          const ia = new Uint8Array(ab);
          for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
          }
          const blob = new Blob([ab], { type: mimeString });
          
          // Create File from Blob
          const file = new File([blob], fileData.name, { type: fileData.type });
          console.log(`  ✅ [${index + 1}/${fileDataArray.length}] Restored: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
          return file;
        });
        
        console.log(`✅ [OAuthFileProcessor] Successfully converted ${files.length} files from base64`);
        
        // Upload ALL files in parallel
        console.log('📤 [OAuthFileProcessor] Starting parallel upload...');
        const uploadPromises = files.map(async (file, index) => {
          console.log(`  📤 [${index + 1}/${files.length}] Uploading: ${file.name}...`);
          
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
            console.error(`❌ [${index + 1}/${files.length}] Upload failed for ${file.name}:`, result);
            throw new Error(result.details || result.error || `Upload failed for ${file.name}`);
          }
          
          // Validate response has required fields
          if (!result.analysisId) {
            console.error(`❌ [${index + 1}/${files.length}] Invalid response for ${file.name}:`, result);
            throw new Error(`Server response missing analysisId for ${file.name}`);
          }

          console.log(`  ✅ [${index + 1}/${files.length}] Upload successful: ${file.name} → analysisId: ${result.analysisId}`);

          return {
            success: true,
            fileName: file.name,
            analysisId: result.analysisId,
            analysis: result.analysis,
          };
        });

        const results = await Promise.all(uploadPromises);
        console.log(`✅ [OAuthFileProcessor] All ${results.length} files uploaded successfully`);
        
        // Use the first file as primary
        const primaryResult = results[0];
        console.log(`📊 [OAuthFileProcessor] Primary file: ${primaryResult.fileName} (${primaryResult.analysisId})`);
        
        // Store additional analyses
        if (results.length > 1) {
          const additionalAnalyses = results.slice(1).map(r => ({
            analysisId: r.analysisId,
            fileName: r.fileName,
            analysis: r.analysis
          }));
          
          localStorage.setItem('additionalAnalyses', JSON.stringify(additionalAnalyses));
          console.log(`📊 [OAuthFileProcessor] Stored ${additionalAnalyses.length} additional analyses in localStorage`);
        }

        // Save participant
        try {
          console.log('👤 [OAuthFileProcessor] Saving participant:', user.email);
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
          console.log('✅ [OAuthFileProcessor] Participant saved successfully');
        } catch (participantError) {
          console.error('⚠️ [OAuthFileProcessor] Error saving participant (non-fatal):', participantError);
        }

        // Clean up stored files on SUCCESS
        cleanupStorage();
        
        // Complete!
        console.log('🎉 [OAuthFileProcessor] File processing complete! Navigating to dashboard...');
        onComplete(primaryResult.analysisId, primaryResult.fileName);
        
      } catch (error) {
        console.error('❌ [OAuthFileProcessor] FATAL ERROR during file processing:', error);
        if (error instanceof Error) {
          console.error('   → Error message:', error.message);
          console.error('   → Error stack:', error.stack);
        }
        
        // Clean up stored files on FAILURE
        cleanupStorage();
        
        // Show user-friendly error
        alert('An error occurred while processing your files. Please try uploading again.');
        onError();
      }
    };
    
    // Helper function to clean up all OAuth-related storage
    const cleanupStorage = () => {
      console.log('🧹 [OAuthFileProcessor] Cleaning up storage...');
      
      // Remove file data
      localStorage.removeItem('oauthPendingFiles');
      
      // Remove OAuth flags
      sessionStorage.removeItem('redirectAfterAuth');
      sessionStorage.removeItem('oauthInitiatedFrom');
      sessionStorage.removeItem('proceedWithAnalysisAfterAuth');
      
      console.log('✅ [OAuthFileProcessor] Storage cleaned up');
    };
    
    processFiles();
  }, [onComplete, onError]);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
      <div className="text-center">
        <div className="mx-auto w-20 h-20 mb-6 bg-[#3B82F6] rounded-2xl flex items-center justify-center">
          <Loader2 className="h-10 w-10 text-white animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          Processing Your Data...
        </h2>
        <p className="text-slate-600">
          Please wait while we analyze your files
        </p>
      </div>
    </div>
  );
}