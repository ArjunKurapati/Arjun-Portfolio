import { readFile, writeFile, mkdir, access } from "node:fs/promises";
const config = JSON.parse(await readFile("seo.config.json", "utf8"));
const {site,home,projects,profile} = config;
const template = await readFile("dist/index.html","utf8");
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const preview = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";
const robots = preview ? "noindex, follow" : "index, follow, max-image-preview:large";
const meta = (key,value,property=false) => '<meta '+(property?'property':'name')+'="'+key+'" content="'+esc(value)+'" data-rh="true">';
const link = (page) => '<a href="'+esc(page.path)+'">'+esc(page.name || page.title)+'</a>';
const all = [home,...Object.values(projects)];
for (const page of all) {
  const project = page !== home;
  const canonical = site + page.path;
  await access("dist"+page.image);
  const structured = project ? {"@context":"https://schema.org","@type":"WebPage",name:page.name,url:canonical,description:page.description,about:{"@id":site+"/#person"}} : profile;
  const head = [
    '<title>'+esc(page.title)+'</title>',meta("description",page.description),meta("author","Arjun Kurapati"),
    meta("robots",robots),'<link rel="canonical" href="'+canonical+'" data-rh="true">',
    meta("og:type",project?"website":"profile",true),meta("og:site_name","Arjun Kurapati Portfolio",true),
    meta("og:title",page.title,true),meta("og:description",page.description,true),meta("og:url",canonical,true),
    meta("og:image",site+page.image,true),meta("og:image:alt",page.name||"Arjun Kurapati portfolio",true),
    meta("twitter:card","summary_large_image"),meta("twitter:title",page.title),
    meta("twitter:description",page.description),meta("twitter:image",site+page.image),
    '<script type="application/ld+json" data-rh="true">'+JSON.stringify(structured).replaceAll("<","\\u003c")+'</script>'
  ].join("\n");
  // A readable, accessible fallback for users without JavaScript, not a bot-only page.
  const body = '<noscript><main style="max-width:760px;margin:2rem auto;padding:1rem;font-family:system-ui;line-height:1.6"><h1>'+esc(project?page.name:"Arjun Kurapati — Game Designer & Level Designer")+'</h1><p>'+esc(project?page.description:profile["@graph"][0].description)+'</p><img src="'+esc(page.image)+'" alt="'+esc(page.name||"Arjun Kurapati portfolio")+'" style="max-width:100%;height:auto"><p>The interactive portfolio requires JavaScript. Explore project summaries below.</p><nav><h2>Portfolio projects</h2><ul>'+Object.values(projects).map(p=>'<li>'+link(p)+'</li>').join("")+'</ul><p><a href="/">Home</a> · <a href="https://www.linkedin.com/in/arjun-kurapati-469711277/">LinkedIn</a></p></nav></main></noscript>';
  const html = template.replace(/<!-- SEO_START -->[\s\S]*?<!-- SEO_END -->/,head).replace(/<!-- SEO_FALLBACK_START -->[\s\S]*?<!-- SEO_FALLBACK_END -->/,body);
  if (!html.includes(canonical) || !html.includes("<noscript>")) throw new Error("Missing SEO template markers: "+page.path);
  if(project) await mkdir("dist/projects",{recursive:true});
  await writeFile(project?"dist"+page.path+".html":"dist/index.html",html);
}
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+all.map(p=>"  <url><loc>"+esc(site+p.path)+"</loc></url>").join("\n")+"\n</urlset>\n";
await writeFile("dist/sitemap.xml",sitemap);
await writeFile("dist/404.html",'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page not found | Arjun Kurapati</title></head><body><main><h1>Page not found</h1><a href="/">Return to portfolio</a></main></body></html>');
console.log("SEO: generated "+all.length+" canonical pages, verified image paths, sitemap and 404.");
