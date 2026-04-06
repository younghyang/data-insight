Yes — there are multiple problems in this code.

What’s wrong
1. You only process OAuth on landing

This line is breaking your new flow:

if (currentState !== 'landing') {
  console.log('⏭️ [App.tsx] Not on landing page - skipping auth redirect logic');
  return;
}

Since Google now returns to /dashboard, this code exits immediately and never handles the OAuth result.

2. You still redirect to upload

These lines are outdated for your new flow:

if (session?.user && redirectAfterAuth === 'upload' && currentState === 'landing') {
  ...
  setCurrentState('upload');
  window.history.pushState({}, '', '/upload');
  return;
}

and:

if (redirectAfterAuth === 'upload') {
  ...
  setCurrentState('upload');
  window.history.pushState({}, '', '/upload');
}

You said the desired flow is now:

Google sign-in → dashboard

So these lines are wrong.

3. Your listener ignores auth events on dashboard

This block is also wrong now:

if (currentState === 'landing') {
  ...
} else {
  console.log('⏭️ [App.tsx] Auth event but not on landing - ignoring redirect');
}

If the user comes back on /dashboard, you are explicitly ignoring the auth event.

4. Your flag name is stale

You still use:

redirectAfterAuth === 'upload'

That no longer matches your intended flow.

What to change
Replace this:
if (currentState !== 'landing') {
  console.log('⏭️ [App.tsx] Not on landing page - skipping auth redirect logic');
  return;
}
With this:
const isAuthReturnPage =
  currentState === 'landing' ||
  currentState === 'dashboard' ||
  currentState === 'upload';

And only skip if not one of those.

Replace this:
if (session?.user && redirectAfterAuth === 'upload' && currentState === 'landing') {
  console.log('✅ [App.tsx] OAuth complete - redirecting to upload page');
  sessionStorage.removeItem('redirectAfterAuth');
  sessionStorage.removeItem('oauthInitiatedFrom');
  setCurrentState('upload');
  window.history.pushState({}, '', '/upload');
  return;
}
With this:
if (session?.user && redirectAfterAuth === 'dashboard') {
  console.log('✅ [App.tsx] OAuth complete - redirecting to dashboard');
  sessionStorage.removeItem('redirectAfterAuth');
  sessionStorage.removeItem('oauthInitiatedFrom');
  sessionStorage.removeItem('proceedWithAnalysisAfterAuth');
  setCurrentState('dashboard');
  window.history.replaceState({}, '', '/dashboard');
  return;
}
Replace this whole listener block:
if (currentState === 'landing') {
  if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user) {
    let redirectAfterAuth = sessionStorage.getItem('redirectAfterAuth');
    
    if (redirectAfterAuth === 'upload') {
      console.log('✅ [App.tsx] Redirecting to upload page via auth listener');
      sessionStorage.removeItem('redirectAfterAuth');
      sessionStorage.removeItem('oauthInitiatedFrom');
      setCurrentState('upload');
      window.history.pushState({}, '', '/upload');
    }
  }
} else {
  console.log('⏭️ [App.tsx] Auth event but not on landing - ignoring redirect');
}
With this:
if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user) {
  const redirectAfterAuth = sessionStorage.getItem('redirectAfterAuth');

  if (redirectAfterAuth === 'dashboard') {
    console.log('✅ [App.tsx] Redirecting to dashboard via auth listener');
    sessionStorage.removeItem('redirectAfterAuth');
    sessionStorage.removeItem('oauthInitiatedFrom');
    sessionStorage.removeItem('proceedWithAnalysisAfterAuth');
    setCurrentState('dashboard');
    window.history.replaceState({}, '', '/dashboard');
  }
}
Also update wherever you set the flag

Right now you likely have:

sessionStorage.setItem('redirectAfterAuth', 'upload');

Change it to:

sessionStorage.setItem('redirectAfterAuth', 'dashboard');
Biggest issue in one sentence

Your code is still built for:

OAuth return → landing → upload

But your new flow is:

OAuth return → dashboard

So the auth handler is skipping the callback and still trying to route to upload.

What Figma AI should do

Use this exact prompt:

Update the auth redirect logic to support the new flow:

Desired flow:
- User clicks Analyze Data
- If not signed in, start Google OAuth
- After successful sign-in, go directly to /dashboard

Fix the current code:
1. Remove the guard that only processes OAuth redirects on currentState === 'landing'
2. Allow OAuth callback/session handling on landing, upload, and dashboard
3. Replace all redirectAfterAuth === 'upload' logic with redirectAfterAuth === 'dashboard'
4. Replace all redirects to /upload after OAuth with redirects to /dashboard
5. Do not ignore auth state changes when currentState is dashboard
6. Clear redirectAfterAuth, oauthInitiatedFrom, and proceedWithAnalysisAfterAuth after successful redirect
7. Use window.history.replaceState when redirecting after OAuth

If you paste the code where redirectAfterAuth gets set, I’ll tell you exactly what to change there too.