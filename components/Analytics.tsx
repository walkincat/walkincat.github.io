import { CF_BEACON_TOKEN, GA_MEASUREMENT_ID, SITE_URL } from "@/lib/site";

const LIVE_HOST = new URL(SITE_URL).hostname;

// The host is checked in the browser because the same files in out/ are served by the live site, local servers and CI.
// Client-side navigation is counted by both vendors' scripts, which listen to history changes;
// sending page_view here as well would count those pages twice.
const ANALYTICS_SCRIPT = `(function(){if(location.hostname!==${JSON.stringify(LIVE_HOST)})return;
function load(src,set){var s=document.createElement("script");s.async=true;set&&set(s);s.src=src;document.head.appendChild(s)}
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config",${JSON.stringify(GA_MEASUREMENT_ID)});
load("https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}");
load("https://static.cloudflareinsights.com/beacon.min.js",function(s){s.type="module";s.setAttribute("data-cf-beacon",${JSON.stringify(JSON.stringify({ token: CF_BEACON_TOKEN }))})});
})();`;

/** GA4 and Cloudflare Web Analytics, loaded on walkincat.org only. */
export function Analytics() {
  return <script id="wc-analytics" dangerouslySetInnerHTML={{ __html: ANALYTICS_SCRIPT }} />;
}
