/**
 * @name Subtitles Above Controls
 * @description Moves subtitles up while the player controls cover them, and back once hidden.
 */

(function () {
  "use strict";
  const webview = window.chrome?.webview;
  if (window.KaiSubtitlesAboveControls || !webview) return;
  window.KaiSubtitlesAboveControls = true;

  const PLAYER = ".player-container-wIELK";
  const CONTROL_BAR = ".control-bar-layer-m2jto";
  const CONTROLS_HIDDEN_CLASS = "overlayHidden-gyjIy";
  const HIGHEST_POSITION = 40; // Not past the middle of the screen in a tiny window

  // mpv's "sub-pos": 100 is the bottom of the screen
  let userPosition = 95;
  let raisedTo = null; // Position set by this module, null while at the user's

  function setPosition(position) {
    webview.postMessage(
      JSON.stringify({
        type: 6,
        object: "transport",
        method: "handleInboundJSON",
        args: ["mpv-set-prop", ["sub-pos", position]],
      }),
    );
  }

  // Stremio saves the position mpv reports as its own setting: report the user's instead
  function restoreSetting() {
    const change = {
      type: "mpv-prop-change",
      name: "sub-pos",
      data: userPosition,
    };
    window.qt?.webChannelTransport?.onmessage?.({
      data: JSON.stringify({
        type: 1,
        object: "transport",
        args: ["mpv-prop-change", change],
      }),
    });
  }

  function handleMessage({ data }) {
    if (typeof data !== "string" || !data.includes('"sub-pos"')) return;
    let change = null;
    try {
      change = JSON.parse(data).args[1];
    } catch {
      return;
    }
    const position = Number(change?.data);
    if (change?.name !== "sub-pos" || !Number.isFinite(position)) return;

    if (raisedTo !== null && Math.round(position) === raisedTo) {
      setTimeout(restoreSetting, 0);
      return;
    }
    // Set by Stremio, for a new video or because the user changed it
    userPosition = position;
    raisedTo = null;
    setTimeout(update, 0);
  }

  /** Position just above the control bar, or null if it covers nothing */
  function getRaisedPosition() {
    const player = document.querySelector(PLAYER);
    if (!player || player.classList.contains(CONTROLS_HIDDEN_CLASS)) {
      return null;
    }
    const bar = player.querySelector(CONTROL_BAR)?.getBoundingClientRect();
    if (!bar?.height) return null;
    const position = Math.floor((bar.top / window.innerHeight) * 100) - 1;
    return position >= HIGHEST_POSITION && position < userPosition
      ? position
      : null;
  }

  function update() {
    const position = getRaisedPosition();
    if (position === raisedTo) return;
    raisedTo = position;
    setPosition(position ?? userPosition);
  }

  let player = null;
  const observer = new MutationObserver(update);

  // The player is rendered after the route changes, and again for each episode
  function watchPlayer() {
    const current = document.querySelector(PLAYER);
    if (current !== player) {
      observer.disconnect();
      player = current;
      if (player) {
        observer.observe(player, {
          attributes: true,
          attributeFilter: ["class"],
        });
      }
    }
    update();
  }

  let timer = null;
  function handleRoute() {
    clearInterval(timer);
    timer = window.location.hash.startsWith("#/player")
      ? setInterval(watchPlayer, 1000)
      : null;
    watchPlayer();
  }

  function init() {
    webview.addEventListener("message", handleMessage);
    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("resize", () => timer && update());
    handleRoute();
  }

  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
