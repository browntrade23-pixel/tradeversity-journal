/* Cerebra by TDV: connection to Cerebra's OWN Supabase project (separate accounts from TRADEVERSITY).
   Public values only (the anon key is meant to be public; the database is protected by row-level security).
   Empty SB_URL / SB_KEY = accounts "opening soon": login, sign-up and reset pages show a notice, forms are off.
   Fill both after creating the Cerebra project (see tradeversity-server/cerebra/SETUP.md), then bump ?v= in the pages. */
window.CB_CONFIG = {
  SB_URL: "",            // e.g. "https://xxxxxxxxxxxx.supabase.co"
  SB_KEY: "",            // the project's anon / publishable key
  TURNSTILE: "0x4AAAAAAGTiqA6fP9YjsjZD", // Cloudflare Turnstile site key (public), same widget as TRADEVERSITY
  CODE_SEC: 120,         // email codes expire after 2 minutes (must match Supabase → Email OTP expiration)
  TERMS_VERSION: "2026-12-02"
};
