/**
 * @name Kai Localization
 * @description Translates the text Kai adds to the page, plus the few strings Stremio hardcodes
 * in English, into the interface language chosen in Stremio's settings. English is untouched.
 *
 * To add a language, add an entry to LOCALES with the same keys as "es".
 */

(function () {
  "use strict";
  if (window.KaiLocalization) return;

  const LOCALES = {
    es: {
      text: {
        // Settings: display and color
        "Display & Color": "Imagen y color",
        "Picture Mode": "Modo de imagen",
        "Select a predefined color and contrast profile for SDR content.":
          "Perfil de color y contraste para contenido SDR.",
        "Original (Neutral)": "Original (neutro)",
        "Kai (Default)": "Kai (por defecto)",
        "Vivid (High Contrast)": "Vívido (alto contraste)",
        "HDR Passthrough": "Salida HDR directa (Passthrough)",
        "Direct HDR output to avoid SDR conversion and tonemapping.":
          "Envía el HDR tal cual a la pantalla, sin convertirlo a SDR.",
        "Warning:": "Aviso:",
        "Note:": "Nota:",
        "Enable only if your monitor or TV supports HDR.":
          "actívalo solo si tu monitor o tele admite HDR.",
        "HDR Target Peak (nits)": "Brillo máximo en HDR (nits)",
        "Set your display's peak brightness. Leave 'auto' for automatic detection.":
          "Brillo máximo de tu pantalla. Deja «auto» para detectarlo.",
        "Use ICC Profile": "Usar perfil ICC",
        "Apply the display’s ICC color profile if available. Disable to use raw sRGB output.":
          "Aplica el perfil de color ICC de la pantalla, si lo hay. Desactivado, usa sRGB.",
        "Recommended only for calibrated displays.":
          "recomendado solo para pantallas calibradas.",
        "Ultrawide Zoom": "Zoom para ultrapanorámico",
        "Zooms video to fill screen (Removes black bars on 21:9 content). Warning: Crops image on 16:9 content.":
          "Amplía el vídeo hasta llenar la pantalla (quita las franjas negras en 21:9). Aviso: en 16:9 recorta la imagen.",
        // Settings: anime
        "Anime Enhancements": "Mejoras para anime",
        "Anime4K Shaders": "Filtros Anime4K",
        "GLSL shaders for upscaling and enhancement.":
          "Filtros para aumentar la resolución y mejorar la imagen.",
        Off: "Desactivado",
        "Optimized+ (Recommended)": "Optimized+ (recomendado)",
        "Eye Candy (Fast)": "Eye Candy (rápido)",
        "Eye Candy (HQ)": "Eye Candy (alta calidad)",
        "Higher presets significantly increase GPU usage.":
          "los niveles altos cargan bastante más la gráfica.",
        "SVP Frame Interpolation": "Interpolación de fotogramas SVP",
        "Generate in‑between frames for smoother motion.":
          "Crea fotogramas intermedios para que el movimiento sea más fluido.",
        "High CPU and GPU load. May cause stutter on weaker systems when combined with stronger shaders.":
          "carga mucho el procesador y la gráfica. Con filtros potentes puede dar tirones en equipos modestos.",
        // Settings: audio
        "Audio Profile": "Perfil de audio",
        "Select a preferred audio processing mode.":
          "Elige cómo se procesa el sonido.",
        "Passthrough (Default)": "Sin cambios (por defecto)",
        "Night Mode (Reduce Bass & Rumble)": "Modo noche (menos graves)",
        "Voice Clarity (Boost Dialogue)": "Voces claras (realza los diálogos)",
        "Match Audio to Original Language":
          "Preferir el audio en idioma original",
        "Prioritize audio tracks that match the title's metadata language.":
          "Da prioridad a las pistas de audio en el idioma original del título.",
        "Preferred Spanish Variant": "Variante de español preferida",
        "Audio and subtitles to pick when a title has Spanish from both regions.":
          "Audio y subtítulos que se eligen si un título tiene español de las dos regiones.",
        "No Preference": "Sin preferencia",
        Spain: "España",
        "Latin America": "Latinoamérica",
        "Audio Reject Keywords": "Palabras de audio que descartar",
        "Ignore audio tracks containing these keywords.":
          "Ignora las pistas de audio que contengan estas palabras.",
        "Rejected Audio Languages": "Idiomas de audio que descartar",
        "Audio tracks with these languages will be ignored.":
          "Se ignorarán las pistas de audio en estos idiomas.",
        // Settings: subtitles
        "Use Forced Subs for Native Audio":
          "Usar subtítulos forzados con el audio elegido",
        "Enable forced subtitles matching the selected audio language.":
          "Activa los subtítulos forzados en el mismo idioma que el audio.",
        "Subtitle Reject Keywords": "Palabras de subtítulos que descartar",
        "Ignore matching labels during automatic selection; saved choices override this list.":
          "Ignora los subtítulos con estas palabras al elegirlos solo; lo que elijas tú manda sobre esta lista.",
        "Rejected Subtitle Languages": "Idiomas de subtítulos que descartar",
        "Subtitle tracks with these languages will be ignored.":
          "Se ignorarán los subtítulos en estos idiomas.",
        None: "Ninguno",
        All: "Todos",
        Commentary: "Comentarios",
        "Descriptive Audio": "Audiodescripción",
        "Visually Impaired": "Para personas ciegas",
        Signs: "Carteles",
        Songs: "Canciones",
        "SDH (Hearing Impaired)": "SDH (para personas sordas)",
        "Opening (OP)": "Opening (OP)",
        "Ending (ED)": "Ending (ED)",
        Credits: "Créditos",
        "On-Screen Text": "Texto en pantalla",
        Graphics: "Gráficos",
        Translation: "Traducción",
        // Settings: advanced
        "Auto Skip Intro/Outro": "Saltar solo la intro y el final",
        "Automatically skip detected intros and outros without asking.":
          "Salta la intro y el final detectados sin preguntar.",
        "Show Skip Notifications": "Avisar cuando se pueda saltar",
        "Show a popup when skippable content is detected.":
          "Muestra un aviso cuando hay algo que se puede saltar.",
        "Show Profile OSD Messages": "Mostrar el perfil al empezar",
        "Display profile information (e.g., Anime • HDR) on video load.":
          "Muestra el perfil usado (p. ej., Anime • HDR) al cargar el vídeo.",
        "Use SVP for all content": "Usar SVP con todo",
        "Applies motion interpolation to movies and TV series, not just anime.":
          "Aplica la interpolación también a películas y series, no solo al anime.",
        "High CPU/GPU load on high bitrate and 4K live-action content. Requires high-end hardware.":
          "carga mucho el equipo con contenido 4K o de mucha calidad. Pide un equipo potente.",
        "Use Vulkan Rendering": "Usar Vulkan",
        "Use Vulkan GPU API with async compute/transfer. Requires restart.":
          "Usa Vulkan para dibujar el vídeo. Hay que reiniciar la app.",
        "Show Playback Clock & ETA": "Mostrar la hora y cuándo termina",
        "Use 24-Hour Time Format": "Formato de 24 horas",
        // Settings: general
        "Auto Fullscreen": "Pantalla completa automática",
        "OLED Theme": "Tema OLED",
        // Settings: metadata and hero banner
        "Enhanced Metadata": "Datos y notas",
        "Private API Keys": "Claves de API",
        "TMDB API Key": "Clave de TMDB",
        "MDBList API Key": "Clave de MDBList",
        "Free key at": "Clave gratis en",
        "Key at": "Clave en",
        Preferences: "Preferencias",
        "Primary Content Language": "Idioma del contenido",
        "Preference changes apply to new items. Clear cache to refresh existing items.":
          "los cambios valen para los títulos nuevos. Borra la caché para renovar los que ya están.",
        "Hero Banner": "Banner de inicio",
        "Movie Catalog": "Catálogo de películas",
        "Series Catalog": "Catálogo de series",
        "Custom URL": "Dirección propia",
        Custom: "Personalizado",
        "Cinemeta's Popular": "Cinemeta: populares",
        "Cinemeta's Featured": "Cinemeta: destacados",
        "Snoak's Latest Digital Releases": "Snoak: últimos estrenos digitales",
        "Snoak's Trending": "Snoak: tendencias",
        "Snoak's Trakt Trending": "Snoak: tendencias de Trakt",
        "Snoak's Latest": "Snoak: lo último",
        Reload: "Recargar",
        "Choosing 'None' for both catalogs will fully disable the Hero Banner and restore Stremio’s default layout.":
          "si eliges «Ninguno» en los dos catálogos, el banner se quita y vuelve el diseño normal de Stremio.",
        // Shortcuts
        "Keyboard — Navigation": "Teclado: navegación",
        "Keyboard — Player Controls": "Teclado: reproductor",
        "Gamepad — Navigation": "Mando: navegación",
        "Gamepad — Player Controls": "Mando: reproductor",
        or: "o",
        "Grid Navigation": "Moverse por la cuadrícula",
        Select: "Seleccionar",
        "Layer Switch": "Cambiar de zona",
        "Jump between Navigation Menus (Top/Left) and the Content Grid.":
          "Salta entre los menús (arriba o a la izquierda) y la cuadrícula.",
        "Type to Search": "Escribir para buscar",
        "Toggle Hover Panel": "Mostrar u ocultar el panel de datos",
        "Show or hide the metadata hover popup on catalog items.":
          "La ventana de datos que sale al pasar por un cartel.",
        "Quick Exit": "Salida rápida",
        "Instantly closes the app while watching content.":
          "Cierra la app al momento mientras ves algo.",
        "Skip Intro": "Saltar intro",
        "Skips the current intro/outro when prompted.":
          "Salta la intro o el final cuando sale el aviso.",
        "Show Statistics": "Mostrar estadísticas",
        "Toggles the playback statistics overlay.":
          "Muestra u oculta los datos de reproducción.",
        "Cycle Audio Presets": "Cambiar el perfil de audio",
        "Switch between Night Mode, Voice Clarity, and OFF modes.":
          "Alterna entre modo noche, voces claras y desactivado.",
        Mute: "Silenciar",
        "Playback Speed Menu": "Menú de velocidad",
        "Subtitle Track Menu": "Menú de subtítulos",
        "Audio Track Menu": "Menú de audio",
        "Episode List": "Lista de episodios",
        "Subtitle Delay": "Retraso de los subtítulos",
        "Show/Hide Subtitles": "Mostrar u ocultar subtítulos",
        "Ultrawide Zoom In": "Zoom para ultrapanorámico",
        "Cycle between panscan 0.5, 1 and 0.":
          "Alterna entre medio, completo y sin zoom.",
        "Efficient upscaling for lower-end hardware.":
          "Escalado ligero para equipos modestos.",
        "Balanced upscaling for most systems.":
          "Escalado equilibrado para la mayoría de equipos.",
        "High-quality upscaling for powerful GPUs.":
          "Escalado de alta calidad para gráficas potentes.",
        "Clear Anime4K": "Quitar Anime4K",
        "Removes only Anime4K shaders.": "Quita solo los filtros Anime4K.",
        "Reset All Shaders": "Quitar todos los filtros",
        "Disables all active GLSL shaders.":
          "Desactiva todos los filtros activos.",
        "Cycle Visual Profile": "Cambiar el modo de imagen",
        "Switch between Kai (Cinematic), Vivid, and Original.":
          "Alterna entre Kai (cine), Vívido y Original.",
        "Toggle Auto ICC": "Activar o quitar el perfil ICC",
        "Enables/disables automatic ICC profile correction.":
          "Activa o desactiva la corrección automática con el perfil ICC.",
        "Toggle Debanding": "Activar o quitar el suavizado de degradados",
        "Fixes color banding artifacts in gradients.":
          "Corrige las bandas de color en los degradados.",
        "Adaptive Sharpen": "Enfoque adaptativo",
        "Smart sharpening for softer content.":
          "Da nitidez a contenido poco definido.",
        "Toggle Denoiser (Filter)": "Reducir ruido (filtro)",
        "Hardware-based temporal+spatial denoising.":
          "Reducción de ruido con la gráfica.",
        "Toggle Denoiser (Shader)": "Reducir ruido (ligero)",
        "Shader-based denoising (lighter).": "Reducción de ruido más ligera.",
        "SVP Motion Smoothing": "Movimiento suave SVP",
        "Enables high frame rate interpolation.":
          "Activa la interpolación de fotogramas.",
        Deinterlace: "Desentrelazar",
        "Fixes combing artifacts in older content.":
          "Corrige las rayas del contenido antiguo.",
        "Deinterlace + SVP": "Desentrelazar + SVP",
        "Combined processing for interlaced content.":
          "Las dos cosas a la vez para contenido entrelazado.",
        "Navigate Grid / Sidebar": "Moverse por la cuadrícula y el menú",
        Back: "Atrás",
        "Return to Board": "Volver al inicio",
        "Cycle Pages": "Cambiar de página",
        "Cycle through the 6 main pages (Board → Discover → Library → …).":
          "Recorre las 6 páginas principales (Inicio → Descubrir → Biblioteca → …).",
        "Seek / Volume": "Avanzar / Volumen",
        "Play / Pause": "Reproducir / Pausa",
        "Next Episode": "Episodio siguiente",
        "Press left stick.": "Pulsa la palanca izquierda.",
        "Press right stick.": "Pulsa la palanca derecha.",
        // Stream tags
        "10-bit": "10 bits",
        Uncensored: "Sin censura",
        // Detail page and hover popup
        "Cast & Crew": "Reparto y equipo",
        Cast: "Reparto",
        Director: "Dirección",
        Directors: "Dirección",
        Tags: "Géneros",
        Plot: "Resumen",
        "No details available": "Sin datos",
        "Loading metadata...": "Cargando datos...",
        "Watch Now": "Ver ahora",
        Movie: "Película",
        "Star the project": "Dar una estrella",
        "Support Development": "Apoyar el proyecto",
        // Strings Stremio itself hardcodes in English
        "Subtitles Settings": "Ajustes de subtítulos",
        "Allowed Subtitles Language": "Idiomas de subtítulos permitidos",
        "Subtitles Keywords Prioritization":
          "Palabras de subtítulos preferidas",
        "Subtitles Selection Mode": "Qué subtítulos elegir al empezar",
        "Use mpv for external subtitles": "Usar mpv para subtítulos externos",
        "Allowed Audio Language": "Idiomas de audio permitidos",
        "Max Volume": "Volumen máximo",
        "Default Playback Speed": "Velocidad de reproducción",
        "Surround sound": "Sonido envolvente",
        "Remember Track Selection": "Recordar audio y subtítulos elegidos",
        "Show Subtitle Selected Toast": "Avisar al cargar subtítulos",
        "Allow Embedded Subtitle Delay":
          "Permitir retrasar subtítulos del vídeo",
        "Show Discord Rich Presence": "Mostrar en Discord lo que ves",
        "Parse Links On Paste": "Abrir enlaces al pegarlos",
        "Toggle Subtitles": "Mostrar u ocultar subtítulos",
        "Select All": "Seleccionar todo",
        "Clear All": "Quitar todo",
        "Any Language": "Cualquier idioma",
        "Select Default Subtitle": "Los predeterminados",
        "Select Forced Subtitle": "Los forzados",
        "Select Disabled": "Ninguno",
        "Player loaded subtitles": "Subtítulos cargados en el reproductor",
        "Subtitle track loaded": "Pista de subtítulos cargada",
        "Stream opened in external player": "Vídeo abierto en otro reproductor",
        // Common track labels
        "Latin American Spanish": "Español (Latinoamérica)",
        "Spanish (Latin America)": "Español (Latinoamérica)",
        "Spanish (Latin American)": "Español (Latinoamérica)",
        "European Spanish": "Español (España)",
        "Spanish (Spain)": "Español (España)",
        "Spanish (European)": "Español (España)",
        "Castilian": "Español (España)",
        "Brazilian Portuguese": "Portugués (Brasil)",
        Forced: "Forzados",
      },
      genres: {
        Action: "Acción",
        Adventure: "Aventura",
        Animation: "Animación",
        Biography: "Biografía",
        Comedy: "Comedia",
        Crime: "Crimen",
        Documentary: "Documental",
        Family: "Familiar",
        Fantasy: "Fantasía",
        History: "Historia",
        Horror: "Terror",
        Music: "Música",
        Mystery: "Misterio",
        Romance: "Romance",
        "Sci-Fi": "Ciencia ficción",
        "Science Fiction": "Ciencia ficción",
        Sport: "Deporte",
        Sports: "Deportes",
        War: "Bélico",
        Supernatural: "Sobrenatural",
        Suspense: "Suspense",
        "Slice of Life": "Vida cotidiana",
        School: "Escolar",
        "Martial Arts": "Artes marciales",
        Military: "Militar",
        Historical: "Histórico",
        Psychological: "Psicológico",
        Space: "Espacio",
        "Super Power": "Superpoderes",
        "Time Travel": "Viajes en el tiempo",
        Vampire: "Vampiros",
        Mythology: "Mitología",
        "Award Winning": "Premiado",
        "Reality-TV": "Telerrealidad",
        "Talk-Show": "Programa de entrevistas",
        "Game-Show": "Concurso",
        News: "Noticias",
        Short: "Corto",
        Superhero: "Superhéroes",
        "Action & Adventure": "Acción y aventura",
        "Sci-Fi & Fantasy": "Ciencia ficción y fantasía",
        "War & Politics": "Bélico y política",
        Kids: "Infantil",
        Reality: "Telerrealidad",
        Talk: "Programa de entrevistas",
        // MyAnimeList themes and demographics
        Medical: "Médico",
        Gore: "Violencia explícita",
        Gourmet: "Gastronomía",
        Detective: "Detectives",
        "Avant Garde": "Vanguardia",
        "Adult Cast": "Personajes adultos",
        Anthropomorphic: "Antropomórfico",
        Childcare: "Crianza",
        "Combat Sports": "Deportes de combate",
        "Team Sports": "Deportes de equipo",
        Delinquents: "Delincuentes juveniles",
        Educational: "Educativo",
        "Gag Humor": "Humor absurdo",
        "High Stakes Game": "Juegos de alto riesgo",
        "Love Polygon": "Enredo amoroso",
        "Organized Crime": "Crimen organizado",
        "Otaku Culture": "Cultura otaku",
        Parody: "Parodia",
        "Performing Arts": "Artes escénicas",
        Pets: "Mascotas",
        Racing: "Carreras",
        Reincarnation: "Reencarnación",
        "Reverse Harem": "Harem inverso",
        Samurai: "Samuráis",
        Showbiz: "Mundo del espectáculo",
        "Strategy Game": "Juegos de estrategia",
        Survival: "Supervivencia",
        "Urban Fantasy": "Fantasía urbana",
        "Video Game": "Videojuegos",
        Villainess: "Villana",
        "Visual Arts": "Artes visuales",
        Workplace: "Trabajo",
      },
      critics: "crítica",
      audience: "público",
      showRatings: (site) => `Mostrar nota de ${site}`,
      endsAt: (time) => `Termina a las ${time}`,
      seasons: (n) => (n === 1 ? "1 temporada" : `${n} temporadas`),
      episodes: (n) => (n === 1 ? "1 episodio" : `${n} episodios`),
      ongoing: "En emisión",
      movie: "Película",
      voice: "(voz)",
      watched: "Visto",
      enterApiKey: "Escribe la clave...",
    },
  };

  // Codes Stremio may use for each locale ("es-ES" today, "spa" in older profiles)
  const ISO_639_2 = { spa: "es" };

  function getInterfaceLocale() {
    try {
      const { settings } = JSON.parse(localStorage.getItem("profile")) || {};
      const code = String(settings?.interfaceLanguage || "").split("-")[0];
      return LOCALES[ISO_639_2[code] || code] ? ISO_639_2[code] || code : null;
    } catch {
      return null;
    }
  }

  let locale = null; // Active entry of LOCALES, or null for English
  let languageNames = {}; // "Spanish" -> "Español", from the browser's own data

  function buildLanguageNames(code) {
    const names = {};
    const english = new Intl.DisplayNames("en", { type: "language" });
    const local = new Intl.DisplayNames(code, { type: "language" });
    const letters = "abcdefghijklmnopqrstuvwxyz";
    for (const a of letters) {
      for (const b of letters) {
        const name = local.of(a + b);
        if (name !== a + b) {
          names[english.of(a + b)] = name[0].toUpperCase() + name.slice(1);
        }
      }
    }
    return names;
  }

  const lookUp = (table, key) => (Object.hasOwn(table, key) ? table[key] : null);

  function translateText(text) {
    const known = lookUp(locale.text, text) || lookUp(languageNames, text);
    if (known) return known;

    const ratings = /^Show (.+) Ratings$/.exec(text);
    if (ratings) {
      return locale.showRatings(
        ratings[1]
          .replace("Critics", locale.critics)
          .replace("Audience", locale.audience),
      );
    }
    // Multi-select values: "English, Spanish"
    if (text.includes(", ")) {
      return text
        .split(", ")
        .map((t) => lookUp(locale.text, t) || lookUp(languageNames, t) || t)
        .join(", ");
    }
    return null;
  }

  const translateGenre = (text) => lookUp(locale.genres, text);

  const translateInfo = (text) =>
    text
      .replace(/(\d+)[-–]?Ongoing/, (_, year) => `${year} · ${locale.ongoing}`)
      .replace(/(^| • )Movie\b/, (_, start) => start + locale.movie)
      .replace(/\b(\d+) Seasons?\b/, (_, n) => locale.seasons(Number(n)))
      .replace(/\b(\d+) Episodes?\b/, (_, n) => locale.episodes(Number(n)));

  // Only UI text: never titles, plots or people's names
  const RULES = [
    {
      selector: [
        ".kai-mpv-setting",
        ".player-clock-settings-option",
        ".auto-fullscreen-option",
        ".oled-theme-option",
        ".kai-api-keys-section",
        ".hero-banner-settings-section",
        ".kai-shortcut-section",
        ".kai-shortcut-section ~ .option-container-EGlcv",
        ".kai-links-row",
        ".hero-overlay-actions",
        ".show-page-section-label",
        ".spec-director",
        ".metadata-popup-genres-label",
        ".metadata-popup-plot-label",
        ".metadata-popup-persons-label",
        ".metadata-popup-no-data-text",
        ".metadata-popup-loading",
        ".kai-stream-tags .video",
        ".kai-stream-tags .version",
        // Stremio
        ".option-name-container-exGMI",
        ".multiselect-container-w0c9l",
        ".settings-header-eaWnm",
        ".variant-label-opjnP",
        ".audio-menu-qB4SQ .label-_DvDN",
        ".toast-item-container-nG0uk",
      ].join(", "),
      translate: translateText,
    },
    {
      selector: ".metadata-popup-genre-badge, .hero-badge",
      translate: translateGenre,
    },
    {
      selector:
        ".show-page-meta-year, .metadata-popup-title-year, .metadata-popup-title-runtime, .hero-meta-text",
      translate: translateInfo,
    },
    {
      selector:
        ".show-page-person-character:not(.spec-director), .metadata-popup-person-character",
      translate: (text) => text.replace("(voice)", locale.voice),
    },
    {
      selector: "#player-clock-ends",
      translate: (text) =>
        text.replace(/^Ends at (.+)$/, (_, time) => locale.endsAt(time)),
    },
  ];
  const ANY_RULE = RULES.map((rule) => rule.selector).join(", ");

  // Changes text values in place, so React keeps its own nodes
  function translateTree(root, translate) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.data.trim();
      if (!text || node.parentElement?.closest("kbd, input")) continue;
      const translated = translate(text);
      if (translated && translated !== text) {
        node.data = node.data.replace(text, () => translated);
      }
    }
  }

  function translateElement(element) {
    if (!element.closest(ANY_RULE) && !element.querySelector(ANY_RULE)) return;
    for (const { selector, translate } of RULES) {
      if (element.closest(selector)) translateTree(element, translate);
      else {
        element
          .querySelectorAll(selector)
          .forEach((match) => translateTree(match, translate));
      }
    }
    element
      .querySelectorAll(
        '.kai-api-keys-section input[placeholder="Enter API Key..."]',
      )
      .forEach((input) => (input.placeholder = locale.enterApiKey));
  }

  const observer = new MutationObserver((mutations) => {
    const elements = new Set();
    for (const { type, target, addedNodes } of mutations) {
      // React reuses text nodes when an option or track changes
      if (type === "characterData") {
        if (target.parentElement?.closest(ANY_RULE)) {
          elements.add(target.parentElement);
        }
        continue;
      }
      for (const node of addedNodes) {
        const element =
          node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
        if (element?.isConnected) elements.add(element);
      }
    }
    elements.forEach(translateElement);
  });

  const style = document.createElement("style");

  // Runs on navigation: a new interface language applies when leaving the settings page
  function update() {
    const code = getInterfaceLocale();
    if (LOCALES[code] === (locale || undefined)) return;

    observer.disconnect();
    style.remove();
    locale = LOCALES[code] || null;
    if (!locale) return;

    languageNames = buildLanguageNames(code);
    style.textContent = `.meta-item-container-Tj0Ib .watched-icon-layer-bi3DO::after { content: "${locale.watched}" !important; }`;
    document.head.append(style);
    translateElement(document.body);
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  function init() {
    update();
    window.addEventListener("hashchange", update);
  }

  window.KaiLocalization = { getInterfaceLocale };
  if (document.body) init();
  else document.addEventListener("DOMContentLoaded", init);
})();
