import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// next.config is evaluated before Next loads .env files, so load them here:
// FREEBIRD_API_URL decides which host may serve article photos.
loadEnvConfig(process.cwd());

/** Old PHP site URLs → new pages (301), so search rankings and saved links keep working. */
const LEGACY: Record<string, string> = {
  "/index.php": "/",
  "/index12.php": "/",
  "/about.php": "/about",
  "/memberships.php": "/memberships",
  "/memberships-plan.php": "/memberships",
  "/membership-plans-client.php": "/memberships",
  "/membership_signup.php": "/join",
  "/membership_signup_client.php": "/join",
  "/corporate-membership.php": "/corporate",
  "/personal-training.php": "/personal-training",
  "/book_consultation.php": "/personal-training",
  "/online-training.php": "/online-training",
  "/rehab.php": "/rehab",
  "/book_rehab.php": "/rehab",
  "/book-badminton-court.php": "/badminton",
  "/book-badminton.php": "/badminton",
  "/high-spirits-studio.php": "/high-spirits-studio",
  "/transformations.php": "/transformations",
  "/gym-details.php": "/locations",
  "/contact-us.php": "/contact",
  "/career.php": "/careers",
  "/freepass.php": "/free-pass",
  "/calorie-calculator.php": "/calorie-calculator",
  "/store.php": "/store",
  "/product-details.php": "/store",
  "/checkout.php": "/store",
  "/member-login.php": "/app",
  "/member-dashboard.php": "/app",
  "/member-logout.php": "/app",
  "/rehab-query.php": "/rehab",
  "/trial-submit.php": "/free-pass",
  "/send-message.php": "/contact",
  "/thankyou.php": "/",
  "/payment-success.php": "/store",
  "/payment-cancel.php": "/store",
  "/membership_payment_success.php": "/join",
  "/membership_payment_cancel.php": "/join",
  "/membership-free-pending.php": "/join",
  // Addresses on the current freebirdgym.com (and in Google / Meta ads).
  // Query strings such as gclid and utm_* are kept on redirect.
  "/homepage": "/",
  "/membership": "/memberships",
  "/personaltraining": "/personal-training",
  "/online-coaching": "/online-training",
  "/onlinetraining": "/online-training",
  "/the-prime-motion": "/rehab",
  "/corporate-membership": "/corporate",
  "/freepass": "/free-pass",
  "/free-trial": "/free-pass",
  "/contact-us": "/contact",
  "/career": "/careers",
  "/login": "/app",
  "/Login": "/app",
  // Old store sub-pages (product pages are handled by app/store/[slug]).
  "/store/category/:path*": "/store",
  "/store/page/:path*": "/store",
};

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

/** Article photos are served by the CRM (…/storage/…): allow that host for next/image. */
function crmImageHosts() {
  const api = new URL(process.env.FREEBIRD_API_URL ?? "http://127.0.0.1:8001/api/v1");
  const hosts = [{ protocol: api.protocol.replace(":", "") as "http" | "https", hostname: api.hostname, port: api.port, pathname: "/storage/**" }];
  // Local development: Laravel's APP_URL is usually localhost while the API is reached via 127.0.0.1.
  if (api.hostname === "127.0.0.1") hosts.push({ ...hosts[0], hostname: "localhost" });
  return hosts;
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: crmImageHosts(),
    // Next blocks images from private/loopback IPs (SSRF guard). Only relax that when the CRM
    // itself runs on this machine (local development); production uses a public hostname.
    dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(new URL(process.env.FREEBIRD_API_URL ?? "http://127.0.0.1").hostname),
  },
  async redirects() {
    const legacy = Object.entries(LEGACY).map(([source, destination]) => ({ source, destination, permanent: true }));
    // One address for search engines: www.freebirdgym.com → freebirdgym.com (when SITE_URL is the domain).
    const site = new URL(process.env.SITE_URL ?? "http://localhost:3000");
    const www = site.hostname.startsWith("www.") || /^[\d.]+$|^localhost$/.test(site.hostname)
      ? []
      : [{ source: "/:path*", has: [{ type: "host" as const, value: `www.${site.hostname}` }], destination: `${site.origin}/:path*`, permanent: true }];
    return [...www, ...legacy];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
