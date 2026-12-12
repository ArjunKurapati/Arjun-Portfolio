import { ExternalLink } from "lucide-react";
import "./YokaiSteamSection.css";

// Steam symbol vector from Simple Icons (Steam is a Valve trademark).
// Inline SVG keeps the mark sharp and avoids external image requests.
interface SteamSectionProps {
  heading?: string;
  url?: string;
  linkLabel?: string;
  className?: string;
}

const YokaiSteamSection = ({
  heading,
  url = "https://store.steampowered.com/app/2817760/Yokai_Tales_Fox/",
  linkLabel = "Wishlist Yokai Tales: Fox on Steam (opens in a new tab)",
  className = "mt-12 sm:mt-16 mb-4",
}: SteamSectionProps) => (
  <section className={`${className} flex flex-col items-center`} aria-label="Steam store">
    <div className="flex w-full max-w-2xl items-center justify-center gap-3 sm:gap-6">
      <span aria-hidden="true" className="h-0.5 flex-1 max-w-[9rem] rounded-full bg-primary/80" />
      <h3 className={`${heading ? "min-w-0 max-w-[85%]" : "shrink-0"} font-heading text-lg sm:text-2xl md:text-3xl font-medium text-foreground text-center`}>
        {heading ? heading : <>Wishlist on <span className="font-bold">Steam</span></>}
      </h3>
      <span aria-hidden="true" className="h-0.5 flex-1 max-w-[9rem] rounded-full bg-primary/80" />
    </div>
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={linkLabel}
      className="yokai-steam-button group mt-7 sm:mt-9 inline-flex max-w-full items-center justify-center gap-3 sm:gap-5 rounded-[2rem] border-2 px-5 py-3.5 sm:rounded-[2.5rem] sm:px-9 sm:py-4 text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
        <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.4 3.4 0 0 1 1.912-.59q.094.001.188.006l2.861-4.142V8.91a4.53 4.53 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911l.004.159a3.39 3.39 0 0 1-3.39 3.396a3.41 3.41 0 0 1-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0M7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25a2.551 2.551 0 0 0 3.337-3.324a2.547 2.547 0 0 0-3.255-1.413l1.523.63a1.878 1.878 0 0 1-1.445 3.467zm11.415-9.303a3.02 3.02 0 0 0-3.015-3.015a3.015 3.015 0 1 0 3.015 3.015m-5.273-.005a2.264 2.264 0 1 1 4.531 0a2.267 2.267 0 0 1-2.266 2.265a2.264 2.264 0 0 1-2.265-2.265" />
      </svg>
      <span className="whitespace-nowrap font-heading text-2xl font-bold tracking-[0.12em] sm:text-3xl">
        STEAM<sup className="relative -top-2 text-[0.42em] tracking-normal">®</sup>
      </span>
      <ExternalLink aria-hidden="true" className="yokai-steam-external-icon ml-1 h-6 w-6 shrink-0 sm:ml-3 sm:h-8 sm:w-8" strokeWidth={1.8} />
    </a>
  </section>
);

export default YokaiSteamSection;
