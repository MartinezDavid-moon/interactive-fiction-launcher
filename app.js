/* ================================================================
   分支剧情游戏启动器 — 核心游戏引擎
   ================================================================ */
"use strict";

/* ==================================================================
   Part 0 — 内置示例剧本
   ================================================================== */
const SAMPLE_STORY = {
  schemaVersion: 2,
  meta: {
    title: "雨夜来信",
    author: "示例剧本",
    version: "1.0.0",
    ambient: "rain",
    description: "一封没有署名的信，一场从门缝里涨起的雨。",
    cover: {
      label: "RAIN TAPE / 01",
      tagline: "请在午夜前抵达天台，别让雨替你做决定。"
    },
    variableName: "确信",
    initialVariable: 35
  },
  startNodeId: "start",
  variables: { letterOpened: false },
  achievements: {
    first_choice: { title: "雨夜的第一个决定", description: "在门缝里的信前做出选择。" },
    true_tide: { title: "潮声归来", description: "抵达真正的潮声。" }
  },
  nodes: {
    start: {
      chapterTitle: "雨夜",
      scene: { id: "old_apartment", name: "旧公寓门前", description: "雨水沿着楼道边缘往下淌，门缝里压着一封没有署名的信。", arrival: "你在这里停下脚步。" },
      progress: 4,
      ambient: "rain",
      segments: [
        { speaker: "系统", text: "雨从傍晚开始下。", effect: "breath" },
        { text: "你在旧公寓的门缝里，发现了一封没有署名的信。信封被雨水洇湿，边缘像一片正在沉入水底的纸。" }
      ],
      choices: [
        { text: "拆开信封", next: "open_letter", effects: ["noise"], changes: { val: 12, set: { letterOpened: true }, unlockAchievement: "first_choice" } },
        { text: "把信放回原处", next: "leave_letter", changes: { val: -8, unlockAchievement: "first_choice" } }
      ]
    },
    open_letter: {
      scene: "旧公寓门前",
      progress: 36,
      ambient: "static",
      segments: [
        { speaker: "信", text: "如果你还记得海，请在午夜前到天台来。", effect: "glitch" },
        { speaker: "系统", text: "这行字像从纸背渗出来。你的指尖变冷，但你忽然确信它不是恶作剧。" }
      ],
      choices: [
        { text: "立刻去天台", next: "roof", changes: { val: 18 } },
        { text: "先检查信封背面", next: "backside", changes: { val: 6, importantFlag: { id: "checked_envelope", label: "检查信封背面" } } }
      ]
    },
    backside: {
      scene: "旧公寓门前",
      progress: 48,
      segments: [
        { text: "信封背面有一行极小的字，像是用指甲刻上去的。" },
        { speaker: "系统", text: "\"别告诉任何人你来过。\"" }
      ],
      choices: [
        { text: "去天台", next: "roof", changes: { val: 22 } },
        { text: "回房间锁上门", next: "ending_lock", changes: { val: -15 } }
      ]
    },
    roof: {
      scene: { id: "rooftop", name: "天台", type: "major", description: "雨停了，城市在脚下沉默。", arrival: "你推开铁门，冷风灌进来。" },
      progress: 68,
      ambient: "wind",
      segments: [
        { speaker: "系统", text: "天台上空无一人。" },
        { text: "但栏杆上挂着一件旧雨衣，口袋里塞着一张纸条。" },
        { speaker: "纸条", text: "\"你来了。我就知道你会来。\"" }
      ],
      choices: [
        { text: "拿起雨衣", next: "ending_true", changes: { val: 30, unlockAchievement: "true_tide" } },
        { text: "转身离开", next: "ending_quiet", changes: { val: -20 } }
      ]
    },
    leave_letter: {
      scene: "旧公寓门前",
      progress: 12,
      segments: [
        { text: "你把信塞回门缝底下。雨声忽然变大了。" },
        { speaker: "系统", text: "但你站在原地，没有走开。" }
      ],
      choices: [
        { text: "还是拆开看看", next: "open_letter", changes: { val: 10, set: { letterOpened: true } } },
        { text: "回房间", next: "ending_rash", changes: { val: -10 } }
      ]
    },
    ending_rash: {
      isEnding: true,
      title: "结局：无人回信",
      type: "RASH ENDING",
      progress: 100,
      description: "第二天早晨，门缝里什么也没有。",
      closing: "你再也没有收到回信。可偶尔你会想，也许沉默本身，就是那个人最后留下的答案。"
    },
    ending_lock: {
      isEnding: true,
      title: "结局：锁上的门",
      type: "BRANCH ENDING",
      progress: 100,
      description: "你锁上门，拉上窗帘，假装什么都没有发生。",
      closing: "许多年后你仍会想起那个雨夜。门外的世界可能什么都有，也可能什么都没有——你已经选择不去知道了。"
    },
    ending_quiet: {
      isEnding: true,
      title: "结局：安静的离去",
      type: "NORMAL ENDING",
      progress: 100,
      description: "你转身离开天台，没有回头。",
      closing: "有些信本来就不该拆开，有些天台本来就不该去。你保住了平静，失去了一场可能的风暴。"
    },
    ending_true: {
      isEnding: true,
      title: "结局：潮声归来",
      type: "TRUE ENDING",
      progress: 100,
      ambient: "tide",
      achievement: "true_tide",
      description: "你喊出了那个早已不该被记得的名字。雨停了。",
      closing: "后来你仍会在每个雨夜醒来，但这一次，你知道潮声不是为了带走你，而是为了把你送回岸上。"
    }
  }
};

/* ==================================================================
   Part 1 — 全局状态
   ================================================================== */
const state = {
  story: null,
  storageKey: "",
  currentNodeId: "",
  segmentIndex: 0,
  val: 0,
  vars: {},
  flags: [],
  flagLabels: {},
  keyDecisions: [],
  history: [],
  pageHistory: [],
  choiceHistory: [],
  currentSceneKey: "",
  endings: [],
  achievements: [],
  validation: null,
  checkpoints: [],
  settings: { colorMode: "light", fontSize: "md", motion: "full", autoSpeed: 0 },
  playStartTime: 0,
  totalPlayTime: 0,
  autoTimer: null,
  fxTimer: null
};

/* ==================================================================
   Part 2 — DOM 引用
   ================================================================== */
const el = {};

