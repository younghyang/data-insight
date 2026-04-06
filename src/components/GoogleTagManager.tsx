import { useEffect } from 'react';

export function GoogleTagManager() {
  useEffect(() => {
    // Check if GTM script is already added to avoid duplicates
    if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) {
      return;
    }

    // Add GTM script to <head> as high as possible
    const script = document.createElement('script');
    script.innerHTML = `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','GTM-WHLFC8L5');
    `;
    
    // Insert as the first element in <head>
    const firstHeadElement = document.head.firstChild;
    if (firstHeadElement) {
      document.head.insertBefore(script, firstHeadElement);
    } else {
      document.head.appendChild(script);
    }

    console.log('✅ Google Tag Manager initialized with ID: GTM-WHLFC8L5');
  }, []);

  // Render the noscript iframe fallback
  return (
    <noscript>
      <iframe 
        src="https://www.googletagmanager.com/ns.html?id=GTM-WHLFC8L5"
        height="0" 
        width="0" 
        style={{ display: 'none', visibility: 'hidden' }}
      />
    </noscript>
  );
}
