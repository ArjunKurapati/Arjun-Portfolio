import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import config from "../../seo.config.json";

const entries = config.projects as Record<string, typeof config.home & { name: string }>;
const Seo = () => {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const sync = () => queueMicrotask(() => setPath(window.location.pathname));
    const events = ["openProject", "closeProject", "popstate"];
    events.forEach(event => window.addEventListener(event, sync));
    return () => events.forEach(event => window.removeEventListener(event, sync));
  }, []);
  const project = entries[path.replace(/^\/projects\//, "").replace(/\/$/, "")];
  const page = project || config.home;
  const canonical = config.site + page.path;
  const production = ["arjunkurapati.com", "www.arjunkurapati.com"].includes(window.location.hostname);
  const robots = production ? "index, follow, max-image-preview:large" : "noindex, follow";
  const structured = project ? {"@context":"https://schema.org","@type":"WebPage",name:project.name,url:canonical,description:page.description,about:{"@id":config.site+"/#person"}} : config.profile;
  return <Helmet>
    <title>{page.title}</title>
    <meta name="description" content={page.description} />
    <meta name="author" content="Arjun Kurapati" />
    <meta name="robots" content={robots} />
    <link rel="canonical" href={canonical} />
    <meta property="og:type" content={project ? "website" : "profile"} />
    <meta property="og:site_name" content="Arjun Kurapati Portfolio" />
    <meta property="og:title" content={page.title} />
    <meta property="og:description" content={page.description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content={config.site + page.image} />
    <meta property="og:image:alt" content={project ? project.name : "Arjun Kurapati portfolio"} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={page.title} />
    <meta name="twitter:description" content={page.description} />
    <meta name="twitter:image" content={config.site + page.image} />
    <script type="application/ld+json">{JSON.stringify(structured)}</script>
  </Helmet>;
};
export default Seo;