function cacheElements() {
  el.body = document.body;
  el.appShell = document.getElementById("appShell");
  el.ambientLayer = document.getElementById("ambientLayer");

  // 书架
  el.bookshelfView = document.getElementById("bookshelfView");
  el.importBtn = document.getElementById("importBtn");
  el.libraryBtn = document.getElementById("libraryBtn");
  el.sampleBtn = document.getElementById("sampleBtn");
  el.bookshelfDevBtn = document.getElementById("bookshelfDevBtn");
  el.bookshelfDevPanel = document.getElementById("bookshelfDevPanel");
  el.devProfile = document.getElementById("devProfile");
  el.fileInput = document.getElementById("fileInput");
  el.cachePanel = document.getElementById("cachePanel");
  el.cacheList = document.getElementById("cacheList");
  el.clearCacheBtn = document.getElementById("clearCacheBtn");
  el.colorSwitchBtns = [...document.querySelectorAll("[data-color]")];

  // 封面/主页
  el.coverContent = document.getElementById("coverContent");
  el.coverLabel = document.getElementById("coverLabel");
  el.coverTitle = document.getElementById("coverTitle");
  el.coverTagline = document.getElementById("coverTagline");
  el.loadedInfo = document.getElementById("loadedInfo");
  el.loadedTitle = document.getElementById("loadedTitle");
  el.loadedMeta = document.getElementById("loadedMeta");
  el.storyHome = document.getElementById("storyHome");
  el.homeActions = document.getElementById("homeActions");
  el.continueBtn = document.getElementById("continueBtn");
  el.startBtn = document.getElementById("startBtn");
  el.homeEndingsBtn = document.getElementById("homeEndingsBtn");
  el.homeAchievementsBtn = document.getElementById("homeAchievementsBtn");
  el.homeChaptersBtn = document.getElementById("homeChaptersBtn");
  el.homeSavesBtn = document.getElementById("homeSavesBtn");
  el.homeStatsBtn = document.getElementById("homeStatsBtn");
  el.homeDevBtn = document.getElementById("homeDevBtn");
  el.homeSettingsBtn = document.getElementById("homeSettingsBtn");
  el.ejectBtn = document.getElementById("ejectBtn");
  el.clearHomeBtn = document.getElementById("clearHomeBtn");
  el.recordPanel = document.getElementById("recordPanel");
  el.recordTitle = document.getElementById("recordTitle");
  el.recordList = document.getElementById("recordList");
  el.recordBackBtn = document.getElementById("recordBackBtn");

  // 游戏画面
  el.gameView = document.getElementById("gameView");
  el.chapterCurtain = document.getElementById("chapterCurtain");
  el.chapterCurtainText = document.getElementById("chapterCurtainText");
  el.progressFill = document.getElementById("progressFill");
  el.sceneLabel = document.getElementById("sceneLabel");
  el.storyContent = document.getElementById("storyContent");
  el.segmentsContainer = document.getElementById("segmentsContainer");
  el.choicesContainer = document.getElementById("choicesContainer");
  el.toolBack = document.getElementById("toolBack");
  el.toolMenu = document.getElementById("toolMenu");
  el.toolSkip = document.getElementById("toolSkip");
  el.toolSave = document.getElementById("toolSave");

  // 弹层
  el.overlayScreen = document.getElementById("overlayScreen");
  el.overlayTitle = document.getElementById("overlayTitle");
  el.overlaySubtitle = document.getElementById("overlaySubtitle");
  el.sceneCard = document.getElementById("sceneCard");
  el.sceneTitle = document.getElementById("sceneTitle");
  el.sceneDesc = document.getElementById("sceneDesc");
  el.menuPanel = document.getElementById("menuPanel");
  el.menuSummary = document.getElementById("menuSummary");
  el.menuChapterList = document.getElementById("menuChapterList");
  el.resumeBtn = document.getElementById("resumeBtn");
  el.menuHomeBtn = document.getElementById("menuHomeBtn");
  el.menuSkipBtn = document.getElementById("menuSkipBtn");
  el.menuChaptersBtn = document.getElementById("menuChaptersBtn");
  el.menuSavesBtn = document.getElementById("menuSavesBtn");
  el.menuSettingsBtn = document.getElementById("menuSettingsBtn");
  el.toast = document.getElementById("toast");
  el.toastTitle = document.getElementById("toastTitle");
  el.toastMsg = document.getElementById("toastMsg");
  el.decisionFloat = document.getElementById("decisionFloat");
  el.decisionText = document.getElementById("decisionText");

  // 开发者工具
  el.devToggle = document.getElementById("devToggle");
  el.devTools = document.getElementById("devTools");
  el.devCloseBtn = document.getElementById("devCloseBtn");
  el.devTabs = [...document.querySelectorAll("[data-dev-tab]")];
  el.devPanels = [...document.querySelectorAll("[data-dev-panel]")];
  el.devSummary = document.getElementById("devSummary");
  el.devNodeSelect = document.getElementById("devNodeSelect");
  el.devValInput = document.getElementById("devValInput");
  el.devFlagsInput = document.getElementById("devFlagsInput");
  el.devVarsInput = document.getElementById("devVarsInput");
  el.devApplyStateBtn = document.getElementById("devApplyStateBtn");
  el.devJumpNodeBtn = document.getElementById("devJumpNodeBtn");
  el.devRefreshBtn = document.getElementById("devRefreshBtn");
  el.devForwardBtn = document.getElementById("devForwardBtn");
  el.devBackBtn = document.getElementById("devBackBtn");
  el.devSkipChoiceBtn = document.getElementById("devSkipChoiceBtn");
  el.devEndingList = document.getElementById("devEndingList");
  el.devEndingEntryList = document.getElementById("devEndingEntryList");
  el.devRouteEndingList = document.getElementById("devRouteEndingList");
}

/* ==================================================================
   Part 3 — 工具函数
   ================================================================== */
function escapeHtml(str) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" };
  return String(str).replace(/[&<>"']/g, c => map[c]);
}

function slug(str) {
  return String(str).replace(/[^a-zA-Z0-9一-鿿]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "").slice(0, 60) || "story";
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, Number(n) || 0)); }

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function safeLocalGet(key) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch (_) { return null; }
}
function safeLocalSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (_) { /* quota exceeded, ignore */ }
}
function safeLocalRemove(key) {
  try { localStorage.removeItem(key); }
  catch (_) { /* ignore */ }
}

/* ==================================================================
   Part 4 — 剧本加载与校验
   ================================================================== */
function assertStory(json) {
  if (!json || typeof json !== "object") throw new Error("剧本必须是 JSON 对象。");
  if (!json.meta || typeof json.meta !== "object") throw new Error("缺少 meta。");
  if (!json.meta.title) throw new Error("缺少 meta.title。");
  if (!json.startNodeId) throw new Error("缺少 startNodeId。");
  if (!json.nodes || typeof json.nodes !== "object") throw new Error("缺少 nodes。");
  if (!json.nodes[json.startNodeId]) throw new Error("startNodeId 指向的节点不存在。");
  for (const [id, node] of Object.entries(json.nodes)) {
    if (!node || typeof node !== "object") throw new Error(`节点 ${id} 必须是对象。`);
    if (!node.isEnding && !node.segments && !node.choices && !node.next && !node.routes && !node.chapterTitle) {
      throw new Error(`节点 ${id} 没有可播放内容、选项、跳转或路由。`);
    }
  }
}

function loadStory(json, options = {}) {
  const settings = { animate: true, cache: true, ...options };
  assertStory(json);
  state.story = json;
  state.storageKey = `branch_story_${slug(json.meta.title)}`;
  state.currentNodeId = "";
  state.segmentIndex = 0;
  state.val = clamp(json.meta.initialVariable ?? 0, 0, 100);
  state.vars = deepClone(json.variables || {});
  state.flags = [];
  state.flagLabels = {};
  state.keyDecisions = [];
  state.history = [];
  state.pageHistory = [];
  state.choiceHistory = [];
  state.currentSceneKey = "";
  state.endings = readEndings();
  state.achievements = readAchievements();
  state.validation = validateStory(json);
  state.checkpoints = readCheckpoints();
  state.playStartTime = Date.now();
  state.totalPlayTime = readPlayTime();
  stopAutoPlay();

  // 缓存剧本
  if (settings.cache) cacheStory(json);

  // 更新书架
  renderCover(json.meta);
  updateLoadedInfo(json.meta);
  el.continueBtn.hidden = !hasValidSave();
  el.startBtn.hidden = false;
  showBookshelf();

  if (settings.animate) {
    el.loadedInfo.classList.remove("is-visible");
    void el.loadedInfo.offsetWidth;
    el.loadedInfo.classList.add("is-visible");
  }

  refreshDevPanels();
}

function cacheStory(json) {
  const caches = safeLocalGet("branch_story_caches") || [];
  const existing = caches.findIndex(c => c.title === json.meta.title);
  const entry = {
    title: json.meta.title,
    author: json.meta.author || "佚名",
    version: json.meta.version || "1",
    addedAt: Date.now()
  };
  if (existing >= 0) caches[existing] = entry;
  else caches.unshift(entry);
  safeLocalSet("branch_story_caches", caches.slice(0, 50));
  safeLocalSet(`branch_story_data_${slug(json.meta.title)}`, json);
  renderCachedStories();
}

function loadCachedStory(title) {
  const data = safeLocalGet(`branch_story_data_${slug(title)}`);
  if (!data) { showToast("加载失败", "缓存中找不到该剧本。"); return; }
  loadStory(data, { animate: true, cache: false });
}

function deleteCachedStory(title) {
  safeLocalRemove(`branch_story_data_${slug(title)}`);
  safeLocalRemove(`branch_story_${slug(title)}_save`);
  safeLocalRemove(`branch_story_${slug(title)}_endings`);
  safeLocalRemove(`branch_story_${slug(title)}_achievements`);
  safeLocalRemove(`branch_story_${slug(title)}_checkpoints`);
  for (let i = 1; i <= 3; i++) safeLocalRemove(`branch_story_${slug(title)}_slot_${i}`);
  const caches = safeLocalGet("branch_story_caches") || [];
  safeLocalSet("branch_story_caches", caches.filter(c => c.title !== title));
  renderCachedStories();
}

function renderCachedStories() {
  const caches = safeLocalGet("branch_story_caches") || [];
  el.cacheList.innerHTML = "";
  if (!caches.length) return;
  caches.forEach(c => {
    const div = document.createElement("div");
    div.className = "cache-item";
    div.innerHTML = `<div><strong>${escapeHtml(c.title)}</strong><span>${escapeHtml(c.author)} · v${escapeHtml(c.version)}</span></div><button class="btn btn-mini btn-danger" data-delete-cache="${escapeHtml(c.title)}">丢弃</button>`;
    div.querySelector("[data-delete-cache]").addEventListener("click", e => { e.stopPropagation(); deleteCachedStory(c.title); });
    div.addEventListener("click", () => loadCachedStory(c.title));
    el.cacheList.appendChild(div);
  });
}

