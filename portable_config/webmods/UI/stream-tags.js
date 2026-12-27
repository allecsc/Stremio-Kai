/**
 * @name Stream Tags
 * @description Shows what each stream's name says as tags below it: resolution, source, HDR,
 * video format, audio and release group. Works with any addon and makes no network requests.
 */

(function () {
  "use strict";
  if (window.KaiStreamTags) return;

  const STREAM = ".stream-container-JPdah";
  const DESCRIPTION = ".description-container-vW_De";
  const ADDON_NAME = ".addon-name-tC8PX";
  const TAGS_CLASS = "kai-stream-tags";

  // Whole words: no letter or number before, no letter after ("DDP5.1" and "AAC2.0" count)
  const word = (pattern, flags = "i") =>
    new RegExp(`(?<![A-Za-z0-9])(?:${pattern})(?![A-Za-z])`, flags);
  const has = (pattern, text) => word(pattern).test(text);
  const firstMatch = (list, text) =>
    list.find(([, pattern]) => has(pattern, text))?.[0] || null;

  const SOURCES = [
    ["CAM", "cam-?rip|hd-?cam|cam|hd-?ts|tele-?sync|hd-?tc|telecine"],
    ["REMUX", "(?:bd|uhd|web|dvd)?[ .-]?remux"],
    ["WEBRip", "web[ .-]?(?:dl[ .-]?)?rip"],
    [
      "WEB-DL",
      "web[ .-]?dl|web(?=[ .-]+(?:[xh][ .]?26[45]|hevc|avc|av1))",
    ],
    ["BDRip", "bd-?rip"],
    ["BRRip", "br-?rip"],
    ["BluRay", "blu-?ray|bd(?=[ .-]*\\d{3,4}[px]|[\\])])"],
    ["HDTV", "hdtv(?:rip)?|pdtv|tv-?rip"],
    ["DVDRip", "dvd-?rip"],
    ["HDRip", "hd-?rip"],
    ["DVD", "dvd(?:[59]|scr)?"],
  ];
  const VIDEO_FORMATS = [
    ["AV1", "av1"],
    ["H.265", "[xh][ .]?265|hevc"],
    ["H.264", "[xh][ .]?264|avc|hi10p?"],
    ["VP9", "vp9"],
    ["XviD", "xvid|divx"],
  ];
  // Best first: a release with several audio formats shows the best one
  const AUDIO_FORMATS = [
    ["TrueHD", "true-?hd"],
    ["DTS:X", "dts[ .:-]?x(?![ .]?26)"],
    ["DTS-HD MA", "dts[ .-]?hd[ .-]?ma|dts[ .-]ma"],
    ["DTS-HD", "dts[ .-]?hd(?:[ .-]?hra?)?"],
    ["DD+", "e-?ac-?3|ddpa?|dd\\+a?|dolby digital plus"],
    ["DTS", "dts"],
    ["LPCM", "l?pcm"],
    ["FLAC", "flac"],
    ["DD", "ac-?3|dda?|dolby digital"],
    ["Opus", "opus"],
    ["AAC", "(?:he-?)?aac"],
    ["MP3", "mp3"],
  ];

  // Cuts the title off, so a film called "Cam" or "Web" does not get that source
  const TITLE_END =
    /(?<![A-Za-z0-9])(?:(?:19|20)\d\d(?![\dpi])|s\d{1,2}[ .]?e\d{1,3}|s\d{1,2}|\d{1,2}x\d{2,3}|\d{3,4}[pi]|4k|[xh][ .]?26[45]|hevc|\d{1,2}[ -]?bits?|(?:bd|blu-?ray|web(?:-?(?:dl|rip))?)(?=[ .-]*\d{3,4}p))(?![A-Za-z0-9])/i;
  function withoutTitle(line) {
    const match = TITLE_END.exec(line);
    return match ? line.slice(match.index) : line;
  }

  function getResolution(name, text) {
    for (const source of [name, text]) {
      const height = Number(
        /(?<!\d)(2160|1440|1080|720|576|540|480|360)[pi](?![a-z])/i.exec(
          source,
        )?.[1] || 0,
      );
      if (height === 2160 || (!height && has("4k|uhd", source))) return "4K";
      if (height) return `${height}p`;
    }
    return null;
  }

  function getSource(text) {
    // "WEB" on its own only counts in capitals
    return (
      firstMatch(SOURCES, text) ||
      (word("WEB", "").test(text) ? "WEB-DL" : null)
    );
  }

  function getPicture(text) {
    const tags = [];
    if (has("dv|dovi|dolby[ .]?vision", text)) tags.push("Dolby Vision");
    if (/(?<![a-z0-9])hdr10(\+|p(lus)?(?![a-z]))/i.test(text)) {
      tags.push("HDR10+");
    } else if (has("hdr10", text)) tags.push("HDR10");
    else if (has("hdr", text)) tags.push("HDR");
    else if (has("hlg", text)) tags.push("HLG");
    if (!tags.length && has("sdr", text)) tags.push("SDR");
    return tags;
  }

  function getChannels(text) {
    const layout = /(?<![\d.])([5-7]\.1|2\.[01])(?!\d|\.\d)/.exec(text)?.[1];
    if (layout) return layout;
    const count = /(?<!\d)([862]) ?ch(?![a-z])/i.exec(text)?.[1];
    return { 8: "7.1", 6: "5.1", 2: "2.0" }[count] || null;
  }

  function getAudio(text) {
    for (const [name, pattern] of AUDIO_FORMATS) {
      const match = word(pattern).exec(text);
      if (!match) continue;
      // Channels written next to the format win: "DDP5.1", "AAC 2.0"
      const next = /^[ .:-]*([1-9])[ .]([0-2])(?!\d)/.exec(
        text.slice(match.index + match[0].length),
      );
      const channels = next ? `${next[1]}.${next[2]}` : getChannels(text);
      return channels ? `${name} ${channels}` : name;
    }
    return getChannels(text);
  }

  const NOT_A_GROUP =
    /^(dl|hd|ma|x|rip|ray|remux|sdr|hdr\d*|dv|subs?|dual|multi|audio|v\d|\d+(bits?|p|ch|fps)?|es|en|e[ns]g|esp|spa|cast(ellano)?|latino|ing(les)?|ita|fre|french|ger|german|rus|ukr|jap|aac|ac3|dts|flac|[xh]26[45]|hevc|avc(hd)?|av1|www)$/i;

  // "…x265-GROUP", "[YTS.MX]", "Name) [QxR]" or "[Group] Anime - 05"
  function getGroup(lines) {
    for (const line of lines) {
      let text = line
        .replace(/\.(mkv|mp4|m4v|avi|webm|wmv|mov|ts|m2ts)$/i, "")
        .trim();
      if (/[-[ ](YTS|YIFY)(?![A-Za-z])/i.test(text)) return "YTS";

      const anime = /^\[([^\]\s.]{2,20})\]/.exec(text);
      if (anime && !NOT_A_GROUP.test(anime[1])) return anime[1];

      // Brackets at the end usually hold the site, so they are the last resort
      let bracket = null;
      for (let m; (m = /\s*\[([^\]]*)\]$/.exec(text)); ) {
        bracket = m[1];
        text = text.slice(0, m.index);
      }
      const details = withoutTitle(text);
      const dash = /-\s?([A-Za-z0-9]{2,16})$/.exec(text);
      if (
        dash &&
        details !== text &&
        details.length > dash[0].length &&
        !NOT_A_GROUP.test(dash[1])
      ) {
        return dash[1];
      }
      if (
        bracket &&
        text.endsWith(")") &&
        /^[A-Za-z0-9]{2,12}$/.test(bracket) &&
        !NOT_A_GROUP.test(bracket)
      ) {
        return bracket;
      }
    }
    return null;
  }

  /**
   * @param {string} name - Left side of the row ("Torrentio\n4k HDR")
   * @param {string} description - Text of the row
   * @param {Object|null} stream - Stream object from the row's link, once decoded
   * @returns {string[][]} Pairs of [kind, text]
   */
  function getTags(name, description, stream) {
    // Seeders and size come last: "5.1 GB" is not 5.1 audio
    const lines = description
      .split(/👤|💾/u)[0]
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const { filename, bingeGroup } = stream?.behaviorHints || {};
    if (filename) lines.unshift(filename);
    const names = lines.map((line) => line.replace(/_/g, " "));
    const text = [
      ...names.map(withoutTitle),
      String(bingeGroup || "").replace(/\|/g, " "),
    ].join(" / ");

    return [
      ["resolution", getResolution(name, text)],
      ["source", getSource(text)],
      ...getPicture(`${name} / ${text}`).map((tag) => ["picture", tag]),
      ["video", firstMatch(VIDEO_FORMATS, text)],
      ["video", has("10[ .-]?bits?|hi10p?", text) ? "10-bit" : null],
      ["audio", getAudio(text)],
      ["audio", has("atmos|ddpa|dd\\+a|dda", text) ? "Atmos" : null],
      // Anime releases often put it before the resolution, so check the whole name
      [
        "version",
        has("uncensored|uncen|sin[ .]censura", names.join(" / "))
          ? "Uncensored"
          : null,
      ],
      ["group", getGroup(names)],
    ].filter(([, tag]) => tag);
  }

  // The link of each row holds the whole stream object, which has the file name
  async function decodeStream(href) {
    const code = /#\/player\/([^/]+)/.exec(href)?.[1];
    if (!code) return null;
    try {
      const bytes = Uint8Array.from(atob(decodeURIComponent(code)), (c) =>
        c.charCodeAt(0),
      );
      const json = new Blob([bytes])
        .stream()
        .pipeThrough(new DecompressionStream("deflate"));
      return await new Response(json).json();
    } catch {
      return null; // The visible text is enough for most tags
    }
  }

  // "4K" in wide letters, to tell it from 1080p at a glance
  const LETTERS_4K =
    '<svg viewBox="0 0 43.6 20" aria-hidden="true">' +
    '<path fill-rule="evenodd" d="M11.5 0H17V12H20.5V16H17V20H12.2V16H0V12ZM12.2 5.6V12H5.8Z"/>' +
    '<path d="M24 0H28.9V8L36.6 0H43L33.8 9.4L43.6 20H37.2L30.6 12.8L28.9 14.5V20H24Z"/></svg>';

  function render(box, tags) {
    let row = box.querySelector(`:scope > .${TAGS_CLASS}`);
    if (!tags.length) return row?.remove();
    if (!row) {
      row = document.createElement("div");
      row.className = TAGS_CLASS;
      box.appendChild(row);
    }
    row.replaceChildren(
      ...tags.map(([kind, text]) => {
        const tag = document.createElement("span");
        tag.className = kind;
        if (text === "4K") {
          tag.classList.add("uhd");
          tag.setAttribute("role", "img");
          tag.setAttribute("aria-label", text);
          tag.innerHTML = LETTERS_4K;
        } else {
          tag.textContent = text;
        }
        return tag;
      }),
    );
  }

  const streams = new Map(); // Link -> stream object, null while decoding
  const rendered = new WeakMap(); // Description element -> stream its tags belong to

  function updateRows() {
    scheduled = false;
    for (const row of document.querySelectorAll(STREAM)) {
      const box = row.querySelector(DESCRIPTION);
      const description =
        box?.firstChild?.nodeType === Node.TEXT_NODE ? box.firstChild.data : "";
      if (!description) continue;

      // React reuses the rows when the list changes
      const href = row.getAttribute("href") || "";
      const name = row.querySelector(ADDON_NAME)?.textContent || "";
      const key = `${name}|${description}|${href}`;
      if (rendered.get(box) === key) continue;
      rendered.set(box, key);
      render(box, getTags(name, description, streams.get(href)));

      if (streams.has(href)) continue;
      streams.set(href, null);
      decodeStream(href).then((stream) => {
        if (!stream) return;
        streams.set(href, stream);
        if (rendered.get(box) === key) {
          render(box, getTags(name, description, stream));
        }
      });
    }
  }

  let scheduled = false;
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateRows);
  }

  // Only watches the page while a detail page is open
  const observer = new MutationObserver(scheduleUpdate);
  function handleRoute() {
    observer.disconnect();
    if (!window.location.hash.startsWith("#/detail/")) {
      streams.clear();
      return;
    }
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    scheduleUpdate();
  }

  function init() {
    window.addEventListener("hashchange", handleRoute);
    handleRoute();
  }

  window.KaiStreamTags = { getTags };
  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
