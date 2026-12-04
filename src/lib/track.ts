/**
 * Advertising tags: Meta Pixel and Google tag (Google Ads).
 * IDs can be changed with NEXT_PUBLIC_* env vars; Google Ads conversion labels are
 * optional (from Google Ads → Goals → Conversions) — without them the standard
 * generate_lead / purchase events are still sent.
 */
export const TRACKING = {
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2789439371457665",
  googleTagId: process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "AW-18525988409",
  googleAdsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? "",
  googleAdsPurchaseLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL ?? "",
  /** Off in local development so tests don't count as real visitors. */
  enabled: process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_TRACKING !== "off",
};

type Fbq = (...args: unknown[]) => void;
type Gtag = (...args: unknown[]) => void;

function fbq(...args: unknown[]) {
  const f = (window as unknown as { fbq?: Fbq }).fbq;
  if (typeof f === "function") f(...args);
}

function gtag(...args: unknown[]) {
  const g = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof g === "function") g(...args);
}

export function trackPageView(path: string) {
  if (!TRACKING.enabled) return;
  fbq("track", "PageView");
  gtag("event", "page_view", { page_path: path, page_location: window.location.href });
}

/** Free pass request sent. */
export function trackLead(form: string) {
  if (!TRACKING.enabled) return;
  fbq("track", "Lead", { content_name: form });
  gtag("event", "generate_lead", { form });
  if (TRACKING.googleAdsLeadLabel) gtag("event", "conversion", { send_to: `${TRACKING.googleTagId}/${TRACKING.googleAdsLeadLabel}` });
}

/** Store order paid — sent once per order, even if the receipt page is reloaded. */
export function trackPurchase(orderNumber: string, value: number) {
  if (!TRACKING.enabled) return;
  const key = `fb-purchase-tracked-${orderNumber}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    /* private mode: may count twice on reload, acceptable */
  }
  fbq("track", "Purchase", { value, currency: "CAD" }, { eventID: orderNumber });
  gtag("event", "purchase", { transaction_id: orderNumber, value, currency: "CAD" });
  if (TRACKING.googleAdsPurchaseLabel) {
    gtag("event", "conversion", { send_to: `${TRACKING.googleTagId}/${TRACKING.googleAdsPurchaseLabel}`, value, currency: "CAD", transaction_id: orderNumber });
  }
}