/* ==================================================================
   Part 5 — 校验
   ================================================================== */
function validateStory(json) {
  const issues = [];
  for (const [id, node] of Object.entries(json.nodes)) {
    if (!node.isEnding && !node.segments && !node.choices && !node.next && !node.routes && !node.chapterTitle) {
      issues.push({ level: "error", title: `死路：${id}`, detail: "该节点不是结局，也没有后续跳转。" });
    }
    if (node.isEnding && !node.closing && !node.description) {
      issues.push({ level: "warn", title: `结局缺少内容：${id}`, detail: "建议给每个结局添加 description 和 closing。" });
    }
    if (node.routes && !node.routes.some(r => r.condition === "default" || (r.condition && r.condition.all === undefined && r.condition.any === undefined && r.condition.not === undefined && r.condition.var === undefined && r.condition.flag === undefined))) {
      // check if has default route
      const hasDefault = node.routes.some(r => r.condition === "default");
      if (!hasDefault) issues.push({ level: "warn", title: `路由缺默认：${id}`, detail: "routes 没有 default 兜底，可能无路可走。" });
    }
  }
  return issues;
}

/* ==================================================================
   Part 6 — 游戏核心
   ================================================================== */
function startStory(nodeId) {
  if (!state.story) return;
  const id = nodeId || state.story.startNodeId;
  state.playStartTime = Date.now();
  enterNode(id, { isNew: true });
  showGameView();
}

function continueStory() {
  const save = safeLocalGet(`${state.storageKey}_save`);
  if (!save) { startStory(); return; }
  state.val = save.val ?? state.val;
  state.vars = save.vars || state.vars;
  state.flags = save.flags || [];
  state.flagLabels = save.flagLabels || {};
  state.keyDecisions = save.keyDecisions || [];
  state.history = save.history || [];
  state.pageHistory = save.pageHistory || [];
  state.choiceHistory = save.choiceHistory || [];
  state.currentSceneKey = save.currentSceneKey || "";
  state.playStartTime = Date.now();
  enterNode(save.nodeId, { isNew: false });
  showGameView();
}

function enterNode(nodeId, options = {}) {
  if (!state.story) return;
  const node = state.story.nodes[nodeId];
  if (!node) { console.error(`节点不存在: ${nodeId}`); return; }

  state.currentNodeId = nodeId;
  state.segmentIndex = 0;

  // 处理场景
  processScene(node);

  // 处理章节
  if (node.chapterTitle) {
    const checkpoint = getSnapshot();
    if (options.isNew) saveCheckpoint(node.chapterTitle, checkpoint);
    showChapterCurtain(node.chapterTitle);
  }

  // 处理氛围
  applyAmbient(node.ambient);

  // 处理进度
  if (node.progress != null) {
    el.progressFill.style.width = `${clamp(node.progress, 0, 100)}%`;
  }

  // 处理节点内容
  if (node.isEnding) {
    showEnding(node);
    return;
  }

  // 记录历史
  if (options.isNew || state.history[state.history.length - 1] !== nodeId) {
    state.history.push(nodeId);
  }

  renderNode(node);

  // 自动路由
  if (node.routes && !node.choices && !node.segments) {
    processRoutes(node.routes);
    return;
  }

  // 无选项且有 next
  if (!node.choices && node.next) {
    state.segmentIndex = 0;
    if (node.segments && node.segments.length > 0) {
      renderSegments(node.segments, () => {
        setTimeout(() => enterNode(node.next), 600);
      });
    } else {
      enterNode(node.next);
    }
    return;
  }

  // 刷新调试面板
  refreshDevPanels();
}

function processScene(node) {
  if (!node.scene) return;
  const scene = typeof node.scene === "string"
    ? { id: node.scene, name: node.scene, type: "major" }
    : node.scene;

  const key = scene.id || scene.name;
  const isTransient = scene.type === "transient" || scene.kind === "transient" || scene.type === "passing" || scene.type === "brief" || scene.type === "minor";

  if (key !== state.currentSceneKey) {
    state.currentSceneKey = key;
    el.sceneLabel.textContent = scene.name || "";

    if (!isTransient && scene.type !== undefined ? scene.type !== "transient" : true) {
      showSceneCard(scene);
    }
  }
}

function renderNode(node) {
  el.segmentsContainer.innerHTML = "";
  el.choicesContainer.innerHTML = "";

  if (node.segments && node.segments.length > 0) {
    renderSegments(node.segments, () => {
      if (node.choices && node.choices.length > 0) {
        renderChoices(node.choices);
      } else if (node.next) {
        setTimeout(() => enterNode(node.next), 500);
      }
    });
  } else if (node.choices && node.choices.length > 0) {
    renderChoices(node.choices);
  }
}

function renderSegments(segments, onComplete) {
  el.segmentsContainer.innerHTML = "";
  el.choicesContainer.innerHTML = "";
  state.segmentIndex = 0;

  function showNext() {
    if (state.segmentIndex >= segments.length) {
      if (onComplete) onComplete();
      return;
    }
    const seg = segments[state.segmentIndex];
    const div = document.createElement("div");
    div.className = "segment";

    if (seg.speaker) {
      const isNarration = seg.speaker === "系统" || seg.speaker === "System" || seg.speaker === "旁白" || seg.speaker === "Narrator";
      const speakerSpan = document.createElement("span");
      speakerSpan.className = "speaker-name";
      speakerSpan.textContent = seg.speaker;
      div.appendChild(speakerSpan);
      if (isNarration) div.classList.add("is-narration");
    }

    const textSpan = document.createElement("span");
    textSpan.textContent = seg.text;
    div.appendChild(textSpan);

    el.segmentsContainer.appendChild(div);
    void div.offsetWidth;
    div.classList.add("visible");

    // 特效
    if (seg.effect) triggerEffect(seg.effect);
    if (seg.effects && Array.isArray(seg.effects)) seg.effects.forEach(e => triggerEffect(e));

    state.segmentIndex++;
    el.storyContent.scrollTop = el.storyContent.scrollHeight;

    if (state.settings.autoSpeed > 0) {
      state.autoTimer = setTimeout(showNext, state.settings.autoSpeed * 1000);
    }
  }

  showNext();
}

function renderChoices(choices) {
  el.choicesContainer.innerHTML = "";
  const visible = choices.filter(c => !c.condition || safeCheckCondition(c.condition, `选项@${state.currentNodeId}`));

  if (visible.length === 0) {
    // 所有选项都被条件隐藏，检查是否有 fallback
    handleDeadEnd(state.currentNodeId, "所有选项都被条件隐藏。");
    return;
  }

  visible.forEach((choice, i) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = choice.text;
    btn.style.animationDelay = `${i * 80}ms`;
    btn.addEventListener("click", () => executeChoice(choice));
    el.choicesContainer.appendChild(btn);
  });

  el.storyContent.scrollTop = el.storyContent.scrollHeight;
}

function executeChoice(choice) {
  if (!choice.next) return;
  stopAutoPlay();

  // 特效
  if (choice.effect) triggerEffect(choice.effect);
  if (choice.effects && Array.isArray(choice.effects)) choice.effects.forEach(e => triggerEffect(e));

  // 记录
  state.pageHistory.push(state.currentNodeId);
  state.choiceHistory.push({ nodeId: state.currentNodeId, choice: choice.text });

  // 应用变更
  if (choice.changes) applyChanges(choice.changes, { nodeId: state.currentNodeId, choiceText: choice.text });

  // 自动存档
  autoSave();

  // 跳转
  enterNode(choice.next, { isNew: true });
}

function processRoutes(routes) {
  for (const route of routes) {
    if (route.condition === "default") {
      enterNode(route.next, { isNew: true });
      return;
    }
    if (safeCheckCondition(route.condition, `路由@${state.currentNodeId}`)) {
      enterNode(route.next, { isNew: true });
      return;
    }
  }
  handleDeadEnd(state.currentNodeId, "所有路由条件都不满足且无 default。");
}

function handleDeadEnd(nodeId, reason) {
  console.warn(`死路: ${nodeId} — ${reason}`);
  showToast("剧情中断", "当前节点没有可用的后续路径。请回退或从菜单返回主页。");
}

/* ==================================================================
   Part 7 — 条件判断
   ================================================================== */
