import { load as yamlLoad } from "js-yaml";
import markdownIt from "markdown-it";
import { imageSize } from "image-size";
import { readFileSync, existsSync } from "node:fs";

const md = markdownIt({ html: true, breaks: true, linkify: true });

const escapeHtml = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export default function (eleventyConfig) {
  // YAML-Datendateien (src/_data/site.yml)
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yamlLoad(contents));

  // Dateien, die unverändert kopiert werden
  eleventyConfig.addPassthroughCopy({
    "src/bilder": "bilder",
    "src/css": "css",
    "src/fonts": "fonts",
    "src/js": "js",
    "src/_redirects": "_redirects",
    "src/robots.txt": "robots.txt",
  });

  // Überschriften: *Wort* wird kursiv/farbig, Zeilenumbruch wird <br>
  eleventyConfig.addFilter("em", (s) =>
    escapeHtml(s)
      .trim()
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\r?\n/g, "<br>")
  );

  // Fließtext aus einfachem Textfeld: Absätze per Leerzeile
  eleventyConfig.addFilter("absaetze", (s) =>
    escapeHtml(s)
      .trim()
      .split(/\r?\n\s*\r?\n/)
      .filter(Boolean)
      .map((p) => `<p>${p.replace(/\r?\n/g, "<br>").replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`)
      .join("\n")
  );

  // Button-Link: leer oder "buchen" => Buchungslink aus den Einstellungen
  eleventyConfig.addFilter("ziel", (link, site) => {
    const l = String(link ?? "").trim();
    if (!l || l.toLowerCase() === "buchen") return site.buchung_url || "#";
    return l;
  });

  // Formatierter Text aus dem Editor: HTML bleibt, Markdown wird umgewandelt
  eleventyConfig.addFilter("richtext", (s) => {
    const t = String(s ?? "").trim();
    if (!t) return "";
    return /<(p|h\d|ul|ol|div|br|strong|em|a)\b/i.test(t) ? t : md.render(t);
  });

  // Bildmaße (width/height) automatisch – verhindert Springen beim Laden
  eleventyConfig.addFilter("bildmass", (src) => {
    const p = "src" + String(src ?? "");
    if (!src || !String(src).startsWith("/bilder/") || !existsSync(p)) return "";
    try {
      const d = imageSize(readFileSync(p));
      return `width="${d.width}" height="${d.height}"`;
    } catch { return ""; }
  });


  // Strukturierte Daten (JSON-LD) für Google & KI-Suchen – nur Angaben, die auch sichtbar sind
  eleventyConfig.addFilter("schema", (c) => {
    const site = c.site;
    const base = site.url.replace(/\/$/, "");
    const url = base + c.url;
    const praxisId = base + "/#praxis";
    const personId = base + "/#claudia";
    const websiteId = base + "/#website";
    const tel = (s) => {
      let t = String(s ?? "").replace(/[^\d+]/g, "");
      if (t.startsWith("00")) t = "+" + t.slice(2);
      else if (t.startsWith("0")) t = "+49" + t.slice(1);
      return t;
    };
    const sameAs = (site.profile || []).map((p) => p.url).filter(Boolean);
    const graph = [
      {
        "@type": "WebSite", "@id": websiteId, url: base + "/", name: site.name,
        inLanguage: "de-DE", publisher: { "@id": praxisId },
      },
      {
        "@type": "ProfessionalService", "@id": praxisId,
        name: site.name + " – Hypnose & Coaching", description: site.beschreibung,
        url: base + "/", telephone: tel(site.telefon), ...(site.email ? { email: site.email } : {}),
        image: base + "/bilder/claudia-portrait.webp",
        address: { "@type": "PostalAddress", streetAddress: site.strasse, postalCode: String(site.plz), addressLocality: site.ort, addressCountry: "DE" },
        areaServed: { "@type": "City", name: "Köln" },
        founder: { "@id": personId },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "Person", "@id": personId, name: site.name, jobTitle: "Hypnosecoach",
        url: base + "/ueber-mich/", image: base + "/bilder/claudia-portrait.webp",
        worksFor: { "@id": praxisId },
        knowsAbout: ["Hypnose", "Hypnosecoaching", "Stressbewältigung", "Abnehmen mit Hypnose", "Hypnobirthing", "Energiearbeit", "Rückführung"],
        hasCredential: (site.qualifikationen || []).map((q) => ({ "@type": "EducationalOccupationalCredential", name: q })),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebPage",
        "@id": url + "#webpage", url, name: c.titelSeo, description: c.beschreibung,
        isPartOf: { "@id": websiteId }, about: { "@id": praxisId }, inLanguage: "de-DE",
        ...(c.url !== "/" ? { breadcrumb: { "@id": url + "#breadcrumb" } } : {}),
      },
    ];
    if (c.url !== "/") {
      const items = [{ name: "Home", item: base + "/" }];
      if (c.artikel) items.push({ name: "Ratgeber", item: base + "/ratgeber/" });
      items.push({ name: c.titel, item: url });
      graph.push({
        "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.item })),
      });
    }
    if (c.leistung) {
      const offers = (c.sektionen || []).filter((s) => s && s.typ === "preise")
        .flatMap((s) => s.karten || [])
        .map((k) => ({ k, p: parseFloat(String(k.preis ?? "").replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "")) }))
        .filter((o) => !isNaN(o.p))
        .map((o) => ({ "@type": "Offer", name: o.k.bezeichnung, price: o.p, priceCurrency: "EUR", url }));
      graph.push({
        "@type": "Service", "@id": url + "#leistung", name: c.leistung, serviceType: c.leistung,
        description: c.beschreibung, url, provider: { "@id": praxisId },
        areaServed: { "@type": "City", name: "Köln" },
        ...(offers.length ? { offers } : {}),
      });
    }
    if (c.artikel) {
      graph.push({
        "@type": "BlogPosting", "@id": url + "#artikel", headline: c.titel, description: c.beschreibung,
        datePublished: c.artikel.datum, ...(c.artikel.aktualisiert ? { dateModified: c.artikel.aktualisiert } : {}),
        author: { "@id": personId }, publisher: { "@id": praxisId },
        mainEntityOfPage: { "@id": url + "#webpage" }, inLanguage: "de-DE",
        ...(c.artikel.bild ? { image: base + c.artikel.bild } : {}),
      });
    }
    const faqs = (c.sektionen || []).filter((s) => s && s.typ === "faq").flatMap((s) => s.fragen || [])
      .filter((f) => f && f.frage && f.antwort);
    if (faqs.length) {
      graph.push({
        "@type": "FAQPage", "@id": url + "#faq",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.frage,
          acceptedAnswer: { "@type": "Answer", text: String(f.antwort).replace(/\s+/g, " ").trim() } })),
      });
    }
    return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 1).replace(/</g, "\\u003c");
  });

  eleventyConfig.addFilter("extern", (link) => /^https?:\/\//.test(String(link ?? "")));

  eleventyConfig.addFilter("zweistellig", (n) => String(n).padStart(2, "0"));

  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));

  eleventyConfig.addFilter("tel", (s) => String(s ?? "").replace(/[^\d+]/g, ""));

  // Telefonnummer international (+49…) für Google
  eleventyConfig.addFilter("telIntl", (s) => {
    let t = String(s ?? "").replace(/[^\d+]/g, "");
    if (t.startsWith("+")) return t;
    if (t.startsWith("00")) return "+" + t.slice(2);
    if (t.startsWith("0")) return "+49" + t.slice(1);
    return t;
  });

  // Alle FAQ-Einträge einer Seite für das Google-Schema sammeln
  eleventyConfig.addFilter("faqs", (sektionen) =>
    (sektionen || [])
      .filter((s) => s && s.typ === "faq")
      .flatMap((s) => s.fragen || [])
      .filter((f) => f && f.frage && f.antwort)
  );

  eleventyConfig.addFilter("ohneHtml", (s) =>
    String(s ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
  );

  eleventyConfig.addFilter("jahr", () => new Date().getFullYear());

  // Datum schön auf Deutsch: 26. November 2026
  eleventyConfig.addFilter("datumDe", (d) => {
    if (!d) return "";
    const x = d instanceof Date ? d : new Date(d);
    return isNaN(x) ? "" : x.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  });
  eleventyConfig.addFilter("datumIso", (d) => {
    const x = d instanceof Date ? d : new Date(d);
    return isNaN(x) ? "" : x.toISOString().slice(0, 10);
  });

  eleventyConfig.addFilter("weitere", (liste, url, n) => (liste || []).filter((a) => a.url !== url).slice(0, n));

  // Ratgeber-Artikel, neueste zuerst, ohne Entwürfe
  eleventyConfig.addCollection("ratgeber", (api) =>
    api.getFilteredByGlob("src/ratgeber/*.md")
      .filter((a) => !a.data.entwurf)
      .sort((a, b) => new Date(b.data.datum) - new Date(a.data.datum))
  );

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
