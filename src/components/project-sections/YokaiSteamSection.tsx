import { ExternalLink } from "lucide-react";
import "./YokaiSteamSection.css";

// Steam symbol vector from Simple Icons (Steam is a Valve trademark).
// Inline SVG keeps the mark sharp and avoids external image requests.
interface SteamSectionProps {
  heading?: string;
  url?: string;
  linkLabel?: string;
  className?: string;
  platform?: "steam" | "itch" | "drive";
}

const YokaiSteamSection = ({
  heading,
  url = "https://store.steampowered.com/app/2817760/Yokai_Tales_Fox/",
  linkLabel = "Wishlist Yokai Tales: Fox on Steam (opens in a new tab)",
  className = "mt-12 sm:mt-16 mb-4",
  platform = "steam",
}: SteamSectionProps) => (
  <section className={`${className} flex flex-col items-center`} aria-label={platform === "drive" ? "Google Drive download" : platform === "itch" ? "itch.io game page" : "Steam store"}>
    <div className="flex w-full max-w-2xl items-center justify-center gap-3 sm:gap-6">
      <span aria-hidden="true" className="h-0.5 flex-1 max-w-[9rem] rounded-full bg-primary/80" />
      <h3 className={`${heading ? "min-w-0 max-w-[85%]" : "shrink-0"} font-heading text-lg sm:text-2xl md:text-3xl font-medium text-foreground text-center`}>
        {heading ? heading : <>Wishlist on <span className="font-bold">Steam</span></>}
      </h3>
      <span aria-hidden="true" className="h-0.5 flex-1 max-w-[9rem] rounded-full bg-primary/80" />
    </div>
    <a
      href={platform === "drive" && !url ? undefined : url}
      aria-disabled={platform === "drive" && !url ? true : undefined}
      target={platform === "drive" && !url ? undefined : "_blank"}
      rel="noopener noreferrer"
      aria-label={platform === "drive" && !url ? "Google Drive download not yet available" : linkLabel}
      className={`yokai-steam-button group mt-7 sm:mt-9 inline-flex max-w-full items-center justify-center gap-3 sm:gap-5 rounded-[2rem] border-2 px-5 py-3.5 sm:rounded-[2.5rem] sm:px-9 sm:py-4 text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background ${platform === "itch" ? "yokai-itch-button" : ""} ${platform === "drive" && !url ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      {platform === "drive" ? (
        <>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 87.3 78" className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
            <path fill="#0066DA" d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0c0 1.55.4 3.1 1.2 4.5z"/>
            <path fill="#00AC47" d="M43.65 25L29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3L1.2 48.5C.4 49.9 0 51.45 0 53h27.5z"/>
            <path fill="#EA4335" d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8z"/>
            <path fill="#00832D" d="M43.65 25L57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2z"/>
            <path fill="#2684FC" d="M59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.4 4.5-1.2z"/>
            <path fill="#FFBA00" d="M73.4 26.5L60.7 4.5c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 59.8 53h27.45c0-1.55-.4-3.1-1.2-4.5z"/>
          </svg>
          <span className="min-w-0 font-heading text-lg font-bold sm:text-2xl">Download on Google Drive</span>
        </>
      ) : platform === "itch" ? (
        <>
          {/* itch.io brand symbol from Simple Icons; inline like the Steam mark. */}
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
            <path d="M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45c1.33 0 2.436-1.102 2.436-2.41c0 1.308 1.07 2.41 2.4 2.41c1.328 0 2.362-1.102 2.362-2.41c0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41c0 1.308 1.034 2.41 2.363 2.41c1.33 0 2.4-1.102 2.4-2.41c0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612c-3.253-.114-5.508-.134-8.87-.133c-3.362 0-7.945.053-8.87.133m6.376 6.477a2.7 2.7 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.8 2.8 0 0 1-1.95-.795a2.6 2.6 0 0 1-.446-.59a2.8 2.8 0 0 1-.486.59a2.8 2.8 0 0 1-1.95.795a.8.8 0 0 1-.264-.052a40 40 0 0 0-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85c1.952.454 5.545.662 9.15.663c3.605 0 7.198-.21 9.15-.664c1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004a40 40 0 0 0-.168-2.95a.9.9 0 0 1-.263.052a2.8 2.8 0 0 1-1.95-.795a2.7 2.7 0 0 1-.486-.59c-.127.22-.265.412-.447.59a2.8 2.8 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.7 2.7 0 0 1-.468-.602a2.7 2.7 0 0 1-.463.602a2.8 2.8 0 0 1-1.95.794h-.16a2.8 2.8 0 0 1-1.95-.793a2.7 2.7 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953A20 20 0 0 1 12 11.253c.72 0 1.438.035 2.125.107c.873-.953 1.578-.95 2.372-.953c.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07c-2.03-.075-3.156-1.55-3.156-3.025c-1.124.184-2.436.276-3.748.277c-1.312 0-2.624-.093-3.748-.277c0 1.475-1.125 2.95-3.156 3.026c-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007c.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z" />
          </svg>
          <span className="whitespace-nowrap font-heading text-2xl font-bold tracking-[0.12em] sm:text-3xl">itch.io</span>
        </>
      ) : (
        <>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
            <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.4 3.4 0 0 1 1.912-.59q.094.001.188.006l2.861-4.142V8.91a4.53 4.53 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911l.004.159a3.39 3.39 0 0 1-3.39 3.396a3.41 3.41 0 0 1-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0M7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25a2.551 2.551 0 0 0 3.337-3.324a2.547 2.547 0 0 0-3.255-1.413l1.523.63a1.878 1.878 0 0 1-1.445 3.467zm11.415-9.303a3.02 3.02 0 0 0-3.015-3.015a3.015 3.015 0 1 0 3.015 3.015m-5.273-.005a2.264 2.264 0 1 1 4.531 0a2.267 2.267 0 0 1-2.266 2.265a2.264 2.264 0 0 1-2.265-2.265" />
          </svg>
          <span className="whitespace-nowrap font-heading text-2xl font-bold tracking-[0.12em] sm:text-3xl">
            STEAM<sup className="relative -top-2 text-[0.42em] tracking-normal">®</sup>
          </span>
        </>
      )}
      <ExternalLink aria-hidden="true" className="yokai-steam-external-icon ml-1 h-6 w-6 shrink-0 sm:ml-3 sm:h-8 sm:w-8" strokeWidth={1.8} />
    </a>
  </section>
);

export default YokaiSteamSection;
