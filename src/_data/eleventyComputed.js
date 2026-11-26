// Adresse (URL) der Seiten aus dem Feld "adresse" berechnen
export default {
  permalink: (data) => {
    if (!data.page.inputPath.includes("/seiten/")) return data.permalink;
    if (data.entwurf) return false; // Entwürfe werden nicht veröffentlicht
    const roh = String(data.adresse ?? data.page.fileSlug).trim();
    const a = roh.replace(/^\/+|\/+$/g, "");
    return a ? `/${a}/` : "/";
  },
};