function safeCheckCondition(condition, context = "") {
  if (!condition || condition === "default") return true;

  // 字符串条件
  if (typeof condition === "string") {
    const s = condition.trim();
    if (s === "default") return true;

    // val >= 60
    let m = s.match(/^val\s*>=\s*(-?\d+)$/);
    if (m) return state.val >= Number(m[1]);
    m = s.match(/^val\s*<=\s*(-?\d+)$/);
    if (m) return state.val <= Number(m[1]);
    m = s.match(/^val\s*>\s*(-?\d+)$/);
    if (m) return state.val > Number(m[1]);
    m = s.match(/^val\s*<\s*(-?\d+)$/);
    if (m) return state.val < Number(m[1]);
    m = s.match(/^val\s*==\s*(-?\d+)$/);
    if (m) return state.val === Number(m[1]);
    m = s.match(/^val\s*!=\s*(-?\d+)$/);
    if (m) return state.val !== Number(m[1]);

    // variable >= N
    m = s.match(/^(\w+)\s*>=\s*(-?\d+)$/);
    if (m && m[1] !== "val") return (state.vars[m[1]] ?? 0) >= Number(m[2]);
    m = s.match(/^(\w+)\s*<=\s*(-?\d+)$/);
    if (m && m[1] !== "val") return (state.vars[m[1]] ?? 0) <= Number(m[2]);
    m = s.match(/^(\w+)\s*>\s*(-?\d+)$/);
    if (m && m[1] !== "val") return (state.vars[m[1]] ?? 0) > Number(m[2]);
    m = s.match(/^(\w+)\s*<\s*(-?\d+)$/);
    if (m && m[1] !== "val") return (state.vars[m[1]] ?? 0) < Number(m[2]);
    m = s.match(/^(\w+)\s*==\s*(.+)$/);
    if (m && m[1] !== "val") return String(state.vars[m[1]] ?? "") === m[2].replace(/^['"]|['"]$/g, "");

    // hasFlag
    m = s.match(/^hasFlag\s+'([^']+)'$/);
    if (m) return state.flags.includes(m[1]);
    m = s.match(/^!hasFlag\s+'([^']+)'$/);
    if (m) return !state.flags.includes(m[1]);

    console.warn(`无法解析条件: "${s}" (${context})`);
    return false;
  }

  // 对象条件
  if (typeof condition === "object") {
    if (condition.var && condition.op && condition.value !== undefined) {
      const v = condition.var === "val" ? state.val : (state.vars[condition.var] ?? 0);
      switch (condition.op) {
        case ">=": return v >= condition.value;
        case "<=": return v <= condition.value;
        case ">": return v > condition.value;
        case "<": return v < condition.value;
        case "==": return v === condition.value;
        case "!=": return v !== condition.value;
        default: return false;
      }
    }
    if (condition.flag) return state.flags.includes(condition.flag);
    if (condition.all && Array.isArray(condition.all)) return condition.all.every(c => safeCheckCondition(c, context));
    if (condition.any && Array.isArray(condition.any)) return condition.any.some(c => safeCheckCondition(c, context));
    if (condition.not) return !safeCheckCondition(condition.not, context);
  }

  return false;
}

/* ==================================================================
   Part 8 — 变更应用
   ================================================================== */
function applyChanges(changes, context = {}) {
  if (!changes) return;

  // val
  if (typeof changes.val === "number") {
    state.val = clamp(state.val + changes.val, 0, 100);
  }
  if (typeof changes.valSet === "number") {
    state.val = clamp(changes.valSet, 0, 100);
  }

  // set variables
  if (changes.set && typeof changes.set === "object") {
    Object.assign(state.vars, changes.set);
  }

  // flags
  if (changes.addFlag) addFlag(changes.addFlag, changes.important === true);
  if (Array.isArray(changes.addFlags)) changes.addFlags.forEach(f => addFlag(f, changes.important === true));
  if (changes.importantFlag && changes.importantFlag !== true) addFlag(changes.importantFlag, true);
  if (Array.isArray(changes.importantFlags)) changes.importantFlags.forEach(f => addFlag(f, true));
  if (changes.removeFlag) {
    state.flags = state.flags.filter(f => {
      const fid = typeof f === "string" ? f : f.id;
      return fid !== changes.removeFlag;
    });
  }

  // 成就
  if (changes.unlockAchievement) unlockAchievement(changes.unlockAchievement);
  if (Array.isArray(changes.unlockAchievements)) changes.unlockAchievements.forEach(a => unlockAchievement(a));
}

function addFlag(flag, important = false) {
  let id, label;
  if (typeof flag === "string") { id = flag; label = flag; }
  else { id = flag.id || flag; label = flag.label || id; }

  if (!state.flags.includes(id)) {
    state.flags.push(id);
  }
  state.flagLabels[id] = label;

  if (important && !state.keyDecisions.some(d => d.id === id)) {
    state.keyDecisions.push({ id, label, time: Date.now() });
    showImportantDecision(label);
  }
}

/* ==================================================================
   Part 9 — 结局与成就
   ================================================================== */
function showEnding(node) {
  stopAutoPlay();
  el.segmentsContainer.innerHTML = "";
  el.choicesContainer.innerHTML = "";

  applyAmbient(node.ambient);

  // 记录结局
  const endings = readEndings();
  const title = node.title || "未命名结局";
  if (!endings.some(e => e.title === title)) {
    endings.push({ title, type: node.type || "ENDING", reachedAt: Date.now() });
    safeLocalSet(`${state.storageKey}_endings`, endings);
  }
  state.endings = endings;

  // 解锁成就
  if (node.achievement) unlockAchievement(node.achievement, true);

  // 显示结局覆盖层
  el.overlayTitle.textContent = node.title || "结局";
  const full = [node.description, node.closing].filter(Boolean).join("\n\n");
  el.overlaySubtitle.textContent = full;
  showOverlay();

  // 特效
  if (node.effect) triggerEffect(node.effect);
  if (node.effects && Array.isArray(node.effects)) node.effects.forEach(e => triggerEffect(e));

  // 自动存档（记录结局）
  autoSave();

  setTimeout(() => {
    hideOverlay();
    showBookshelf();
    renderEndings();
  }, 5000);
}

function unlockAchievement(achId, silent = false) {
  if (!state.story) return;
  const achievement = (state.story.achievements || {})[achId];
  if (!achievement) return;

  const list = readAchievements();
  if (!list.some(a => a.id === achId)) {
    list.push({ id: achId, title: achievement.title || achId, description: achievement.description || "", unlockedAt: Date.now() });
    safeLocalSet(`${state.storageKey}_achievements`, list);
  }
  state.achievements = list;

  if (!silent) {
    showOverlayTitle("成就解锁", achievement.title);
    setTimeout(hideOverlay, 2400);
  }
}

function showImportantDecision(label) {
  el.decisionText.textContent = label || "重要决定已记录";
  el.decisionFloat.classList.remove("is-hidden");
  setTimeout(() => el.decisionFloat.classList.add("is-hidden"), 2200);
}

/* ==================================================================
   Part 10 — 回退
   ================================================================== */
function goBack() {
  if (state.pageHistory.length === 0) return;
  // 回退到上一个有选择的节点
  const prev = state.pageHistory.pop();
  state.history = state.history.filter(h => h !== state.currentNodeId);
  enterNode(prev, { isNew: false });
}

function skipToChoice() {
  const node = state.story?.nodes[state.currentNodeId];
  if (!node || !node.choices) return;
  stopAutoPlay();
  // 跳过当前剩余段落，直接显示选项
  state.segmentIndex = (node.segments || []).length;
  el.segmentsContainer.querySelectorAll(".segment").forEach(s => s.classList.add("visible"));
  renderChoices(node.choices);
}

/* ==================================================================
   Part 11 — 存档系统
   ================================================================== */
function getSnapshot() {
  return {
    nodeId: state.currentNodeId,
    val: state.val,
    vars: deepClone(state.vars),
    flags: [...state.flags],
    flagLabels: { ...state.flagLabels },
    keyDecisions: deepClone(state.keyDecisions),
    history: [...state.history],
    pageHistory: [...state.pageHistory],
    choiceHistory: deepClone(state.choiceHistory),
    currentSceneKey: state.currentSceneKey,
    timestamp: Date.now()
  };
}

function autoSave() {
  if (!state.story) return;
  const save = getSnapshot();
  safeLocalSet(`${state.storageKey}_save`, save);
}

function quickSave() {
  if (!state.story) { showToast("未载入剧本", "请先载入剧本。"); return; }
  autoSave();
  showToast("已保存", "当前进度已写入自动存档。");
}

function manualSave(slot) {
  if (!state.story) { showToast("未载入剧本", "请先载入剧本。"); return; }
  const save = getSnapshot();
  safeLocalSet(`${state.storageKey}_slot_${slot}`, save);
  showToast("已写入存档槽", `手动存档 ${slot}`);
}

