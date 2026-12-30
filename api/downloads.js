const RELEASES_URL =
  "https://api.github.com/repos/revilend/backrooms-game/releases?per_page=100";
const CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=600";

function normalizeTag(tag) {
  return String(tag || "").trim().toLowerCase().replace(/^v/, "");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", CACHE_CONTROL);

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false });
  }

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "revilend-portfolio-downloads",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const ghRes = await fetch(RELEASES_URL, { headers });
    if (!ghRes.ok) throw new Error(`GitHub HTTP ${ghRes.status}`);

    const releases = await ghRes.json();
    if (!Array.isArray(releases)) throw new Error("Unexpected GitHub response");

    let totalDownloads = 0;
    let androidV21 = 0;
    let windowsV21 = 0;
    const byTag = {};

    for (const release of releases) {
      const tag = String(release?.tag_name || "");
      const isV21 = normalizeTag(tag) === "2.1";
      const assets = Array.isArray(release?.assets) ? release.assets : [];
      let releaseTotal = 0;

      for (const asset of assets) {
        const count = Number(asset?.download_count) || 0;
        releaseTotal += count;

        if (isV21) {
          const name = String(asset?.name || "").toLowerCase();
          if (name.endsWith(".apk")) androidV21 += count;
          else if (name.endsWith(".exe")) windowsV21 += count;
        }
      }

      totalDownloads += releaseTotal;
      if (tag) byTag[tag] = (byTag[tag] || 0) + releaseTotal;
    }

    return res.status(200).json({
      ok: true,
      totalDownloads,
      androidV21,
      windowsV21,
      byTag,
    });
  } catch (err) {
    console.error("downloads API error:", err?.message || err);
    return res.status(200).json({ ok: false });
  }
}
