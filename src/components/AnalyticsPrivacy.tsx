import { useState } from "react";
import { readConsent, setConsent } from "@/utils/analytics";

const AnalyticsPrivacy = () => {
  const [choice, setChoice] = useState(readConsent);
  const [open, setOpen] = useState(() => readConsent() === null);
  const choose = (value: "granted" | "denied") => { setConsent(value); setChoice(value); setOpen(false); };
  return (
    <aside aria-label="Analytics privacy settings" className="fixed bottom-4 left-4 z-[110] max-w-[calc(100vw-2rem)] font-body">
      {open ? (
        <section aria-labelledby="analytics-privacy-title" className="w-[360px] max-w-full max-h-[75vh] overflow-y-auto rounded-xl border border-primary/30 bg-background p-4 text-foreground shadow-lg">
          <h2 id="analytics-privacy-title" className="font-heading text-sm font-semibold">Analytics & privacy</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">With your permission, this portfolio uses Google Analytics 4 to measure visits, time spent, traffic sources and interactions with projects, videos, the résumé and external links. Analytics cookies help recognize repeat visits and expire after up to 180 days. Google processes device/browser and usage information, approximate location and pseudonymous identifiers. No advertising analytics, email addresses or names are intentionally sent. Analytics is optional; rejecting it does not limit the website.</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">You can change your choice here at any time. Learn more in <a className="underline text-primary" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's Privacy Policy</a> and <a className="underline text-primary" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses site data</a>.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="flex-1 rounded-md border border-primary/40 px-3 py-2 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary" onClick={() => choose("denied")}>Reject analytics</button>
            <button type="button" className="flex-1 rounded-md border border-primary/40 px-3 py-2 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-primary" onClick={() => choose("granted")}>Accept analytics</button>
          </div>
          {choice !== null && <button type="button" className="mt-2 text-xs text-muted-foreground underline" onClick={() => setOpen(false)}>Close without changing</button>}
        </section>
      ) : (
        <button type="button" className="rounded-full border border-primary/25 bg-background/95 px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary" onClick={() => setOpen(true)}>Privacy settings</button>
      )}
    </aside>
  );
};
export default AnalyticsPrivacy;