function loadSlot(slot) {
  if (!state.story) return;
  const save = safeLocalGet(`${state.storageKey}_slot_${slot}`);
  if (!save) { showToast("空存档", `存档槽 ${slot} 为空。`); return; }
  restoreSnapshot(save);
  showGameView();
  showToast("读档成功", `已从存档槽 ${slot} 恢复。`);
}

function restoreSnapshot(save) {
  state.val = save.val ?? state.val;
  state.vars = save.vars || {};
  state.flags = save.flags || [];
  state.flagLabels = save.flagLabels || {};
  state.keyDecisions = save.keyDecisions || [];
  state.history = save.history || [];
  state.pageHistory = save.pageHistory || [];
  state.choiceHistory = save.choiceHistory || [];
  state.currentSceneKey = save.currentSceneKey || "";
  state.playStartTime = Date.now();
  enterNode(save.nodeId, { isNew: false });
}

function hasValidSave() {
  if (!state.story) return false;
  const save = safeLocalGet(`${state.storageKey}_save`);
  return save && save.nodeId && state.story.nodes[save.nodeId];
}

function deleteSave(slot) {
  safeLocalRemove(`${state.storageKey}_slot_${slot}`);
  showToast("已清除", `存档槽 ${slot} 已清空。`);
}

/* ==================================================================
   Part 12 — 章节检查点
   ================================================================== */
function readCheckpoints() {
  if (!state.storageKey) return [];
  return safeLocalGet(`${state.storageKey}_checkpoints`) || [];
}

function saveCheckpoint(title, snapshot) {
  const cps = readCheckpoints();
  const existing = cps.findIndex(c => c.title === title);
  const entry = { title, ...snapshot };
  if (existing >= 0) cps[existing] = entry;
  else cps.push(entry);
  safeLocalSet(`${state.storageKey}_checkpoints`, cps);
  state.checkpoints = cps;
}

function loadCheckpoint(title) {
  const cps = readCheckpoints();
  const cp = cps.find(c => c.title === title);
  if (!cp) { showToast("检查点不存在", "请先到达该章节。"); return; }
  restoreSnapshot(cp);
  showGameView();
}

/* ==================================================================
   Part 13 — 持久化读取
   ================================================================== */
function readEndings() {
  if (!state.storageKey) return [];
  return safeLocalGet(`${state.storageKey}_endings`) || [];
}
function readAchievements() {
  if (!state.storageKey) return [];
  return safeLocalGet(`${state.storageKey}_achievements`) || [];
}
function readPlayTime() {
  if (!state.storageKey) return 0;
  return safeLocalGet(`${state.storageKey}_playtime`) || 0;
}
function flushPlayTime() {
  if (!state.storageKey || !state.playStartTime) return;
  const elapsed = Date.now() - state.playStartTime;
  state.totalPlayTime += elapsed;
  state.playStartTime = Date.now();
  safeLocalSet(`${state.storageKey}_playtime`, state.totalPlayTime);
}

/* ==================================================================
   Part 14 — UI 辅助
   ================================================================== */
function showBookshelf() {
  el.bookshelfView.classList.remove("is-hidden");
  el.gameView.classList.add("is-hidden");
  el.body.dataset.mode = "bookshelf";
  stopAutoPlay();
  applyAmbient(null);
}

function showGameView() {
  el.bookshelfView.classList.add("is-hidden");
  el.gameView.classList.remove("is-hidden");
  el.body.dataset.mode = "play";
}

function showOverlay() {
  el.overlayScreen.classList.remove("is-hidden");
  el.overlayScreen.setAttribute("aria-hidden", "false");
}
function showOverlayTitle(title, subtitle) {
  el.overlayTitle.textContent = title;
  el.overlaySubtitle.textContent = subtitle || "";
  showOverlay();
}
function hideOverlay() {
  el.overlayScreen.classList.add("closing");
  setTimeout(() => {
    el.overlayScreen.classList.add("is-hidden");
    el.overlayScreen.classList.remove("closing");
    el.overlayScreen.setAttribute("aria-hidden", "true");
  }, 500);
}

function showSceneCard(scene) {
  el.sceneTitle.textContent = scene.name || "";
  el.sceneDesc.textContent = scene.description || "";
  el.sceneCard.classList.remove("is-hidden");
  el.sceneCard.setAttribute("aria-hidden", "false");

  const dur = scene.duration || 1900;
  setTimeout(() => {
    el.sceneCard.classList.add("closing");
    setTimeout(() => {
      el.sceneCard.classList.add("is-hidden");
      el.sceneCard.classList.remove("closing");
      el.sceneCard.setAttribute("aria-hidden", "true");
    }, 500);
  }, dur);
}

function showChapterCurtain(title) {
  el.chapterCurtainText.textContent = title;
  el.chapterCurtain.classList.remove("is-hidden");
  setTimeout(() => {
    el.chapterCurtain.classList.add("closing");
    setTimeout(() => {
      el.chapterCurtain.classList.add("is-hidden");
      el.chapterCurtain.classList.remove("closing");
    }, 600);
  }, 1400);
}

function showToast(title, msg) {
  el.toastTitle.textContent = title;
  el.toastMsg.textContent = msg || "";
  el.toast.classList.remove("is-hidden", "closing");
  clearTimeout(el._toastTimer);
  el._toastTimer = setTimeout(() => {
    el.toast.classList.add("closing");
    setTimeout(() => el.toast.classList.add("is-hidden"), 300);
  }, 2400);
}

function openMenu() {
  el.menuSummary.textContent = state.story
    ? `${state.story.meta.title} · ${state.story.nodes[state.currentNodeId]?.chapterTitle || state.currentNodeId}`
    : "当前没有正在运行的故事。";
  el.menuChapterList.innerHTML = "";
  if (state.checkpoints.length > 0) {
    state.checkpoints.forEach(cp => {
      const btn = document.createElement("button");
      btn.className = "btn";
      btn.textContent = cp.title;
      btn.addEventListener("click", () => { closeMenu(); loadCheckpoint(cp.title); });
      el.menuChapterList.appendChild(btn);
    });
  }
  el.menuPanel.classList.remove("is-hidden");
}
function closeMenu() { el.menuPanel.classList.add("is-hidden"); }

function renderCover(meta) {
  const cover = meta.cover || {};
  el.coverLabel.textContent = cover.label || "STORY VOLUME";
  el.coverTitle.textContent = meta.title || "";
  el.coverTagline.textContent = cover.tagline || meta.description || "从这一页开始，回看、重启，或继续走向尚未抵达的结局。";
}

function updateLoadedInfo(meta) {
  el.loadedTitle.textContent = meta.title || "未命名";
  el.loadedMeta.innerHTML = `${escapeHtml(meta.author || "佚名")} · v${escapeHtml(meta.version || "1")} · ${Object.keys(state.story?.nodes || {}).length} 个节点`;
}

/* ==================================================================
   Part 15 — 记录面板
   ================================================================== */
function renderEndings() {
  el.recordTitle.textContent = "结局记录";
  el.recordList.innerHTML = "";
  const endings = readEndings();
  if (!endings.length) {
    el.recordList.innerHTML = '<div class="record-item is-empty">尚未抵达任何结局，故事还没有留下终点。</div>';
    return;
  }
  endings.forEach(e => {
    const div = document.createElement("div");
    div.className = "record-item";
    div.innerHTML = `<strong>${escapeHtml(e.title)}</strong><span>${escapeHtml(e.type || "ENDING")} · ${new Date(e.reachedAt).toLocaleString("zh-CN")}</span>`;
    el.recordList.appendChild(div);
  });
  openRecordPanel();
}

function renderAchievements() {
  el.recordTitle.textContent = "成就记录";
  el.recordList.innerHTML = "";
  const list = readAchievements();
  if (!list.length) {
    el.recordList.innerHTML = '<div class="record-item is-empty">暂无成就，这个剧本没有定义成就，或尚未解锁。</div>';
    return;
  }
  list.forEach(a => {
    const div = document.createElement("div");
    div.className = "record-item";
    div.innerHTML = `<strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.description || "")} · ${new Date(a.unlockedAt).toLocaleString("zh-CN")}</span>`;
    el.recordList.appendChild(div);
  });
  openRecordPanel();
}

