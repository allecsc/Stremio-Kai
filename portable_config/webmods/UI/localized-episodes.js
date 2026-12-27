/**
 * @name Localized Episodes
 * @description Shows episode titles and descriptions in the primary content language, taken
 * from TMDB: in the episode list, above the streams and in the player. Needs a TMDB key.
 * Anything TMDB has not translated stays as the addon provides it.
 */

(function () {
  "use strict";
  if (window.KaiLocalizedEpisodes) return;
  window.KaiLocalizedEpisodes = true;

  const SELECTORS = {
    EPISODE: ".video-container-ezBpK",
    EPISODE_TITLE: ".title-container-NcfV9",
    EPISODE_INFO: ".info-container-xyynk",
    // Detail page
    SEASON: ".seasons-bar-Ma8vp",
    STREAMS_TITLE: ".streams-list-container-xYMJo .episode-title-dln_c",
    // Player
    DRAWER: ".side-drawer-r9EuA",
    DRAWER_SEASON: ".seasons-popup-label-container-fZcu4",
    PLAYER_TITLE: ".player-container-wIELK .title-DGh6h",
    NEXT_EPISODE_TITLE: ".next-video-popup-container-H4wnL .title-Z5Kgo",
  };
  const DESCRIPTION_CLASS = "episode-description-spe"; // Same as details-enhancer.js
  const DAY_MS = 24 * 60 * 60 * 1000;

  const getTmdb = () => window.MetadataModules?.tmdbFetcher?.instance;

  async function fetchJson(url) {
    const result = await window.MetadataModules.fetchUtils.makeRequest(url, {
      timeout: 10000,
    });
    if (!result.ok) throw new Error(result.error);
    return result.data;
  }

  function getSeriesFromRoute() {
    const [view, ...parts] = window.location.hash.replace(/^#\//, "").split("/");
    // #/detail/series/{id}/{videoId}
    if (view === "detail" && parts[0] === "series" && parts[1]) {
      return { id: decodeURIComponent(parts[1].split("?")[0]), addon: null };
    }
    // #/player/{stream}/{streamAddon}/{metaAddon}/series/{id}/{videoId}
    if (view === "player" && parts[3] === "series" && parts[4]) {
      return {
        id: decodeURIComponent(parts[4]),
        addon: decodeURIComponent(parts[2]),
      };
    }
    return null;
  }

  // The first installed addon with metadata for the ID, as Stremio does
  function findMetaAddon(id) {
    const { addons = [] } = JSON.parse(localStorage.getItem("profile")) || {};
    return addons.find(({ manifest }) =>
      manifest.resources.some((resource) => {
        const { name, types, idPrefixes } =
          typeof resource === "string"
            ? { ...manifest, name: resource }
            : resource;
        return (
          name === "meta" &&
          types?.includes("series") &&
          (!idPrefixes || idPrefixes.some((prefix) => id.startsWith(prefix)))
        );
      }),
    )?.transportUrl;
  }

  // Same request Stremio makes, so the titles are the ones on screen
  async function fetchVideos({ id, addon }) {
    const url = addon || findMetaAddon(id) || "";
    if (!url.endsWith("/manifest.json")) return null;
    const { meta } = await fetchJson(
      url.replace(
        /manifest\.json$/,
        `meta/series/${encodeURIComponent(id)}.json`,
      ),
    );
    return (meta?.videos || []).map((video) => ({
      title: video.title || video.name || "",
      season: Number(video.season),
      episode: Number(video.episode ?? video.number),
      released: new Date(video.released),
    }));
  }

  /** @returns {Promise<{tmdbId: number, season?: number}|null>} */
  async function findTmdbShow({ id }) {
    const [source, value] = id.split(":");
    if (source === "tmdb") return { tmdbId: Number(value) };
    if (/^tt\d+$/.test(source)) {
      const tmdbId = await getTmdb().convertToTmdbId(source, "series");
      return tmdbId ? { tmdbId } : null;
    }
    if (!["kitsu", "mal", "anilist"].includes(source)) return null;
    // Anime catalogs have one entry per season: this says which one it is on TMDB
    const ids = await fetchJson(
      `https://arm.haglund.dev/api/v2/ids?source=${source === "mal" ? "myanimelist" : source}&id=${encodeURIComponent(value)}`,
    );
    const tmdbId = Number(ids?.themoviedb);
    const season = ids?.["themoviedb-season"];
    return tmdbId && season != null ? { tmdbId, season: Number(season) } : null;
  }

  // Untranslated episodes come as "Episodio 3", "Folge 3", "3. Bölüm" or "第3話"
  function isGenericTitle(title, number) {
    const rest = title.replace(new RegExp(`(?<!\\d)${number}(?!\\d)`), "");
    return !title || (rest !== title && rest.trim().split(/\s+/).length < 2);
  }

  /** One per series page or player: they may use different addons */
  class Series {
    constructor(route) {
      this.route = route;
      this.videos = [];
      this.seasons = new Map(); // Season -> TMDB episodes, null while loading
      this.ready = this.load();
    }

    async load() {
      try {
        const [videos, show] = await Promise.all([
          fetchVideos(this.route),
          findTmdbShow(this.route),
        ]);
        this.show = show;
        if (show && videos) this.videos = videos;
        scheduleUpdate();
      } catch (error) {
        console.warn("[Localized Episodes]", error?.message);
      }
    }

    async loadSeason(season) {
      this.seasons.set(season, null);
      const episodes = await getTmdb().fetchSeason(
        this.show.tmdbId,
        this.show.season ?? season,
      );
      this.seasons.set(season, episodes || []);
      scheduleUpdate();
    }

    find(season, episode) {
      return this.videos.find(
        (video) => video.season === season && video.episode === episode,
      );
    }

    /** TMDB's version of an episode, or null if unknown or still loading */
    translate(video) {
      if (!video) return null;
      if (!this.seasons.has(video.season)) this.loadSeason(video.season);
      const episodes = this.seasons.get(video.season);
      if (!episodes) return null;

      const daysApart = ({ air_date }) =>
        Math.abs(new Date(air_date) - video.released) / DAY_MS;
      const sameNumber = episodes.find(
        (episode) => episode.episode_number === video.episode,
      );
      if (sameNumber && !(daysApart(sameNumber) > 3)) return sameNumber;
      // TMDB numbers some shows in another way: go by date if only one fits
      const sameDate = episodes.filter((episode) => daysApart(episode) <= 1);
      return sameDate.length === 1 ? sameDate[0] : null;
    }

    translateTitle(video) {
      const episode = this.translate(video);
      const title = episode?.name?.trim() || "";
      return isGenericTitle(title, episode?.episode_number) ? null : title;
    }
  }

  // Changes the text value in place, so React keeps its own node
  function setText(node, text) {
    if (node?.nodeType === Node.TEXT_NODE && node.data !== text) {
      node.data = text;
    }
  }

  function updateEpisode(series, row, season) {
    const title = row.querySelector(SELECTORS.EPISODE_TITLE);
    const number = parseInt(title?.textContent, 10);
    // The row's tooltip keeps the original title
    const matches = series.videos.filter(
      (video) => video.episode === number && video.title === row.title,
    );
    const video =
      matches.length > 1
        ? matches.find((match) => match.season === season)
        : matches[0];
    if (!video) return;

    const translated = series.translateTitle(video);
    if (translated) setText(title.lastChild, translated); // After the "3. "

    const overview = series.translate(video)?.overview;
    const info = row.querySelector(SELECTORS.EPISODE_INFO);
    if (!overview || !info || row.closest(SELECTORS.DRAWER)) return;
    let description = info.querySelector(`.${DESCRIPTION_CLASS}`);
    if (!description) {
      description = document.createElement("p");
      description.className = DESCRIPTION_CLASS;
      info.appendChild(description);
    }
    if (description.textContent !== overview) {
      description.textContent = overview;
    }
  }

  function updateEpisodeList(series, list, seasonSelector) {
    const label = list?.querySelector(seasonSelector)?.textContent;
    const season = Number(/\d+/.exec(label || "")?.[0] || 0); // "Specials" is 0
    list?.querySelectorAll(SELECTORS.EPISODE).forEach((row) => {
      updateEpisode(series, row, season);
    });
  }

  // "S1E2 Title", "Series - Title (1x2)" and "Title (S1E2)"
  function updateHeading(series, element) {
    const node = element.firstChild;
    const text = node?.data || "";
    const numbers =
      /^S(\d+)E(\d+) /.exec(text) ||
      /\((\d+)x(\d+)\)$/.exec(text) ||
      /\(S(\d+)E(\d+)\)$/.exec(text);
    const video =
      numbers && series.find(Number(numbers[1]), Number(numbers[2]));
    const translated = video?.title && series.translateTitle(video);
    if (!translated) return;

    const end = numbers.index ? numbers.index - 1 : text.length;
    if (text.slice(0, end).endsWith(video.title)) {
      const start = end - video.title.length;
      setText(node, text.slice(0, start) + translated + text.slice(end));
    }
  }

  let series = null;
  let scheduled = false;

  function update() {
    scheduled = false;
    if (!series) return;
    updateEpisodeList(series, document, SELECTORS.SEASON);
    updateEpisodeList(
      series,
      document.querySelector(SELECTORS.DRAWER),
      SELECTORS.DRAWER_SEASON,
    );
    document
      .querySelectorAll(
        `${SELECTORS.STREAMS_TITLE}, ${SELECTORS.PLAYER_TITLE}, ${SELECTORS.NEXT_EPISODE_TITLE}`,
      )
      .forEach((element) => updateHeading(series, element));
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  const observer = new MutationObserver(scheduleUpdate);

  function handleRoute() {
    const route = getTmdb()?.isAvailable() ? getSeriesFromRoute() : null;
    if (!route) {
      observer.disconnect();
      series = null;
      return;
    }
    if (route.id !== series?.route.id || route.addon !== series.route.addon) {
      series = new Series(route);
    }
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    scheduleUpdate();
  }

  function init() {
    const { tmdbFetcher, preferences, fetchUtils, apiKeys } =
      window.MetadataModules || {};
    if (!tmdbFetcher || !preferences || !fetchUtils || !apiKeys) {
      setTimeout(init, 500);
      return;
    }
    // Changing the language reloads the page
    if ((preferences.get("language") || "en") === "en") return;
    window.addEventListener("hashchange", handleRoute);
    handleRoute();
  }

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
