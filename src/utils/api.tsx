import { projectId, publicAnonKey } from './supabase/info';

// Helper function to generate the correct API URL for all server endpoints
export const getApiUrl = (path: string): string => {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `https://${projectId}.supabase.co/functions/v1/make-server-0115f08a/${cleanPath}`;
};

// Helper function to get common headers
export const getApiHeaders = (includeContentType = false) => {
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${publicAnonKey}`
  };
  
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};