function renderSaves() {
  el.recordTitle.textContent = "存档管理";
  el.recordList.innerHTML = "";
  const auto = safeLocalGet(`${state.storageKey}_save`);

  function makeSlot(label, save, slotNum) {
    const div = document.createElement("div");
    div.className = "save-slot";
    const desc = save ? describeSnapshot(save) : "空存档";
    div.innerHTML = `<div><strong>${label}</strong><span>${desc}</span></div>`;
    if (save) {
      div.addEventListener("click", () => {
        if (slotNum != null) loadSlot(slotNum);
        else restoreSnapshot(save);
      });
    }
    // 删除按钮（仅手动存档）
    if (slotNum != null && save) {
      const delBtn = document.createElement("button");
      delBtn.className = "btn btn-mini btn-danger";
      delBtn.textContent = "清除";
      delBtn.addEventListener("click", e => { e.stopPropagation(); deleteSave(slotNum); renderSaves(); });
      div.appendChild(delBtn);
    }
    el.recordList.appendChild(div);
  }

  makeSlot("自动存档", auto, null);
  for (let i = 1; i <= 3; i++) {
    const save = safeLocalGet(`${state.storageKey}_slot_${i}`);
    makeSlot(`手动存档 ${i}`, save, i);
  }
  openRecordPanel();
}

function describeSnapshot(save) {
  if (!save) return "空存档";
  const node = state.story?.nodes[save.nodeId];
  const label = node?.chapterTitle || node?.scene?.name || save.nodeId || "未知";
  const time = save.timestamp ? new Date(save.timestamp).toLocaleString("zh-CN") : "";
  const flags = save.keyDecisions?.map(d => d.label).filter(Boolean).join("、") || "";
  return `${label}${flags ? ` [${flags}]` : ""}${time ? ` · ${time}` : ""}`;
}

function renderStats() {
  el.recordTitle.textContent = "游玩统计";
  el.recordList.innerHTML = "";
  const endings = readEndings();
  const achievements = readAchievements();
  const save = safeLocalGet(`${state.storageKey}_save`);
  const playTime = readPlayTime();

  const items = [
    { label: "已解锁结局", value: `${endings.length} 个` },
    { label: "已解锁成就", value: `${achievements.length} 个` },
    { label: "当前节点", value: save ? (state.story?.nodes[save.nodeId]?.chapterTitle || save.nodeId) : "无" },
    { label: "总游玩时间", value: `${Math.round(playTime / 60000)} 分钟` },
    { label: "主状态值", value: String(save?.val ?? state.val) },
    { label: "已记录 flag", value: `${(save?.flags || []).length} 个` }
  ];

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "record-item";
    div.innerHTML = `<strong>${item.label}</strong><span>${item.value}</span>`;
    el.recordList.appendChild(div);
  });
  openRecordPanel();
}

function renderDevProfile() {
  el.recordTitle.textContent = "开发者介绍";
  el.recordList.innerHTML = "";
  el.recordList.innerHTML = `
    <div class="dev-profile">
      <span class="name"><!-- 在此填写你的信息 --></span>
      <span class="contact"><!-- 在此填写你的联系方式 --></span>
    </div>`;
  openRecordPanel();
}

function openRecordPanel() {
  el.homeActions.classList.add("is-hidden");
  el.loadedInfo.classList.add("is-hidden");
  el.recordPanel.classList.remove("is-hidden");
}

function closeRecordPanel() {
  el.recordPanel.classList.add("is-hidden");
  el.homeActions.classList.remove("is-hidden");
  el.loadedInfo.classList.remove("is-hidden");
}

/* ==================================================================
   Part 16 — 氛围与特效
   ================================================================== */
function applyAmbient(ambient) {
  const key = ambient || state.story?.meta?.ambient || "none";
  if (key === "none" || !key) {
    el.body.removeAttribute("data-ambient");
    el.ambientLayer.classList.remove("active");
    return;
  }
  // 别名
  const resolved = key === "sea" ? "tide" : key;
  el.body.setAttribute("data-ambient", resolved);
  el.ambientLayer.classList.add("active");
}

const EFFECT_DURATIONS = {
  shake: 560, blur: 900, noise: 1000, flash: 1800, blackout: 2700,
  silence: 1300, heartbeat: 1240, pulse: 1240, breath: 4400,
  glitch: 750, drown: 4200, heatwave: 3100, heat: 3100, cold: 1100,
  red: 1200, blood: 1200
};

const EFFECT_CLASSES = {
  shake: "fx-shake", blur: "fx-blur", noise: "fx-noise",
  flash: "fx-flash", blackout: "fx-blackout", silence: "fx-silence",
  heartbeat: "fx-heartbeat", pulse: "fx-heartbeat", breath: "fx-breath",
  glitch: "fx-glitch", drown: "fx-drown", heatwave: "fx-heatwave",
  heat: "fx-heatwave", cold: "fx-cold", red: "fx-red", blood: "fx-red"
};

function triggerEffect(effect) {
  const cls = EFFECT_CLASSES[effect];
  if (!cls) return;
  const dur = EFFECT_DURATIONS[effect] || 1000;

  el.body.classList.add(cls);
  clearTimeout(state.fxTimer);
  state.fxTimer = setTimeout(() => {
    el.body.classList.remove(cls);
  }, dur);
}

/* ==================================================================
   Part 17 — 自动播放
   ================================================================== */
function stopAutoPlay() {
  if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
}

/* ==================================================================
   Part 18 — 偏好设置
   ================================================================== */
function applySettings() {
  const saved = safeLocalGet("branch_story_settings") || {};
  state.settings = { colorMode: "light", fontSize: "md", motion: "full", autoSpeed: 0, ...saved };

  // 颜色模式
  if (state.settings.colorMode === "dark") el.body.classList.add("dark");
  else el.body.classList.remove("dark");

  // 字号
  el.body.setAttribute("data-font", state.settings.fontSize);

  // 动效
  el.body.setAttribute("data-motion", state.settings.motion);

  // 更新切换按钮
  el.colorSwitchBtns.forEach(b => {
    b.classList.toggle("is-active", b.dataset.color === state.settings.colorMode);
  });
}

function setColorMode(mode) {
  state.settings.colorMode = mode;
  if (mode === "dark") el.body.classList.add("dark");
  else el.body.classList.remove("dark");
  el.colorSwitchBtns.forEach(b => {
    b.classList.toggle("is-active", b.dataset.color === mode);
  });
  persistSettings();
}

function setFontSize(size) {
  state.settings.fontSize = size;
  el.body.setAttribute("data-font", size);
  persistSettings();
}

function setMotion(level) {
  state.settings.motion = level;
  el.body.setAttribute("data-motion", level);
  persistSettings();
}

function setAutoSpeed(speed) {
  state.settings.autoSpeed = speed;
  persistSettings();
}

function persistSettings() {
  safeLocalSet("branch_story_settings", state.settings);
}

function showSettingsUI() {
  const options = [
    { label: "字号：小", action: () => setFontSize("sm") },
    { label: "字号：中", action: () => setFontSize("md") },
    { label: "字号：大", action: () => setFontSize("lg") },
    { label: "动效：完整", action: () => setMotion("full") },
    { label: "动效：柔和", action: () => setMotion("soft") },
    { label: "动效：关闭", action: () => setMotion("off") },
    { label: "自动播放：关", action: () => setAutoSpeed(0) },
    { label: "自动播放：3秒", action: () => setAutoSpeed(3) },
    { label: "自动播放：5秒", action: () => setAutoSpeed(5) },
  ];
  el.recordTitle.textContent = "偏好设置";
  el.recordList.innerHTML = "";
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "btn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => { opt.action(); showToast("设置已更新", opt.label); });
    el.recordList.appendChild(btn);
  });
  openRecordPanel();
}

/* ==================================================================
   Part 19 — 开发者工具
   ================================================================== */
function toggleDevTools(show) {
  const visible = show !== undefined ? show : el.devTools.classList.contains("is-hidden");
  if (visible) {
    el.devTools.classList.remove("is-hidden");
    refreshDevPanels();
  } else {
    el.devTools.classList.add("is-hidden");
  }
}

