/**
 * Genre Links Module
 *
 * Tells where a genre badge leads. On anime titles, that is an anime catalog filtered by
 * the genre: from an installed addon or, failing that, from Stremio's Anime Kitsu addon.
 * Anything else opens Cinemeta or, for genres it doesn't have, a search.
 *
 * @module genre-links
 */

(function () {
  "use strict";

  if (window.MetadataModules?.genreLinks) return;
  window.MetadataModules = window.MetadataModules || {};

  const CINEMETA_URL = "https://v3-cinemeta.strem.io/manifest.json";
  // Standard Cinemeta Genres (Safe for Discover)
  const CINEMETA_GENRES = new Set([
    "action",
    "adventure",
    "animation",
    "biography",
    "comedy",
    "crime",
    "documentary",
    "drama",
    "family",
    "fantasy",
    "history",
    "horror",
    "mystery",
    "romance",
    "sci-fi",
    "sport",
    "thriller",
    "war",
    "western",
    "reality-tv",
    "talk-show",
    "game-show",
  ]);

  // The addon ignores a genre it doesn't know. These are in its manifest (adult and rare ones left out)
  const KITSU = {
    transportUrl: "https://anime-kitsu.strem.fun/manifest.json",
    id: "kitsu-anime-popular",
    genres:
      "Action,Adventure,Comedy,Drama,Sci-Fi,Space,Mystery,Magic,Supernatural,Police,Fantasy,Sports,Romance,Cars,Slice of Life,Racing,Horror,Psychological,Thriller,Martial Arts,Super Power,School,Ecchi,Vampire,Historical,Military,Dementia,Mecha,Demons,Samurai,Harem,Music,Parody,Shoujo Ai,Game,Shounen Ai,Kids,Yuri,Yaoi,Gender Bender,Mahou Shoujo,Gore,Law,Cooking,Medical,Political,Tokusatsu,Workplace,Crime,Zombies,Documentary,Family,Friendship,Tragedy".split(
        ",",
      ),
  };

  // Catalogs that take a genre without listing the valid ones
  const UNLISTED_GENRES = {
    // AniSync: AniList's genres
    anisync_genre:
      "Action,Adventure,Comedy,Drama,Ecchi,Fantasy,Horror,Mahou Shoujo,Mecha,Music,Mystery,Psychological,Romance,Sci-Fi,Slice of Life,Sports,Supernatural,Thriller".split(
        ",",
      ),
  };

  // MyAnimeList's and Cinemeta's names -> names other catalogs use
  const ALIASES = {
    "boys love": ["Yaoi", "Shounen Ai"],
    "girls love": ["Yuri", "Shoujo Ai"],
    gourmet: ["Cooking", "Food"],
    history: ["Historical"],
    "magical sex shift": ["Gender Bender"],
    school: ["School Life"],
    sport: ["Sports"],
    suspense: ["Thriller"],
    "video game": ["Game", "Video Games"],
  };
  // Every anime has these
  const ANY_GENRE = new Set(["animation", "anime"]);

  const getDiscoverUrl = (transportUrl, type, id, genre) =>
    `#/discover/${encodeURIComponent(transportUrl)}/${type}/${encodeURIComponent(id)}` +
    (genre ? `?genre=${encodeURIComponent(genre)}` : "");

  // Installed anime catalogs, except those of the user's own lists and the like
  function getInstalledCatalogs() {
    let addons = [];
    try {
      addons = JSON.parse(localStorage.getItem("profile"))?.addons || [];
    } catch {
      return [];
    }
    return addons.flatMap(({ transportUrl, manifest }) =>
      (manifest?.catalogs || [])
        .filter(
          ({ type, id, name }) =>
            type === "anime" && /popular|genre/i.test(`${id} ${name}`),
        )
        .map(({ id, extra = [] }) => {
          const genre = extra.find((item) => item.name === "genre");
          return {
            transportUrl,
            id,
            genres: genre?.options || UNLISTED_GENRES[id] || [],
            needsGenre: !!genre?.isRequired,
            needsOther: extra.some(
              (item) => item.isRequired && item.name !== "genre",
            ),
          };
        })
        .filter((catalog) => !catalog.needsOther),
    );
  }

  /** @returns {string|null} null if no catalog has the genre */
  function getAnimeUrl(genre) {
    const catalogs = [...getInstalledCatalogs(), KITSU];
    const key = genre.toLowerCase();

    if (ANY_GENRE.has(key)) {
      const all = catalogs.find(
        (item) => !item.needsGenre || item.genres.includes("None"),
      );
      return getDiscoverUrl(
        all.transportUrl,
        "anime",
        all.id,
        all.needsGenre ? "None" : null,
      );
    }
    for (const name of [genre, ...(ALIASES[key] || [])]) {
      for (const { transportUrl, id, genres } of catalogs) {
        const match = genres.find(
          (option) => option.toLowerCase() === name.toLowerCase(),
        );
        if (match) return getDiscoverUrl(transportUrl, "anime", id, match);
      }
    }
    return null;
  }

  /**
   * @param {string} genre - Genre in English
   * @param {string} type - "movie" or "series"
   * @param {boolean} isAnime
   * @returns {string} Route to open
   */
  function getUrl(genre, type, isAnime) {
    const animeUrl = isAnime ? getAnimeUrl(genre) : null;
    if (animeUrl) return animeUrl;
    return CINEMETA_GENRES.has(genre.toLowerCase())
      ? getDiscoverUrl(CINEMETA_URL, type, "top", genre)
      : `#/search?search=${encodeURIComponent(genre)}`;
  }

  window.MetadataModules.genreLinks = { getUrl, getAnimeUrl };
})();
