/**
 * Anime Ratings Module
 *
 * MyAnimeList and AniList rate each season on its own, but the database keeps one entry
 * per show, with the ratings of its first season. This module gets the ratings of the
 * season being viewed and adds them to a copy of the entry, just for display.
 *
 * @module anime-ratings
 */

(function () {
  "use strict";

  if (window.MetadataModules?.animeRatings?.initialized) return;
  window.MetadataModules = window.MetadataModules || {};

  const ANILIST_QUERY =
    "query($id:Int,$idMal:Int){Media(id:$id,idMal:$idMal,type:ANIME){id idMal averageScore meanScore}}";
  const RETRY_MS = 60 * 1000;

  // "season kitsu:8671" -> { promise, ratings, retryAt }. No ratings while loading.
  const cache = new Map();

  function findAnimeId(ids) {
    for (const source of ["mal", "anilist", "kitsu"]) {
      const id = [ids?.[source]].flat()[0];
      if (id) return { source, id: String(id) };
    }
    return null;
  }

  /**
   * @param {Object} metadata - Database entry
   * @param {Object} [ids] - IDs of the card or page. Anime catalogs use one per season;
   * with an IMDb ID there is no season to tell apart, so the entry's first one is used.
   */
  function getTarget(metadata, ids) {
    const seasonId = findAnimeId(ids);
    const animeId = seasonId || findAnimeId(metadata);
    if (!animeId) return null; // Not anime
    const { source, id } = animeId;
    const scope = seasonId ? "season" : "show";
    return { source, id, isSeason: !!seasonId, key: `${scope} ${source}:${id}` };
  }

  async function fetchAnilist({ anilist, mal }) {
    if (!anilist && !mal) return null;
    const response =
      await window.metadataServices.rateLimiter.makeAnilistRequest(
        "https://graphql.anilist.co",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: ANILIST_QUERY,
            variables: anilist
              ? { id: Number(anilist) }
              : { idMal: Number(mal) },
          }),
        },
        true,
      );
    const media = response?.data?.Media;
    const score = media?.averageScore ?? media?.meanScore;
    return score ? { score, id: media.id } : null;
  }

  async function fetchRatings({ source, id, isSeason }) {
    const { idConverter, metadataFetcher } = window.metadataServices;
    const ids = { [source]: id };
    if (source !== "mal") {
      Object.assign(ids, await idConverter.convertToImdb(id, source));
    }
    const show = window.MetadataModules.preferences.get("ratings") || {};
    const [anilist, mal] = await Promise.all([
      show.anilist !== false ? fetchAnilist(ids).catch(() => null) : null,
      // The entry already has the first season's
      isSeason && ids.mal && show.mal !== false
        ? metadataFetcher.fetchJikanData(ids.mal, true)
        : null,
    ]);
    return { anilist, mal };
  }

  /**
   * Loads the ratings once per season.
   * @returns {Promise<boolean>} true if apply() has something new to show
   */
  async function load(metadata, ids) {
    const target = getTarget(metadata, ids);
    if (!target) return false;

    const cached = cache.get(target.key);
    if (cached && !cached.ratings) return cached.promise;
    if (cached && Date.now() < cached.retryAt) return false;

    const entry = { ratings: null, retryAt: Infinity };
    cache.set(target.key, entry);
    entry.promise = fetchRatings(target)
      .catch(() => ({}))
      .then((ratings) => {
        entry.ratings = ratings;
        if (!ratings.anilist && !ratings.mal) {
          entry.retryAt = Date.now() + RETRY_MS;
        }
        return true;
      });
    return entry.promise;
  }

  /** @returns {Object} Copy of the entry with the ratings loaded so far */
  function apply(metadata, ids) {
    const target = getTarget(metadata, ids);
    const entry = target && cache.get(target.key);
    if (!entry) return metadata;

    const { anilist, mal } = entry.ratings || {};
    const result = { ...metadata, ratings: { ...metadata.ratings } };
    if (anilist) result.ratings.anilist = anilist;
    // Never the first season's while this one's is loading or if it has no score yet
    if (target.isSeason && (mal || !entry.ratings)) {
      result.ratings.mal = mal?.ratings?.mal;
      result.rankMal = mal?.rankMal ?? null;
      result.malUrl = mal?.malUrl ?? null;
    }
    return result;
  }

  window.MetadataModules.animeRatings = { initialized: true, load, apply };
})();