function refreshDevPanels() {
  if (!state.story) {
    el.devSummary.textContent = "未载入剧本。导入 JSON 后可调试节点、状态与结局。";
    el.devNodeSelect.innerHTML = "";
    el.devEndingList.innerHTML = '<div class="dev-row"><span>暂无结局数据。</span></div>';
    el.devEndingEntryList.innerHTML = '<div class="dev-row"><span>暂无结局入口。</span></div>';
    el.devRouteEndingList.innerHTML = '<div class="dev-row"><span>暂无路由数据。</span></div>';
    return;
  }

  // 更新摘要
  el.devSummary.innerHTML = `
    节点：${state.currentNodeId || "未开始"} ·
    val：${state.val} ·
    flags：${state.flags.length} 个 ·
    历史：${state.history.length} 步
  `;

  // 节点选择器
  el.devNodeSelect.innerHTML = "";
  Object.keys(state.story.nodes).forEach(id => {
    const node = state.story.nodes[id];
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = `${id}${node.isEnding ? " · 结局" : ""}${node.chapterTitle ? ` · ${node.chapterTitle}` : ""}`;
    if (id === state.currentNodeId) opt.selected = true;
    el.devNodeSelect.appendChild(opt);
  });

  // 状态输入
  el.devValInput.value = state.val;
  el.devFlagsInput.value = state.flags.join(", ");
  el.devVarsInput.value = JSON.stringify(state.vars);

  // 结局列表
  renderDevEndingList();
  renderDevEndingEntries();
  renderDevRoutes();

  // 当前选项
  if (state.currentNodeId) {
    const node = state.story.nodes[state.currentNodeId];
    if (node?.choices) {
      const choiceDiv = document.getElementById("devChoiceList");
      if (choiceDiv) {
        choiceDiv.innerHTML = "";
        node.choices.forEach(c => {
          const visible = !c.condition || safeCheckCondition(c.condition, `DEV@${state.currentNodeId}`);
          const div = document.createElement("div");
          div.className = "dev-row";
          div.innerHTML = `<span>${visible ? "✓" : "✗"} ${escapeHtml(c.text)} → ${escapeHtml(c.next)}</span>`;
          if (visible) {
            const btn = document.createElement("button");
            btn.className = "btn btn-mini";
            btn.textContent = "执行";
            btn.addEventListener("click", () => executeChoice(c));
            div.appendChild(btn);
          }
          choiceDiv.appendChild(div);
        });
      }
    }
  }
}

function renderDevEndingList() {
  el.devEndingList.innerHTML = "";
  const endings = Object.entries(state.story.nodes).filter(([_, n]) => n.isEnding);
  if (!endings.length) {
    el.devEndingList.innerHTML = '<div class="dev-row"><span>暂无结局数据。</span></div>';
    return;
  }
  endings.forEach(([id, node]) => {
    const div = document.createElement("div");
    div.className = "dev-route-row";
    div.innerHTML = `
      <span><strong>${escapeHtml(node.title || id)}</strong></span>
      <span class="ending-type">${escapeHtml(node.type || "ENDING")}</span>
    `;
    const btn = document.createElement("button");
    btn.className = "btn btn-mini";
    btn.textContent = "跳转";
    btn.addEventListener("click", () => { enterNode(id, { isNew: true }); showGameView(); });
    div.appendChild(btn);
    el.devEndingList.appendChild(div);
  });
}

function renderDevEndingEntries() {
  el.devEndingEntryList.innerHTML = "";
  const endings = Object.entries(state.story.nodes).filter(([_, n]) => n.isEnding);
  if (!endings.length) {
    el.devEndingEntryList.innerHTML = '<div class="dev-row"><span>暂无结局入口。</span></div>';
    return;
  }
  // 尝试查找指向结局的最后选择题
  endings.forEach(([endId, endNode]) => {
    const entries = findEndingEntries(endId);
    if (entries.length > 0) {
      entries.forEach(entry => {
        const div = document.createElement("div");
        div.className = "dev-route-row";
        div.innerHTML = `<span>${escapeHtml(endNode.title || endId)} ← ${escapeHtml(entry.nodeId)}</span>`;
        const btn = document.createElement("button");
        btn.className = "btn btn-mini";
        btn.textContent = "跳转";
        btn.addEventListener("click", () => { enterNode(entry.nodeId, { isNew: true }); showGameView(); });
        div.appendChild(btn);
        el.devEndingEntryList.appendChild(div);
      });
    }
  });
}

function findEndingEntries(endingId) {
  const entries = [];
  for (const [nodeId, node] of Object.entries(state.story.nodes)) {
    if (node.choices) {
      const relevant = node.choices.filter(c => c.next === endingId);
      if (relevant.length > 0) entries.push({ nodeId, choices: relevant });
    }
    if (node.routes) {
      const relevant = node.routes.filter(r => r.next === endingId);
      if (relevant.length > 0) entries.push({ nodeId, routes: relevant });
    }
  }
  return entries;
}

function renderDevRoutes() {
  el.devRouteEndingList.innerHTML = "";
  const routeNodes = Object.entries(state.story.nodes).filter(([_, n]) => n.routes);
  if (!routeNodes.length) {
    el.devRouteEndingList.innerHTML = '<div class="dev-row"><span>没有找到指向结局的 routes。</span></div>';
    return;
  }
  routeNodes.forEach(([nodeId, node]) => {
    node.routes.forEach((route, i) => {
      const div = document.createElement("div");
      div.className = "dev-route-row";
      const condStr = route.condition === "default" ? "default" : JSON.stringify(route.condition).slice(0, 40);
      div.innerHTML = `<span>${escapeHtml(nodeId)} → ${escapeHtml(route.next)}</span><span>${escapeHtml(condStr)}</span>`;
      const btn = document.createElement("button");
      btn.className = "btn btn-mini";
      btn.textContent = "测试";
      btn.addEventListener("click", () => {
        if (route.condition === "default" || safeCheckCondition(route.condition, `DEV@${nodeId}`)) {
          showToast("条件满足", `路由到 ${route.next}`);
        } else {
          showToast("条件不满足", `无法路由到 ${route.next}`);
        }
      });
      div.appendChild(btn);
      el.devRouteEndingList.appendChild(div);
    });
  });
}

function devApplyState() {
  if (!state.story) { showToast("未载入剧本", "请先导入 JSON。"); return; }
  state.val = clamp(parseInt(el.devValInput.value) || 0, 0, 100);
  state.flags = el.devFlagsInput.value.split(",").map(f => f.trim()).filter(Boolean);
  try { Object.assign(state.vars, JSON.parse(el.devVarsInput.value || "{}")); }
  catch (_) { showToast("变量格式错误", "请使用合法 JSON。"); return; }
  showToast("调试状态已应用", `val=${state.val}, flags=${state.flags.length}个`);
}

function devJumpNode() {
  if (!state.story) return;
  const id = el.devNodeSelect.value;
  if (!id) return;
  enterNode(id, { isNew: true });
  showGameView();
}

function devForward() {
  if (!state.story || !state.currentNodeId) return;
  const node = state.story.nodes[state.currentNodeId];
  if (!node) return;
  if (node.choices && node.choices.length > 0) {
    executeChoice(node.choices[0]);
  } else if (node.next) {
    enterNode(node.next, { isNew: true });
  }
}

function devBack() {
  goBack();
}

function devSkipChoice() {
  skipToChoice();
}

/* ==================================================================
   Part 20 — 本地资料库 (File System Access API)
   ================================================================== */
async function connectLocalLibrary() {
  if (!("showDirectoryPicker" in window)) {
    showToast("浏览器不支持", "请使用 Chrome 或 Edge 以使用本地资料库功能。");
    return;
  }
  try {
    const dirHandle = await window.showDirectoryPicker({ mode: "read" });
    let imported = 0, skipped = 0;
    for await (const entry of dirHandle.values()) {
      if (entry.kind === "file" && entry.name.endsWith(".json")) {
        try {
          const file = await entry.getFile();
          const text = await file.text();
          const json = JSON.parse(text);
          if (json.meta && json.nodes) {
            cacheStory(json);
            imported++;
          } else { skipped++; }
        } catch (_) { skipped++; }
      }
    }
    showToast("本地资料库已连接", `已加入 ${imported} 个剧本${skipped ? `，跳过 ${skipped} 个无效文件` : ""}。`);
    renderCachedStories();
  } catch (err) {
    if (err.name !== "AbortError") showToast("读取失败", err.message);
  }
}

function importJsonFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const json = JSON.parse(reader.result);
      loadStory(json, { animate: true, cache: true });
      showToast("导入成功", `"${json.meta.title}" 已载入。`);
    } catch (err) {
      showToast("导入失败", err.message);
    }
  };
  reader.onerror = () => showToast("读取失败", "无法读取文件。");
  reader.readAsText(file);
}

function loadSampleStory() {
  loadStory(deepClone(SAMPLE_STORY), { animate: true, cache: false });
  showToast("示例已载入", "《雨夜来信》——一个简短的示例剧本。");
}

/* ==================================================================
   Part 21 — 事件绑定
   ================================================================== */
