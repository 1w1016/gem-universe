(function () {
  "use strict";

  const STORAGE_KEYS = {
    customSongs: "gem-universe.custom-songs.v1",
    lyrics: "gem-universe.lyrics.v1",
    favorites: "gem-universe.favorites.v1"
  };

  const ALBUMS = [
    {
      title: "18...",
      year: 2009,
      subtitle: "十八岁的宣言",
      mark: "18...",
      colors: ["#7e514e", "#2a273a"],
      effect: "radial-gradient(circle at 65% 23%, rgba(255, 222, 185, .36) 0 2%, transparent 2.5%), radial-gradient(circle at 70% 30%, rgba(255, 255, 255, .08) 0 15%, transparent 16%), linear-gradient(150deg, transparent 46%, rgba(255, 255, 255, .08) 47% 48%, transparent 49%)"
    },
    {
      title: "My Secret",
      year: 2010,
      subtitle: "少女的秘密花园",
      mark: "MY<br>SECRET",
      colors: ["#4c5e59", "#211b2e"],
      effect: "radial-gradient(ellipse at 50% 65%, rgba(220, 239, 214, .17) 0 9%, transparent 10%), radial-gradient(ellipse at 50% 65%, transparent 0 18%, rgba(220, 239, 214, .08) 18.5% 19%, transparent 19.5%), repeating-linear-gradient(90deg, transparent 0 24px, rgba(255, 255, 255, .03) 25px)"
    },
    {
      title: "Xposed",
      year: 2012,
      subtitle: "把真实暴露在聚光灯下",
      mark: "X<br>POSED",
      colors: ["#4d343b", "#171319"],
      effect: "linear-gradient(115deg, transparent 0 43%, rgba(255, 255, 255, .1) 43.2% 43.5%, transparent 43.7%), radial-gradient(circle at 50% 46%, transparent 0 22%, rgba(255, 255, 255, .1) 22.3% 22.5%, transparent 22.8%)"
    },
    {
      title: "新的心跳",
      year: 2015,
      subtitle: "重新定义自己",
      mark: "HEART<br>BEAT",
      colors: ["#2e5367", "#3d1f42"],
      effect: "radial-gradient(circle at 50% 48%, rgba(255, 255, 255, .15) 0 3%, transparent 4%), repeating-radial-gradient(circle at 50% 48%, transparent 0 16px, rgba(255, 255, 255, .07) 17px, transparent 18px 28px)"
    },
    {
      title: "摩天动物园",
      year: 2019,
      subtitle: "写给都市的现代寓言",
      mark: "CITY<br>ZOO",
      colors: ["#154b51", "#172a42", "#3d2739"],
      effect: "linear-gradient(90deg, transparent 49.6%, rgba(255, 255, 255, .11) 50%, transparent 50.4%), linear-gradient(0deg, transparent 49.6%, rgba(255, 255, 255, .08) 50%, transparent 50.4%), radial-gradient(circle at 50% 50%, rgba(255, 229, 173, .2) 0 7%, transparent 7.5%)"
    },
    {
      title: "启示录",
      year: 2022,
      subtitle: "一场关于光与暗的自我寓言",
      mark: "REVE<br>LATION",
      colors: ["#41203e", "#18131f", "#3a1f35"],
      effect: "radial-gradient(circle at 50% 48%, rgba(255, 232, 217, .35) 0 2%, transparent 3%), radial-gradient(circle at 50% 48%, transparent 0 18%, rgba(255, 255, 255, .1) 18.4% 18.6%, transparent 19%), conic-gradient(from 0deg at 50% 48%, transparent, rgba(255, 255, 255, .05), transparent 25%, rgba(255, 255, 255, .06), transparent 50%)"
    }
  ];

  const state = {
    catalog: [],
    customSongs: loadJSON(STORAGE_KEYS.customSongs, []),
    lyrics: loadJSON(STORAGE_KEYS.lyrics, {}),
    favorites: new Set(loadJSON(STORAGE_KEYS.favorites, [])),
    audioIds: new Set(),
    currentSong: null,
    currentView: localStorage.getItem("gem-universe.view.v1") || "list",
    type: "全部",
    era: "全部年代",
    album: null,
    search: "",
    visibleSongs: [],
    shuffle: false,
    repeat: false,
    activeLyricIndex: -1,
    currentObjectUrl: null,
    audioTargetId: null,
    lyricTargetId: null,
    toastTimer: null
  };

  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  const $$ = function (selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  };

  const els = {
    header: $(".site-header"),
    mobileMenu: $("#mobile-menu"),
    mainNav: $(".main-nav"),
    songTotal: $("#song-total"),
    albumRail: $("#album-rail"),
    searchInput: $("#search-input"),
    addSongTrigger: $("#add-song-trigger"),
    emptyAdd: $("#empty-add"),
    shuffleAll: $("#shuffle-all"),
    typeFilters: $("#type-filters"),
    eraFilters: $("#era-filters"),
    resultCount: $("#result-count"),
    resultContext: $("#result-context"),
    trackList: $("#track-list"),
    emptyState: $("#empty-state"),
    audioInput: $("#audio-input"),
    lyricFileInput: $("#lyric-file-input"),
    importAudioTrigger: $("#import-audio-trigger"),
    heroPlay: $("#hero-play"),
    audio: $("#audio-element"),
    playerDock: $("#player-dock"),
    nowArt: $("#now-art"),
    nowTitle: $("#now-title"),
    nowAlbum: $("#now-album"),
    playButton: $("#play-button"),
    prevButton: $("#prev-button"),
    nextButton: $("#next-button"),
    shuffleButton: $("#shuffle-button"),
    repeatButton: $("#repeat-button"),
    favoriteCurrent: $("#favorite-current"),
    currentTime: $("#current-time"),
    durationTime: $("#duration-time"),
    playerProgress: $("#player-progress"),
    playerProgressFill: $("#player-progress-fill"),
    muteButton: $("#mute-button"),
    volumeInput: $("#volume-input"),
    openLyrics: $("#open-lyrics"),
    attachCurrent: $("#attach-current"),
    lyricDrawer: $("#lyric-drawer"),
    lyricTitle: $("#lyric-title"),
    lyricSubtitle: $("#lyric-subtitle"),
    lyricStage: $("#lyrics-stage"),
    lyricsEmpty: $("#lyrics-empty"),
    lyricsLines: $("#lyrics-lines"),
    lyricEditor: $("#lyric-editor"),
    lyricTextarea: $("#lyric-textarea"),
    importLyrics: $("#import-lyrics"),
    editLyrics: $("#edit-lyrics"),
    openTrackAudio: $("#open-track-audio"),
    cancelEdit: $("#cancel-edit"),
    saveLyrics: $("#save-lyrics"),
    songModal: $("#song-modal"),
    songForm: $("#song-form"),
    exportLibrary: $("#export-library"),
    clearData: $("#clear-data"),
    toast: $("#toast")
  };

  init();

  function init() {
    state.catalog = mergeCatalog(state.customSongs);
    setupAlbums();
    setupFilters();
    renderTracks();
    setupEvents();
    setupAudio();
    refreshAudioAvailability();
    updateSongCount();
    restoreView();

    if (window.matchMedia("(max-width: 700px)").matches) {
      els.searchInput.placeholder = "搜索歌曲或专辑";
    }
  }

  function loadJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      showToast("本地存储空间不足，无法保存");
      return false;
    }
  }

  function mergeCatalog(customSongs) {
    const base = Array.isArray(window.GEM_CATALOG) ? window.GEM_CATALOG : [];
    const safeCustom = Array.isArray(customSongs) ? customSongs.map(function (song, index) {
      const colors = song.art && Array.isArray(song.art)
        ? song.art
        : ["#716578", "#26212d", "#ec6b63"];
      return Object.assign({}, song, {
        art: colors,
        order: base.length + index,
        tags: Array.isArray(song.tags) ? song.tags : []
      });
    }) : [];
    return base.concat(safeCustom).sort(function (a, b) {
      return b.year - a.year || b.order - a.order;
    });
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function setupAlbums() {
    els.albumRail.innerHTML = ALBUMS.map(function (album, index) {
      const count = state.catalog.filter(function (song) {
        return song.album === album.title;
      }).length;
      return [
        '<article class="album-card" data-album="' + escapeHTML(album.title) + '" tabindex="0" role="button" aria-label="筛选' + escapeHTML(album.title) + '专辑">',
        '  <div class="album-top"><span>ALBUM 0' + (index + 1) + '</span><span>' + album.year + '</span></div>',
        '  <div class="album-mark">' + album.mark + '<small>G.E.M. · ' + album.year + '</small></div>',
        '  <div class="album-bottom">',
        '    <div><h3>' + escapeHTML(album.title) + '</h3><p>' + escapeHTML(album.subtitle) + ' · ' + count + ' 首</p></div>',
        '    <span class="album-play" aria-hidden="true">▶</span>',
        "  </div>",
        "</article>"
      ].join("");
    }).join("");

    els.albumRail.style.setProperty("--album-set", "ready");
    $$(".album-card", els.albumRail).forEach(function (card, index) {
      const album = ALBUMS[index];
      card.style.setProperty("--album-bg", "linear-gradient(145deg, " + album.colors.join(", ") + ")");
      card.style.setProperty("--album-effect", album.effect);
      card.addEventListener("click", function () {
        selectAlbum(album.title);
      });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectAlbum(album.title);
        }
      });
    });
  }

  function selectAlbum(albumTitle) {
    state.album = state.album === albumTitle ? null : albumTitle;
    state.search = "";
    els.searchInput.value = "";
    renderTracks();
    $("#library").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setupFilters() {
    const types = ["全部", "录音室专辑", "单曲", "EP", "影视 / 合作", "现场 / 改编"];
    const eras = ["全部年代", "2008–2012", "2013–2017", "2018–2022", "2023–现在"];
    els.typeFilters.innerHTML = types.map(function (type) {
      return '<button class="filter-chip' + (type === state.type ? " active" : "") + '" type="button" data-filter-type="' + escapeHTML(type) + '">' + escapeHTML(type) + "</button>";
    }).join("");
    els.eraFilters.innerHTML = eras.map(function (era) {
      return '<button class="filter-chip' + (era === state.era ? " active" : "") + '" type="button" data-filter-era="' + escapeHTML(era) + '">' + escapeHTML(era) + "</button>";
    }).join("");

    els.typeFilters.addEventListener("click", function (event) {
      const button = event.target.closest("[data-filter-type]");
      if (!button) return;
      state.type = button.dataset.filterType;
      $$(".filter-chip", els.typeFilters).forEach(function (chip) {
        chip.classList.toggle("active", chip === button);
      });
      renderTracks();
    });

    els.eraFilters.addEventListener("click", function (event) {
      const button = event.target.closest("[data-filter-era]");
      if (!button) return;
      state.era = button.dataset.filterEra;
      $$(".filter-chip", els.eraFilters).forEach(function (chip) {
        chip.classList.toggle("active", chip === button);
      });
      renderTracks();
    });
  }

  function matchesEra(year) {
    switch (state.era) {
      case "2008–2012":
        return year >= 2008 && year <= 2012;
      case "2013–2017":
        return year >= 2013 && year <= 2017;
      case "2018–2022":
        return year >= 2018 && year <= 2022;
      case "2023–现在":
        return year >= 2023;
      default:
        return true;
    }
  }

  function filteredSongs() {
    const query = state.search.trim().toLocaleLowerCase("zh-CN");
    return state.catalog.filter(function (song) {
      const typeMatch = state.type === "全部" || song.type === state.type;
      const eraMatch = matchesEra(Number(song.year));
      const albumMatch = !state.album || song.album === state.album;
      const haystack = [
        song.title,
        song.album,
        song.year,
        song.type,
        (song.tags || []).join(" "),
        song.note || ""
      ].join(" ").toLocaleLowerCase("zh-CN");
      return typeMatch && eraMatch && albumMatch && (!query || haystack.includes(query));
    });
  }

  function renderTracks() {
    const songs = filteredSongs();
    state.visibleSongs = songs;
    els.resultCount.textContent = songs.length;
    els.resultContext.textContent = state.album
      ? state.album + " · 点按专辑可取消"
      : state.search
        ? "搜索结果"
        : state.type + " · " + state.era;

    els.trackList.classList.toggle("grid-view", state.currentView === "grid");
    els.trackList.innerHTML = [
      '<div class="track-head" aria-hidden="true">',
      "<span>#</span><span>歌曲</span><span>专辑 / 出处</span><span>关键词</span><span>类型</span><span>操作</span>",
      "</div>"
    ].join("") + songs.map(function (song, index) {
      const current = state.currentSong && state.currentSong.id === song.id ? " is-current" : "";
      const hasLyrics = Boolean((state.lyrics[song.id] || "").trim());
      const hasAudio = state.audioIds.has(song.id);
      const art = "linear-gradient(135deg, " + song.art[0] + " 0%, " + song.art[1] + " 58%, " + song.art[2] + " 100%)";
      return [
        '<article class="track-row' + current + '" data-song-id="' + escapeHTML(song.id) + '">',
        '  <span class="track-number">' + String(index + 1).padStart(2, "0") + "</span>",
        '  <div class="track-main">',
        '    <button class="track-thumb" type="button" data-play-id="' + escapeHTML(song.id) + '" aria-label="播放' + escapeHTML(song.title) + '" style="--track-art:' + art + '"></button>',
        "    <div class=\"track-title-wrap\">",
        '      <span class="track-title">' + escapeHTML(song.title) + "</span>",
        '      <span class="track-meta">' + song.year + " · " + escapeHTML(song.album) + "</span>",
        "    </div>",
        "  </div>",
        '  <span class="track-album">' + escapeHTML(song.album || "未分类") + "</span>",
        '  <span class="track-detail">' + escapeHTML((song.tags || []).join(" · ") || song.note || "—") + "</span>",
        '  <span class="track-type">' + escapeHTML(song.type) + "</span>",
        '  <span class="track-duration" data-duration-id="' + escapeHTML(song.id) + '">' + (hasAudio ? "本地" : "—") + "</span>",
        '  <div class="track-actions">',
        '    <button class="track-action play-row" type="button" data-play-id="' + escapeHTML(song.id) + '" aria-label="播放">▶</button>',
        '    <button class="track-action lyrics-row' + (hasLyrics ? " has-lyrics" : "") + '" type="button" data-lyrics-id="' + escapeHTML(song.id) + '" title="查看歌词">词</button>',
        '    <button class="track-action" type="button" data-audio-id="' + escapeHTML(song.id) + '" title="' + (hasAudio ? "重新绑定本地音频" : "绑定本地音频") + '">' + (hasAudio ? "已绑定" : "绑定音频") + "</button>",
        "  </div>",
        "</article>"
      ].join("");
    }).join("");

    els.emptyState.hidden = songs.length > 0;
    els.trackList.hidden = songs.length === 0;
    markCurrentRow();
  }

  function setupEvents() {
    window.addEventListener("scroll", function () {
      els.header.classList.toggle("scrolled", window.scrollY > 24);
    }, { passive: true });

    els.mobileMenu.addEventListener("click", function () {
      const open = els.mainNav.classList.toggle("open");
      els.mobileMenu.setAttribute("aria-expanded", String(open));
    });

    $$(".main-nav a", els.mainNav).forEach(function (link) {
      link.addEventListener("click", closeMobileMenu);
    });

    els.searchInput.addEventListener("input", function () {
      state.search = els.searchInput.value;
      if (state.search) state.album = null;
      renderTracks();
    });

    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("#library").scrollIntoView({ behavior: "smooth" });
        window.setTimeout(function () {
          els.searchInput.focus();
        }, 350);
      }
      if (event.key === "Escape") closeMobileMenu();
    });

    els.trackList.addEventListener("click", function (event) {
      const playButton = event.target.closest("[data-play-id]");
      const lyricsButton = event.target.closest("[data-lyrics-id]");
      const audioButton = event.target.closest("[data-audio-id]");
      const row = event.target.closest(".track-row");
      if (playButton) {
        playSong(playButton.dataset.playId);
      } else if (lyricsButton) {
        openLyrics(lyricsButton.dataset.lyricsId);
      } else if (audioButton) {
        chooseAudioFor(audioButton.dataset.audioId);
      } else if (row && event.detail === 2) {
        playSong(row.dataset.songId);
      }
    });

    $$(".view-switch button").forEach(function (button) {
      button.addEventListener("click", function () {
        state.currentView = button.dataset.view;
        localStorage.setItem("gem-universe.view.v1", state.currentView);
        $$(".view-switch button").forEach(function (item) {
          item.classList.toggle("active", item === button);
        });
        renderTracks();
      });
    });

    els.heroPlay.addEventListener("click", function () {
      const featured = state.catalog.find(function (song) { return song.id === "bubble"; });
      playSong(featured ? featured.id : state.catalog[0] && state.catalog[0].id);
    });

    els.shuffleAll.addEventListener("click", function () {
      state.shuffle = true;
      updateShuffleButton();
      playRandom();
    });

    els.playButton.addEventListener("click", function () {
      if (!state.currentSong) {
        const first = state.visibleSongs[0] || state.catalog[0];
        if (first) playSong(first.id);
        return;
      }
      if (!els.audio.src) {
        chooseAudioFor(state.currentSong.id);
        showToast("请先为这首歌绑定本地音频");
        return;
      }
      if (els.audio.paused) {
        els.audio.play().catch(handlePlayError);
      } else {
        els.audio.pause();
      }
    });

    els.prevButton.addEventListener("click", function () {
      if (!state.currentSong) return;
      if (els.audio.currentTime > 3) {
        els.audio.currentTime = 0;
        return;
      }
      playAdjacent(-1);
    });

    els.nextButton.addEventListener("click", function () {
      playAdjacent(1);
    });

    els.shuffleButton.addEventListener("click", function () {
      state.shuffle = !state.shuffle;
      updateShuffleButton();
      showToast(state.shuffle ? "已开启随机播放" : "已切换顺序播放");
    });

    els.repeatButton.addEventListener("click", function () {
      state.repeat = !state.repeat;
      els.repeatButton.classList.toggle("active", state.repeat);
      els.repeatButton.setAttribute("aria-label", state.repeat ? "关闭单曲循环" : "开启单曲循环");
      showToast(state.repeat ? "已开启单曲循环" : "已关闭单曲循环");
    });

    els.favoriteCurrent.addEventListener("click", function () {
      if (!state.currentSong) return;
      toggleFavorite(state.currentSong.id);
    });

    els.volumeInput.addEventListener("input", function () {
      els.audio.volume = Number(els.volumeInput.value);
      els.audio.muted = false;
      updateMuteIcon();
    });

    els.muteButton.addEventListener("click", function () {
      els.audio.muted = !els.audio.muted;
      updateMuteIcon();
    });

    els.playerProgress.addEventListener("click", seekFromPointer);
    els.playerProgress.addEventListener("keydown", function (event) {
      if (!els.audio.duration) return;
      if (event.key === "ArrowRight") els.audio.currentTime = Math.min(els.audio.duration, els.audio.currentTime + 5);
      if (event.key === "ArrowLeft") els.audio.currentTime = Math.max(0, els.audio.currentTime - 5);
    });

    els.importAudioTrigger.addEventListener("click", function () {
      chooseAudioFor(null);
    });

    els.attachCurrent.addEventListener("click", function () {
      if (!state.currentSong) {
        showToast("请先选择一首歌");
        return;
      }
      chooseAudioFor(state.currentSong.id);
    });

    els.openTrackAudio.addEventListener("click", function () {
      if (!state.currentSong) return;
      chooseAudioFor(state.currentSong.id);
    });

    els.audioInput.addEventListener("change", function () {
      importAudioFiles(Array.from(els.audioInput.files || []), state.audioTargetId);
      els.audioTargetId = null;
      els.audioInput.value = "";
    });

    els.playerDock.addEventListener("dragover", function (event) {
      event.preventDefault();
      els.playerDock.classList.add("drop-ready");
    });

    els.playerDock.addEventListener("dragleave", function () {
      els.playerDock.classList.remove("drop-ready");
    });

    els.playerDock.addEventListener("drop", function (event) {
      event.preventDefault();
      els.playerDock.classList.remove("drop-ready");
      const files = Array.from(event.dataTransfer.files || []).filter(function (file) {
        return file.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(file.name);
      });
      if (!files.length) {
        showToast("请拖入音频文件");
        return;
      }
      importAudioFiles(files, state.currentSong ? state.currentSong.id : null);
    });

    els.openLyrics.addEventListener("click", function () {
      if (!state.currentSong) {
        showToast("请先选择一首歌");
        return;
      }
      openLyrics(state.currentSong.id);
    });

    $$("[data-close-lyrics]").forEach(function (item) {
      item.addEventListener("click", closeLyrics);
    });

    els.importLyrics.addEventListener("click", function () {
      if (!state.lyricTargetId) return;
      els.lyricFileInput.click();
    });

    els.lyricFileInput.addEventListener("change", function () {
      const file = els.lyricFileInput.files && els.lyricFileInput.files[0];
      if (file) importLyricFile(file);
      els.lyricFileInput.value = "";
    });

    els.editLyrics.addEventListener("click", enterLyricEdit);
    els.cancelEdit.addEventListener("click", exitLyricEdit);
    els.saveLyrics.addEventListener("click", saveCurrentLyrics);

    els.lyricsLines.addEventListener("click", function (event) {
      const line = event.target.closest("[data-time]");
      if (!line || !state.currentSong) return;
      els.audio.currentTime = Number(line.dataset.time);
      if (els.audio.src && els.audio.paused) {
        els.audio.play().catch(handlePlayError);
      }
    });

    els.addSongTrigger.addEventListener("click", openSongModal);
    els.emptyAdd.addEventListener("click", openSongModal);
    els.songForm.addEventListener("submit", saveCustomSong);

    els.exportLibrary.addEventListener("click", exportLocalLibrary);
    els.clearData.addEventListener("click", clearLocalData);
  }

  function closeMobileMenu() {
    els.mainNav.classList.remove("open");
    els.mobileMenu.setAttribute("aria-expanded", "false");
  }

  function restoreView() {
    $$(".view-switch button").forEach(function (button) {
      button.classList.toggle("active", button.dataset.view === state.currentView);
    });
  }

  function updateSongCount() {
    els.songTotal.textContent = String(state.catalog.length);
  }

  function sanitizeId(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\u3400-\u9fff]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
  }

  function openSongModal() {
    els.songForm.reset();
    $('[name="year"]', els.songForm).value = "2026";
    if (typeof els.songModal.showModal === "function") {
      els.songModal.showModal();
    } else {
      els.songModal.setAttribute("open", "");
    }
  }

  function saveCustomSong(event) {
    event.preventDefault();
    if (!els.songForm.reportValidity()) return;
    const form = new FormData(els.songForm);
    const title = String(form.get("title") || "").trim();
    if (!title) return;
    const album = String(form.get("album") || "").trim() || "我的收藏";
    const tagList = String(form.get("mood") || "")
      .split(/[,，、]/)
      .map(function (tag) { return tag.trim(); })
      .filter(Boolean)
      .slice(0, 5);
    const idBase = sanitizeId(title) || "custom-song";
    let id = idBase;
    let suffix = 2;
    while (state.catalog.some(function (song) { return song.id === id; })) {
      id = idBase + "-" + suffix++;
    }
    const artOptions = [
      ["#796f85", "#2f2539", "#e77068"],
      ["#4e7d7b", "#1d2d42", "#d8b36e"],
      ["#7c565e", "#33223c", "#9ce4dc"],
      ["#675e46", "#282638", "#e58b71"]
    ];
    const song = {
      id: id,
      title: title,
      year: Number(form.get("year")) || new Date().getFullYear(),
      album: album,
      type: String(form.get("type") || "单曲"),
      tags: tagList,
      note: "用户添加",
      art: artOptions[state.customSongs.length % artOptions.length],
      order: 10000 + state.customSongs.length
    };

    state.customSongs.push(song);
    if (!saveJSON(STORAGE_KEYS.customSongs, state.customSongs)) {
      state.customSongs.pop();
      return;
    }
    state.catalog = mergeCatalog(state.customSongs);
    updateSongCount();
    closeModal();
    renderTracks();
    showToast("“" + title + "”已加入本地曲库");
  }

  function closeModal() {
    if (typeof els.songModal.close === "function") {
      els.songModal.close();
    } else {
      els.songModal.removeAttribute("open");
    }
  }

  function getSong(id) {
    return state.catalog.find(function (song) { return song.id === id; });
  }

  function setupAudio() {
    els.audio.volume = Number(els.volumeInput.value);
    els.audio.addEventListener("loadedmetadata", updateTimeDisplay);
    els.audio.addEventListener("timeupdate", function () {
      updateTimeDisplay();
      updateLyricPosition();
    });
    els.audio.addEventListener("play", function () {
      els.playButton.classList.add("is-playing");
      els.playButton.setAttribute("aria-label", "暂停");
      updateMediaSession();
    });
    els.audio.addEventListener("pause", function () {
      els.playButton.classList.remove("is-playing");
      els.playButton.setAttribute("aria-label", "播放");
    });
    els.audio.addEventListener("ended", function () {
      if (state.repeat) {
        els.audio.currentTime = 0;
        els.audio.play().catch(handlePlayError);
      } else {
        playAdjacent(1);
      }
    });
    els.audio.addEventListener("error", function () {
      if (els.audio.src) showToast("这个音频格式暂时无法播放，请尝试 MP3、M4A 或 WAV");
    });
  }

  async function playSong(id) {
    const song = getSong(id);
    if (!song) return;
    state.currentSong = song;
    state.activeLyricIndex = -1;
    els.playerDock.classList.add("visible");
    updateNowPlaying();
    markCurrentRow();
    updateFavoriteButton();
    updateLyricPosition(true);

    try {
      const blob = await getStoredAudio(id);
      if (!blob) {
        revokeCurrentAudio();
        els.audio.removeAttribute("src");
        els.audio.load();
        updateTimeDisplay();
        showToast("“" + song.title + "”还没有本地音频，可在右侧曲目操作中绑定");
        return;
      }
      attachBlobToPlayer(blob, id);
      await els.audio.play();
    } catch (error) {
      handlePlayError(error);
    }
  }

  function attachBlobToPlayer(blob, id) {
    revokeCurrentAudio();
    state.currentObjectUrl = URL.createObjectURL(blob);
    els.audio.src = state.currentObjectUrl;
    els.audio.dataset.songId = id;
    els.audio.load();
  }

  function revokeCurrentAudio() {
    if (state.currentObjectUrl) {
      URL.revokeObjectURL(state.currentObjectUrl);
      state.currentObjectUrl = null;
    }
  }

  async function handlePlayError(error) {
    if (error && error.name === "NotAllowedError") {
      showToast("浏览器阻止了自动播放，请再按一次播放键");
      return;
    }
    if (error && error.name === "NotSupportedError") {
      showToast("当前浏览器不支持这个音频编码");
      return;
    }
    console.warn("Audio playback failed:", error);
  }

  function updateNowPlaying() {
    if (!state.currentSong) return;
    const song = state.currentSong;
    els.nowTitle.textContent = song.title;
    els.nowAlbum.textContent = song.year + " · " + song.album;
    els.nowArt.style.setProperty(
      "--now-art",
      "linear-gradient(145deg, " + song.art[0] + ", " + song.art[1] + " 55%, " + song.art[2] + ")"
    );
    document.title = song.title + " · G.E.M. 声音宇宙";
    updateMediaSession();
  }

  function markCurrentRow() {
    $$(".track-row", els.trackList).forEach(function (row) {
      const isCurrent = state.currentSong && row.dataset.songId === state.currentSong.id;
      row.classList.toggle("is-current", Boolean(isCurrent));
    });
  }

  function playAdjacent(direction) {
    const pool = state.visibleSongs.length ? state.visibleSongs : state.catalog;
    if (!pool.length) return;
    if (state.shuffle) {
      playRandom();
      return;
    }
    if (!state.currentSong) {
      playSong(pool[0].id);
      return;
    }
    const index = pool.findIndex(function (song) { return song.id === state.currentSong.id; });
    let nextIndex;
    if (index === -1) {
      nextIndex = direction > 0 ? 0 : pool.length - 1;
    } else {
      nextIndex = (index + direction + pool.length) % pool.length;
    }
    playSong(pool[nextIndex].id);
  }

  function playRandom() {
    const pool = state.visibleSongs.length ? state.visibleSongs : state.catalog;
    if (!pool.length) return;
    const alternatives = pool.filter(function (song) {
      return !state.currentSong || song.id !== state.currentSong.id;
    });
    const candidates = alternatives.length ? alternatives : pool;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    playSong(next.id);
  }

  function updateShuffleButton() {
    els.shuffleButton.classList.toggle("active", state.shuffle);
    els.shuffleButton.setAttribute("aria-label", state.shuffle ? "关闭随机播放" : "开启随机播放");
  }

  function updateTimeDisplay() {
    const current = Number.isFinite(els.audio.currentTime) ? els.audio.currentTime : 0;
    const duration = Number.isFinite(els.audio.duration) ? els.audio.duration : 0;
    els.currentTime.textContent = formatTime(current);
    els.durationTime.textContent = formatTime(duration);
    const percent = duration > 0 ? Math.min(100, current / duration * 100) : 0;
    els.playerProgressFill.style.width = percent + "%";
    els.playerProgress.setAttribute("aria-valuenow", String(Math.round(percent)));

    if (state.currentSong && duration > 0) {
      const label = $('[data-duration-id="' + cssEscape(state.currentSong.id) + '"]', els.trackList);
      if (label) label.textContent = formatTime(duration);
    }
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const whole = Math.floor(seconds);
    const minutes = Math.floor(whole / 60);
    const remaining = String(whole % 60).padStart(2, "0");
    return minutes + ":" + remaining;
  }

  function seekFromPointer(event) {
    if (!Number.isFinite(els.audio.duration) || els.audio.duration <= 0) return;
    const rect = els.playerProgress.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    els.audio.currentTime = ratio * els.audio.duration;
    updateTimeDisplay();
  }

  function updateMuteIcon() {
    els.muteButton.textContent = els.audio.muted || els.audio.volume === 0 ? "◌" : "◖";
    els.muteButton.setAttribute("aria-label", els.audio.muted ? "取消静音" : "静音");
  }

  function chooseAudioFor(songId) {
    state.audioTargetId = songId || null;
    els.audioInput.click();
  }

  async function importAudioFiles(files, explicitTargetId) {
    if (!files.length) return;
    let imported = 0;
    let skipped = 0;
    let lastSongId = null;

    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      if (file.size > 180 * 1024 * 1024) {
        skipped++;
        continue;
      }
      let targetId = explicitTargetId;
      if (files.length > 1 && targetId) targetId = null;
      if (!targetId) targetId = findSongForFile(file);
      if (!targetId) {
        skipped++;
        continue;
      }
      try {
        await putStoredAudio(targetId, file);
        state.audioIds.add(targetId);
        imported++;
        lastSongId = targetId;
      } catch (error) {
        console.warn("Failed to store audio:", error);
        skipped++;
      }
    }

    if (imported) {
      renderTracks();
      showToast(imported === 1 ? "音频已保存到当前浏览器" : "已导入 " + imported + " 个音频");
      if (lastSongId && (!state.currentSong || state.currentSong.id === lastSongId)) {
        playSong(lastSongId);
      }
    }
    if (skipped) {
      showToast(imported ? "部分文件未导入，请检查文件名是否匹配歌曲" : "未找到对应歌曲，请从曲目的“绑定音频”按钮导入");
    }
  }

  function findSongForFile(file) {
    const baseName = normalizeFileName(file.name.replace(/\.[^.]+$/, ""));
    const sorted = state.catalog.slice().sort(function (a, b) {
      return b.title.length - a.title.length;
    });
    const exact = sorted.find(function (song) {
      return normalizeFileName(song.title) === baseName;
    });
    if (exact) return exact.id;
    const partial = sorted.find(function (song) {
      const title = normalizeFileName(song.title);
      return title.length > 1 && (baseName.includes(title) || title.includes(baseName));
    });
    return partial ? partial.id : null;
  }

  function normalizeFileName(value) {
    return String(value || "")
      .toLocaleLowerCase("zh-CN")
      .replace(/\(.*?\)|\[.*?\]|【.*?】/g, "")
      .replace(/g\.?e\.?m\.?|邓紫棋/g, "")
      .replace(/[\s_\-.·・]/g, "");
  }

  function openLyrics(songId) {
    const song = getSong(songId);
    if (!song) return;
    state.lyricTargetId = songId;
    state.activeLyricIndex = -1;
    if (!state.currentSong || state.currentSong.id !== songId) {
      state.currentSong = song;
      updateNowPlaying();
      markCurrentRow();
    }
    els.lyricTitle.textContent = song.title;
    els.lyricSubtitle.textContent = song.year + " · " + song.album;
    exitLyricEdit();
    renderLyrics();
    els.lyricDrawer.classList.add("open");
    els.lyricDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    window.setTimeout(function () {
      $("#lyrics-stage").scrollTop = 0;
    }, 100);
  }

  function closeLyrics() {
    els.lyricDrawer.classList.remove("open");
    els.lyricDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
  }

  function renderLyrics() {
    const raw = (state.lyrics[state.lyricTargetId] || "").trim();
    els.lyricsLines.innerHTML = "";
    els.lyricsLines.classList.toggle("has-lines", Boolean(raw));
    els.lyricsEmpty.hidden = Boolean(raw);
    if (!raw) {
      els.lyricEditor.hidden = true;
      els.lyricStage.hidden = false;
      return;
    }
    const parsed = parseLyrics(raw);
    const meta = parsed.timed
      ? '<div class="lyric-meta">LRC · 点击歌词可跳转播放位置</div>'
      : '<div class="lyric-meta">TEXT · 未检测到时间标签</div>';
    els.lyricsLines.innerHTML = meta + parsed.lines.map(function (line) {
      const attributes = line.time != null
        ? ' class="lyric-line timed" data-time="' + line.time + '"'
        : ' class="lyric-line"';
      return "<p" + attributes + ">" + (escapeHTML(line.text) || "&nbsp;") + "</p>";
    }).join("");
    updateLyricPosition(true);
  }

  function parseLyrics(raw) {
    const lines = String(raw || "").replace(/\r/g, "").split("\n");
    const timed = [];
    let hasTime = false;
    const timePattern = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

    lines.forEach(function (rawLine) {
      const matches = Array.from(rawLine.matchAll(timePattern));
      const text = rawLine.replace(timePattern, "").trim();
      if (matches.length) {
        hasTime = true;
        matches.forEach(function (match) {
          const minutes = Number(match[1]);
          const seconds = Number(match[2]);
          const fractionText = match[3] || "0";
          const fraction = Number(fractionText) / Math.pow(10, fractionText.length);
          timed.push({ time: minutes * 60 + seconds + fraction, text: text });
        });
      } else {
        timed.push({ time: null, text: rawLine.trim() });
      }
    });

    if (hasTime) {
      timed.sort(function (a, b) {
        if (a.time == null && b.time == null) return 0;
        if (a.time == null) return 1;
        if (b.time == null) return -1;
        return a.time - b.time;
      });
    }

    return {
      timed: hasTime,
      lines: timed.filter(function (line, index, all) {
        return line.text || (index > 0 && all[index - 1].text);
      })
    };
  }

  function updateLyricPosition(force) {
    if (!state.lyricTargetId || !els.lyricDrawer.classList.contains("open")) return;
    const timedLines = $$(".lyric-line[data-time]", els.lyricsLines);
    if (!timedLines.length) return;

    let nextIndex = -1;
    timedLines.forEach(function (line, index) {
      if (Number(line.dataset.time) <= els.audio.currentTime + 0.08) nextIndex = index;
    });
    if (nextIndex === state.activeLyricIndex && !force) return;

    state.activeLyricIndex = nextIndex;
    timedLines.forEach(function (line, index) {
      line.classList.toggle("active", index === nextIndex);
    });
    if (nextIndex >= 0) {
      timedLines[nextIndex].scrollIntoView({
        behavior: force ? "auto" : "smooth",
        block: "center"
      });
    }
  }

  function enterLyricEdit() {
    if (!state.lyricTargetId) return;
    els.lyricTextarea.value = state.lyrics[state.lyricTargetId] || "";
    els.lyricStage.hidden = true;
    els.lyricEditor.hidden = false;
    window.setTimeout(function () { els.lyricTextarea.focus(); }, 50);
  }

  function exitLyricEdit() {
    els.lyricEditor.hidden = true;
    els.lyricStage.hidden = false;
  }

  function saveCurrentLyrics() {
    if (!state.lyricTargetId) return;
    const value = els.lyricTextarea.value.trim();
    if (value) {
      state.lyrics[state.lyricTargetId] = value;
    } else {
      delete state.lyrics[state.lyricTargetId];
    }
    if (!saveJSON(STORAGE_KEYS.lyrics, state.lyrics)) return;
    exitLyricEdit();
    renderLyrics();
    renderTracks();
    showToast(value ? "歌词已保存到本地" : "歌词已移除");
  }

  function importLyricFile(file) {
    if (!state.lyricTargetId) return;
    const isTooLarge = file.size > 1024 * 1024;
    if (isTooLarge) {
      showToast("歌词文件过大，请选择 1 MB 以内的文件");
      return;
    }
    if (!/\.(lrc|txt)$/i.test(file.name) && !file.type.startsWith("text/")) {
      showToast("请选择 LRC 或 TXT 歌词文件");
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      state.lyrics[state.lyricTargetId] = String(reader.result || "").trim();
      if (saveJSON(STORAGE_KEYS.lyrics, state.lyrics)) {
        renderLyrics();
        renderTracks();
        showToast("歌词已导入并保存在本地");
      }
    };
    reader.onerror = function () {
      showToast("无法读取这个歌词文件");
    };
    reader.readAsText(file, "UTF-8");
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast("已取消收藏");
    } else {
      state.favorites.add(id);
      showToast("已收藏到本地");
    }
    saveJSON(STORAGE_KEYS.favorites, Array.from(state.favorites));
    updateFavoriteButton();
  }

  function updateFavoriteButton() {
    const liked = state.currentSong && state.favorites.has(state.currentSong.id);
    els.favoriteCurrent.classList.toggle("liked", Boolean(liked));
    els.favoriteCurrent.textContent = liked ? "♥" : "♡";
  }

  function updateMediaSession() {
    if (!("mediaSession" in navigator) || !state.currentSong) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: state.currentSong.title,
      artist: "G.E.M. 邓紫棋",
      album: state.currentSong.album
    });
    navigator.mediaSession.setActionHandler("play", function () {
      els.audio.play().catch(handlePlayError);
    });
    navigator.mediaSession.setActionHandler("pause", function () {
      els.audio.pause();
    });
    navigator.mediaSession.setActionHandler("previoustrack", function () {
      playAdjacent(-1);
    });
    navigator.mediaSession.setActionHandler("nexttrack", function () {
      playAdjacent(1);
    });
  }

  function showToast(message) {
    window.clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("show");
    state.toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 3200);
  }

  function exportLocalLibrary() {
    const payload = {
      exportedAt: new Date().toISOString(),
      customSongs: state.customSongs,
      lyrics: state.lyrics,
      favorites: Array.from(state.favorites)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gem-local-library-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    showToast("本地歌词、收藏与自定义曲目已导出");
  }

  async function clearLocalData() {
    const confirmed = window.confirm("确定清除本地添加的曲目、歌词、收藏和已绑定音频吗？默认曲库不会受到影响。");
    if (!confirmed) return;
    localStorage.removeItem(STORAGE_KEYS.customSongs);
    localStorage.removeItem(STORAGE_KEYS.lyrics);
    localStorage.removeItem(STORAGE_KEYS.favorites);
    state.customSongs = [];
    state.lyrics = {};
    state.favorites.clear();
    state.catalog = mergeCatalog([]);
    state.currentSong = null;
    state.audioIds.clear();
    try {
      await clearStoredAudio();
    } catch (error) {
      console.warn(error);
    }
    els.audio.pause();
    revokeCurrentAudio();
    els.audio.removeAttribute("src");
    els.playerDock.classList.remove("visible");
    els.nowTitle.textContent = "选择一首歌";
    els.nowAlbum.textContent = "本地音乐播放器";
    updateSongCount();
    renderTracks();
    closeLyrics();
    showToast("本地数据已清除");
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(String(value));
    }
    return String(value).replace(/["\\]/g, "\\$&");
  }

  let audioDatabasePromise = null;

  function openAudioDatabase() {
    if (audioDatabasePromise) return audioDatabasePromise;
    audioDatabasePromise = new Promise(function (resolve, reject) {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const request = indexedDB.open("gem-universe-audio", 1);
      request.onupgradeneeded = function () {
        const db = request.result;
        if (!db.objectStoreNames.contains("audio")) {
          db.createObjectStore("audio");
        }
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
    return audioDatabasePromise;
  }

  async function getStoredAudio(id) {
    try {
      const db = await openAudioDatabase();
      return await new Promise(function (resolve, reject) {
        const transaction = db.transaction("audio", "readonly");
        const request = transaction.objectStore("audio").get(id);
        request.onsuccess = function () { resolve(request.result || null); };
        request.onerror = function () { reject(request.error); };
      });
    } catch (error) {
      console.warn("IndexedDB read failed:", error);
      return null;
    }
  }

  async function putStoredAudio(id, blob) {
    const db = await openAudioDatabase();
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction("audio", "readwrite");
      transaction.objectStore("audio").put(blob, id);
      transaction.oncomplete = resolve;
      transaction.onerror = function () { reject(transaction.error); };
    });
  }

  async function clearStoredAudio() {
    const db = await openAudioDatabase();
    return new Promise(function (resolve, reject) {
      const transaction = db.transaction("audio", "readwrite");
      transaction.objectStore("audio").clear();
      transaction.oncomplete = resolve;
      transaction.onerror = function () { reject(transaction.error); };
    });
  }

  async function refreshAudioAvailability() {
    try {
      const db = await openAudioDatabase();
      const keys = await new Promise(function (resolve, reject) {
        const transaction = db.transaction("audio", "readonly");
        const request = transaction.objectStore("audio").getAllKeys();
        request.onsuccess = function () { resolve(request.result || []); };
        request.onerror = function () { reject(request.error); };
      });
      state.audioIds = new Set(keys);
      renderTracks();
    } catch (error) {
      console.warn("Could not inspect local audio library:", error);
    }
  }
})();
