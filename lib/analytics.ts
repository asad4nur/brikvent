// The GTM container (BrikVent Website). Override with NEXT_PUBLIC_GTM_ID if it ever moves.
export const gtmId = process.env.NEXT_PUBLIC_GTM_ID || "GTM-5N5FKT25";
// Only the live site sends analytics; local and Vercel preview builds don't.
export const trackPage = process.env.VERCEL_ENV === "production";
// Meta Pixel, GA4 and the signup events all live inside the container.
export const gtmScript = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`;