function bindEvents() {
  // 书架
  el.importBtn.addEventListener("click", () => el.fileInput.click());
  el.fileInput.addEventListener("change", () => {
    const file = el.fileInput.files[0];
    if (file) importJsonFile(file);
    el.fileInput.value = "";
  });
  el.libraryBtn.addEventListener("click", connectLocalLibrary);
  el.sampleBtn.addEventListener("click", loadSampleStory);
  el.clearCacheBtn.addEventListener("click", () => {
    safeLocalSet("branch_story_caches", []);
    renderCachedStories();
    showToast("缓存已清空", "所有本地剧本缓存已清除。");
  });

  // 明暗模式
  el.colorSwitchBtns.forEach(b => {
    b.addEventListener("click", () => setColorMode(b.dataset.color));
  });

  // 主页按钮
  el.continueBtn.addEventListener("click", continueStory);
  el.startBtn.addEventListener("click", () => startStory());
  el.homeEndingsBtn.addEventListener("click", renderEndings);
  el.homeAchievementsBtn.addEventListener("click", renderAchievements);
  el.homeChaptersBtn.addEventListener("click", () => {
    el.recordTitle.textContent = "选择章节";
    el.recordList.innerHTML = "";
    const cps = readCheckpoints();
    if (!cps.length) {
      el.recordList.innerHTML = '<div class="record-item is-empty">暂无章节检查点。</div>';
    } else {
      cps.forEach(cp => {
        const btn = document.createElement("button");
        btn.className = "btn";
        btn.textContent = cp.title;
        btn.addEventListener("click", () => { loadCheckpoint(cp.title); showGameView(); });
        el.recordList.appendChild(btn);
      });
    }
    openRecordPanel();
  });
  el.homeSavesBtn.addEventListener("click", renderSaves);
  el.homeStatsBtn.addEventListener("click", renderStats);
  el.homeDevBtn.addEventListener("click", renderDevProfile);
  el.homeSettingsBtn.addEventListener("click", showSettingsUI);
  el.ejectBtn.addEventListener("click", () => {
    state.story = null;
    state.storageKey = "";
    el.coverTitle.textContent = "";
    el.coverTagline.textContent = "";
    el.loadedTitle.textContent = "未载入";
    el.loadedMeta.textContent = "";
    el.continueBtn.hidden = true;
    el.startBtn.hidden = true;
    closeRecordPanel();
    showBookshelf();
    renderCachedStories();
  });
  el.clearHomeBtn.addEventListener("click", () => {
    if (!state.storageKey) return;
    if (!confirm("这会清除本作品的自动存档、手动存档、结局、成就、检查点和游玩统计。确定吗？")) return;
    safeLocalRemove(`${state.storageKey}_save`);
    safeLocalRemove(`${state.storageKey}_endings`);
    safeLocalRemove(`${state.storageKey}_achievements`);
    safeLocalRemove(`${state.storageKey}_checkpoints`);
    safeLocalRemove(`${state.storageKey}_playtime`);
    for (let i = 1; i <= 3; i++) safeLocalRemove(`${state.storageKey}_slot_${i}`);
    state.endings = [];
    state.achievements = [];
    state.checkpoints = [];
    showToast("记录已清除", "所有存档、结局与成就已重置。");
  });

  // 记录面板返回
  el.recordBackBtn.addEventListener("click", closeRecordPanel);
  el.recordPanel.addEventListener("click", function(e) {
    if (e.target === el.recordPanel) closeRecordPanel();
  });

  // 游戏工具栏
  el.toolBack.addEventListener("click", goBack);
  el.toolMenu.addEventListener("click", openMenu);
  el.toolSkip.addEventListener("click", skipToChoice);
  el.toolSave.addEventListener("click", quickSave);

  // 点击正文区推进剧情
  el.storyContent.addEventListener("click", (e) => {
    if (el.body.dataset.mode !== "play") return;
    if (!state.story) return;
    // 不拦截选项按钮的点击
    if (e.target.closest(".choice-btn") || e.target.closest("button")) return;
    advanceClick();
  });

  // 菜单
  el.resumeBtn.addEventListener("click", closeMenu);
  el.menuHomeBtn.addEventListener("click", () => { closeMenu(); showBookshelf(); });
  el.menuSkipBtn.addEventListener("click", () => { closeMenu(); skipToChoice(); });
  el.menuChaptersBtn.addEventListener("click", () => { closeMenu(); el.homeChaptersBtn.click(); });
  el.menuSavesBtn.addEventListener("click", () => { closeMenu(); renderSaves(); showBookshelf(); });
  el.menuSettingsBtn.addEventListener("click", () => { closeMenu(); showSettingsUI(); showBookshelf(); });

  // 覆盖层点击关闭
  el.overlayScreen.addEventListener("click", hideOverlay);
  el.menuPanel.addEventListener("click", function(e) { if (e.target === el.menuPanel) closeMenu(); });

  // 场景卡片点击跳过
  el.sceneCard.addEventListener("click", () => {
    el.sceneCard.classList.add("closing");
    setTimeout(() => {
      el.sceneCard.classList.add("is-hidden");
      el.sceneCard.classList.remove("closing");
    }, 300);
  });

  // 开发者工具
  el.devToggle.addEventListener("click", () => toggleDevTools());
  el.devCloseBtn.addEventListener("click", () => toggleDevTools(false));
  el.devTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      el.devTabs.forEach(t => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      el.devPanels.forEach(p => p.classList.add("is-hidden"));
      const panel = el.devPanels.find(p => p.dataset.devPanel === tab.dataset.devTab);
      if (panel) panel.classList.remove("is-hidden");
    });
  });
  el.devApplyStateBtn.addEventListener("click", devApplyState);
  el.devJumpNodeBtn.addEventListener("click", devJumpNode);
  el.devRefreshBtn.addEventListener("click", refreshDevPanels);
  el.devForwardBtn.addEventListener("click", devForward);
  el.devBackBtn.addEventListener("click", devBack);
  el.devSkipChoiceBtn.addEventListener("click", devSkipChoice);

  // 书架开发者按钮
  el.bookshelfDevBtn.addEventListener("click", () => {
    el.bookshelfDevPanel.classList.toggle("is-hidden");
    if (!el.bookshelfDevPanel.classList.contains("is-hidden")) {
      el.devProfile.innerHTML = `
        <div class="dev-profile">
          <span class="name"><!-- 在此填写你的信息 --></span>
          <span class="contact"><!-- 在此填写你的联系方式 --></span>
        </div>`;
    }
  });

  // 键盘快捷键
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented) return;
    if (event.target.closest?.("input, textarea, select")) return;

    // DEV 快捷键
    if (event.altKey && event.key.toLowerCase() === "d") { event.preventDefault(); toggleDevTools(); return; }
    if (event.altKey && event.key === "ArrowRight") { event.preventDefault(); devForward(); return; }
    if (event.altKey && event.key === "ArrowLeft") { event.preventDefault(); devBack(); return; }

    if (event.key === "Escape") {
      if (!el.devTools.classList.contains("is-hidden")) toggleDevTools(false);
      else if (!el.menuPanel.classList.contains("is-hidden")) closeMenu();
      else if (!el.overlayScreen.classList.contains("is-hidden")) hideOverlay();
      else if (state.story && el.body.dataset.mode === "play") openMenu();
      else closeRecordPanel();
      return;
    }

    if (el.body.dataset.mode !== "play") return;

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (state.story) advanceClick();
    }
    if (event.key === "ArrowLeft") goBack();
    if (event.key === "ArrowRight") skipToChoice();
    if (event.key === "Backspace") { event.preventDefault(); goBack(); }
  });

  // 自动存档与游玩时间
  window.addEventListener("beforeunload", () => { autoSave(); flushPlayTime(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { autoSave(); flushPlayTime(); }
  });

  // 拖拽导入
  document.addEventListener("dragover", e => { e.preventDefault(); });
  document.addEventListener("drop", e => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.name.endsWith(".json")) importJsonFile(file);
  });
}

/* ==================================================================
   Part 22 — 交互推进（点击/回车）
   ================================================================== */
function advanceClick() {
  if (!state.story || !state.currentNodeId) return;
  const node = state.story.nodes[state.currentNodeId];
  if (!node) return;

  // 如果还有段落未显示，显示下一个
  if (node.segments && state.segmentIndex < node.segments.length) {
    state.segmentIndex = node.segments.length;
    // 显示所有剩余段落
    const segs = el.segmentsContainer.querySelectorAll(".segment:not(.visible)");
    segs.forEach(s => s.classList.add("visible"));
    el.storyContent.scrollTop = el.storyContent.scrollHeight;

    // 显示选项
    if (node.choices && node.choices.length > 0) {
      renderChoices(node.choices);
    } else if (node.next) {
      setTimeout(() => enterNode(node.next), 600);
    }
    return;
  }
}

/* ==================================================================
   Part 23 — 初始化
   ================================================================== */
function init() {
  cacheElements();
  bindEvents();
  applySettings();
  renderCachedStories();
}

document.addEventListener("DOMContentLoaded", init);
