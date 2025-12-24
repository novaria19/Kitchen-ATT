// Google OAuth Configuration
// The Client ID is now loaded from environment variables (.env file)
// This keeps your credentials secure and out of version control

// For local development: Add your Client ID to .env file
// For production (Netlify): Add VITE_GOOGLE_CLIENT_ID in Netlify environment variables

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID_HERE.apps.googleusercontent.com';

// Get your Client ID from: https://console.cloud.google.com/apis/credentials
// Make sure to add your authorized JavaScript origins in Google Cloud Console:
// - http://localhost:5173 (for development)
// - Your production domain (when deploying)
