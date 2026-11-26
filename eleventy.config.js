import { load as yamlLoad } from "js-yaml";
import markdownIt from "markdown-it";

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
