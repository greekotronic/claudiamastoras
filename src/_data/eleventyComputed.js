// Adressen (URLs) und Artikel-Daten automatisch berechnen
const slug = (data) =>
  String(data.adresse ?? data.page.fileSlug).trim().replace(/^\/+|\/+$/g, "");

const iso = (d) => {
  if (!d) return undefined;
  const x = d instanceof Date ? d : new Date(d);
  return isNaN(x) ? undefined : x.toISOString().slice(0, 10);
};

export default {
  permalink: (data) => {
    const p = data.page.inputPath;
    if (p.includes("/seiten/")) {
      if (data.entwurf) return false; // Entwürfe werden nicht veröffentlicht
      const a = slug(data);
      return a ? `/${a}/` : "/";
    }
    if (p.includes("/ratgeber/")) {
      if (data.entwurf) return false;
      return `/ratgeber/${slug(data)}/`;
    }
    return data.permalink;
  },
  artikel_schema: (data) =>
    data.page.inputPath.includes("/ratgeber/")
      ? { datum: iso(data.datum), aktualisiert: iso(data.aktualisiert), bild: data.bild || undefined }
      : undefined,
};
