const fs = require("node:fs");

const port = Number(process.argv[2] || 9223);
const origin = `http://127.0.0.1:${port}`;

async function waitForTarget() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`${origin}/json`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === "page");
      if (page) return page;
    } catch {
      // Edge may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Could not connect to the Edge DevTools endpoint.");
}

async function run() {
  const target = await waitForTarget();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  const exceptions = [];
  let callId = 0;

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === "Runtime.exceptionThrown") {
      exceptions.push(message.params.exceptionDetails.text || "Runtime exception");
    }
  });

  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  function send(method, params = {}) {
    const id = ++callId;
    socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    }
    return result.result.value;
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  await send("Runtime.enable");
  await send("Page.enable");
  await new Promise((resolve) => setTimeout(resolve, 600));

  const initial = await evaluate(`({
    title: document.title,
    songTotal: document.querySelector("#song-total")?.textContent,
    rows: document.querySelectorAll(".track-row").length,
    albums: document.querySelectorAll(".album-card").length,
    overflow: document.documentElement.scrollWidth - window.innerWidth
  })`);
  assert(initial.songTotal === "90", `Expected 90 songs, received ${initial.songTotal}`);
  assert(initial.rows === 90, `Expected 90 rendered rows, received ${initial.rows}`);
  assert(initial.albums === 6, `Expected 6 album cards, received ${initial.albums}`);
  assert(initial.overflow <= 1, `Desktop layout has ${initial.overflow}px horizontal overflow`);

  await evaluate(`(() => {
    const input = document.querySelector("#search-input");
    input.value = "泡沫";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  const searchState = await evaluate(`({
    rows: document.querySelectorAll(".track-row").length,
    title: document.querySelector(".track-title")?.textContent
  })`);
  assert(searchState.rows === 1 && searchState.title === "泡沫", "Search did not isolate the expected song");

  await evaluate(`(() => {
    const input = document.querySelector("#search-input");
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('[data-filter-type="单曲"]').click();
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  const singles = await evaluate(`document.querySelectorAll(".track-row").length`);
  assert(singles > 0 && singles < 90, "Type filter did not update the result set");

  await evaluate(`document.querySelector('[data-filter-type="全部"]').click()`);
  await evaluate(`document.querySelector('[data-lyrics-id="bubble"]').click()`);
  await new Promise((resolve) => setTimeout(resolve, 150));
  const drawerOpen = await evaluate(`({
    open: document.querySelector("#lyric-drawer").classList.contains("open"),
    title: document.querySelector("#lyric-title").textContent,
    emptyShown: !document.querySelector("#lyrics-empty").hidden
  })`);
  assert(drawerOpen.open && drawerOpen.title === "泡沫" && drawerOpen.emptyShown, "Lyrics drawer did not open correctly");

  await evaluate(`(() => {
    document.querySelector("#edit-lyrics").click();
    const textarea = document.querySelector("#lyric-textarea");
    textarea.value = "[00:01.00]测试第一行\\n[00:03.00]测试第二行\\n[00:05.00]测试第三行";
    document.querySelector("#save-lyrics").click();
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  const lyricsState = await evaluate(`({
    lines: document.querySelectorAll(".lyric-line").length,
    timed: document.querySelectorAll(".lyric-line.timed").length,
    saved: Boolean(JSON.parse(localStorage.getItem("gem-universe.lyrics.v1") || "{}").bubble)
  })`);
  assert(lyricsState.lines === 3 && lyricsState.timed === 3 && lyricsState.saved, "LRC lyrics were not rendered and saved");

  await evaluate(`document.querySelector("[data-close-lyrics]").click()`);
  await evaluate(`(() => {
    const sampleRate = 8000;
    const sampleCount = sampleRate;
    const buffer = new ArrayBuffer(44 + sampleCount * 2);
    const view = new DataView(buffer);
    const write = (offset, text) => [...text].forEach((character, index) => view.setUint8(offset + index, character.charCodeAt(0)));
    write(0, "RIFF");
    view.setUint32(4, 36 + sampleCount * 2, true);
    write(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, sampleCount * 2, true);
    const file = new File([buffer], "泡沫.wav", { type: "audio/wav" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.querySelector("#audio-input");
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 800));
  const audioState = await evaluate(`({
    bound: Array.from(document.querySelectorAll('[data-audio-id="bubble"]'))[0]?.textContent,
    source: document.querySelector("#audio-element").src.startsWith("blob:")
  })`);
  assert(audioState.bound === "已绑定" && audioState.source, "Imported audio was not stored and attached to the player");

  await evaluate(`document.querySelector('[data-play-id="bubble"]').click()`);
  await new Promise((resolve) => setTimeout(resolve, 350));
  const playerState = await evaluate(`({
    visible: document.querySelector("#player-dock").classList.contains("visible"),
    title: document.querySelector("#now-title").textContent
  })`);
  assert(playerState.visible && playerState.title === "泡沫", "Player dock did not switch to the selected song");

  await evaluate(`document.querySelector('[data-view="grid"]').click()`);
  const gridState = await evaluate(`document.querySelector("#track-list").classList.contains("grid-view")`);
  assert(gridState, "Grid view did not activate");

  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await new Promise((resolve) => setTimeout(resolve, 250));
  const mobile = await evaluate(`({
    width: window.innerWidth,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    menuVisible: getComputedStyle(document.querySelector("#mobile-menu")).display !== "none",
    playerBottom: getComputedStyle(document.querySelector("#player-dock")).bottom
  })`);
  assert(mobile.width === 390, "Mobile viewport was not applied");
  assert(mobile.overflow <= 1, `Mobile layout has ${mobile.overflow}px horizontal overflow`);
  assert(mobile.menuVisible, "Mobile menu button is hidden");

  await evaluate(`document.querySelector("#mobile-menu").click()`);
  const menuOpen = await evaluate(`document.querySelector(".main-nav").classList.contains("open")`);
  assert(menuOpen, "Mobile navigation did not open");

  const screenshot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync("preview-mobile.png", Buffer.from(screenshot.data, "base64"));

  assert(exceptions.length === 0, `Browser runtime exceptions: ${exceptions.join("; ")}`);
  console.log(JSON.stringify({
    status: "passed",
    initial,
    searchRows: searchState.rows,
    singleRows: singles,
    lyricLines: lyricsState.lines,
    audioBound: audioState.bound,
    player: playerState.title,
    mobile
  }, null, 2));

  socket.close();
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
