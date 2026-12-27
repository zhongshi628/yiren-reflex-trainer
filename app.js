(() => {
  'use strict';

  // --- 招式信号库（贴合《异人之下》手游实战设定）---
  const SIGNALS = {
    red: {
      key: 'red',
      cls: 'sig-red',
      answer: 'dodge',
      label: '🔴 红光 · 险招来袭',
      icon: '🔥',
      shortName: '红光险招',
      moves: [
        { name: '张楚岚 · 阳雷险招突进', sub: '红光不可防御！立刻闪避' },
        { name: '冯宝宝 · 破防重斩', sub: '红光破防！抓时机极限闪避' },
        { name: '夏禾 · 红光魅影抓投', sub: '无法格挡！立刻垫步闪避' },
        { name: '诸葛萌 · 火流星险招', sub: '红光起手！按防御必被破' },
        { name: '薛幡 · 鬼火重击', sub: '红光警告！马上闪避拉开' },
      ],
      wrongHint: (pressed) =>
        pressed === 'block'
          ? '红光险招会直接破防！看到红光必须按「闪避」'
          : '红光险招不可硬顶！看到红光立刻按「闪避」',
    },
    blue: {
      key: 'blue',
      cls: 'sig-blue',
      answer: 'block',
      label: '🔵 蓝光 · 平招起手',
      icon: '💠',
      shortName: '蓝光平招',
      moves: [
        { name: '冯宝宝 · 炁刃快斩', sub: '蓝光平招！防御即可稳稳化解' },
        { name: '张楚岚 · 迅雷连踢', sub: '蓝光起手极快！按防御挡下' },
        { name: '王也 · 太极云手推击', sub: '蓝光平招克普攻！直接防御' },
        { name: '张灵玉 · 阴五雷平招', sub: '别用普攻硬拼！按防御格挡' },
        { name: '诸葛青 · 巽字风压', sub: '蓝光信号！稳住按防御' },
      ],
      wrongHint: (pressed) =>
        pressed === 'break'
          ? '蓝光平招克制普攻，硬拼必被打断！应按「防御」'
          : '蓝光平招直接按「防御」化解最稳，省下体力！',
    },
    gold: {
      key: 'gold',
      cls: 'sig-gold',
      answer: 'break',
      label: '🛡️ 对手龟缩防御',
      icon: '🛡️',
      shortName: '对手龟防',
      moves: [
        { name: '诸葛青 · 奇门龟缩防守', sub: '对手死按防御不松手！近身普攻破防' },
        { name: '王也 · 太极死守架势', sub: '别用平招撞防！按普攻破防抓投' },
        { name: '对手持续举盾格挡', sub: '平招会被防住！直接普攻破防' },
      ],
      wrongHint: (pressed) =>
        pressed === 'skill'
          ? '对手在防御！平招会被化解，要用「普攻破防」'
          : '对手死守防御时，直接按「普攻破防」触发投技！',
    },
    white: {
      key: 'white',
      cls: 'sig-white',
      answer: 'skill',
      label: '⚪ 对手普通攻击',
      icon: '⚔️',
      shortName: '对手普攻',
      moves: [
        { name: '冯宝宝 · 穿梭普攻连段', sub: '对手无光普攻！用平招直接打断' },
        { name: '张楚岚 · 基础贴身普攻', sub: '平招克制普攻！交平招抢先手' },
        { name: '薛幡 · 普攻压起身', sub: '白光普通攻击！直接按平招反打' },
      ],
      wrongHint: () => '对手出普通攻击，直接用「平招反打」强行打断抢先手！',
    },
  };

  const MODES = {
    exam: {
      name: '60秒实战考核',
      btnText: '开始 60 秒实战考核',
      durationSec: 60,
      pool: ['red', 'blue', 'gold', 'white'],
      baseWindowMs: 1350,
      minWindowMs: 680,
    },
    rb: {
      name: '红蓝专项特训',
      btnText: '开始 60 秒红蓝专项',
      durationSec: 60,
      pool: ['red', 'blue'],
      baseWindowMs: 1200,
      minWindowMs: 600,
    },
    endless: {
      name: '无尽三命挑战',
      btnText: '开始无尽极限挑战',
      lives: 3,
      pool: ['red', 'blue', 'gold', 'white'],
      baseWindowMs: 1300,
      minWindowMs: 560,
    },
  };

  const PERFECT_MS = 320;

  // --- DOM 引用 ---
  const arena = document.getElementById('arena');
  const signalTag = document.getElementById('signalTag');
  const signalIcon = document.getElementById('signalIcon');
  const signalMove = document.getElementById('signalMove');
  const signalSub = document.getElementById('signalSub');
  const countdownFill = document.getElementById('countdownFill');
  const feedbackToast = document.getElementById('feedbackToast');

  const overlay = document.getElementById('overlay');
  const startView = document.getElementById('startView');
  const resultView = document.getElementById('resultView');
  const startBtn = document.getElementById('startBtn');
  const retryBtn = document.getElementById('retryBtn');
  const posterBtn = document.getElementById('posterBtn');

  const timerLabel = document.getElementById('timerLabel');
  const timerVal = document.getElementById('timerVal');
  const avgMsVal = document.getElementById('avgMsVal');
  const comboVal = document.getElementById('comboVal');
  const scoreVal = document.getElementById('scoreVal');
  const bestHint = document.getElementById('bestHint');
  const staminaSlots = Array.from(document.querySelectorAll('#staminaSlots .slot'));

  const rankBadge = document.getElementById('rankBadge');
  const rankTitle = document.getElementById('rankTitle');
  const diagnosisText = document.getElementById('diagnosisText');
  const resScore = document.getElementById('resScore');
  const resAvgMs = document.getElementById('resAvgMs');
  const resAcc = document.getElementById('resAcc');
  const resPerfect = document.getElementById('resPerfect');
  const resMaxCombo = document.getElementById('resMaxCombo');
  const resWeak = document.getElementById('resWeak');

  const guideBtn = document.getElementById('guideBtn');
  const guideModal = document.getElementById('guideModal');
  const closeGuideBtn = document.getElementById('closeGuideBtn');
  const posterModal = document.getElementById('posterModal');
  const closePosterBtn = document.getElementById('closePosterBtn');
  const posterPreviewImg = document.getElementById('posterPreviewImg');
  const downloadPosterBtn = document.getElementById('downloadPosterBtn');
  const soundBtn = document.getElementById('soundBtn');
  const actionButtons = Array.from(document.querySelectorAll('.act-btn'));

  // --- 安全本地存储（兼容受限 WebView / iframe 隐私模式）---
  const memStore = Object.create(null);
  function safeStorageGet(key) {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : (key in memStore ? memStore[key] : null);
    } catch {
      return key in memStore ? memStore[key] : null;
    }
  }
  function safeStorageSet(key, val) {
    memStore[key] = String(val);
    try {
      window.localStorage.setItem(key, String(val));
      return true;
    } catch {
      return false;
    }
  }

  // --- 合成音效引擎（纯 Web Audio API）---
  class SoundEngine {
    constructor() {
      this.enabled = safeStorageGet('yiren_trainer_sound') !== 'off';
      this.ctx = null;
      this.syncBtn();
    }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    toggle() {
      this.enabled = !this.enabled;
      safeStorageSet('yiren_trainer_sound', this.enabled ? 'on' : 'off');
      this.syncBtn();
      if (this.enabled) this.tone(600, 0.06, 'sine', 0.08);
    }
    syncBtn() {
      soundBtn.textContent = this.enabled ? '🔊 音效' : '🔇 静音';
    }
    tone(freq, dur, type = 'sine', vol = 0.1, delay = 0) {
      const ac = this.ensure();
      if (!ac) return;
      const t = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
    cue(type) {
      if (type === 'red') this.tone(720, 0.09, 'sawtooth', 0.07);
      else if (type === 'blue') this.tone(520, 0.08, 'triangle', 0.08);
      else if (type === 'gold') this.tone(420, 0.08, 'sine', 0.07);
      else this.tone(460, 0.06, 'triangle', 0.06);
    }
    good() {
      this.tone(660, 0.08, 'triangle', 0.1);
      this.tone(880, 0.1, 'sine', 0.09, 0.05);
    }
    perfect() {
      this.tone(784, 0.07, 'triangle', 0.11);
      this.tone(1046.5, 0.09, 'triangle', 0.11, 0.05);
      this.tone(1318.5, 0.14, 'sine', 0.12, 0.1);
    }
    bad() {
      this.tone(210, 0.14, 'sawtooth', 0.09);
      this.tone(150, 0.18, 'triangle', 0.09, 0.09);
    }
  }

  const sfx = new SoundEngine();

  // --- 游戏状态 ---
  let modeKey = 'exam';
  let running = false;
  let waitingNext = false;

  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let hits = 0;
  let misses = 0;
  let perfects = 0;
  let reactionTimes = [];
  let mistakeByType = { red: 0, blue: 0, gold: 0, white: 0 };
  let stamina = 5;
  let lives = 3;

  let sessionStartTs = 0;
  let currentPrompt = null; // { type, spawnedAt, windowMs }
  let nextPromptTimer = null;
  let toastTimer = null;
  let rafId = null;
  let lastSummary = null;

  function bestKey(m = modeKey) {
    return `yiren_reflex_best_${m}`;
  }

  function loadBest() {
    try {
      const raw = safeStorageGet(bestKey());
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveBest(data) {
    const prev = loadBest();
    if (!prev || data.score > prev.score) {
      safeStorageSet(bestKey(), JSON.stringify(data));
      updateBestHint();
      return true;
    }
    return false;
  }

  function updateBestHint() {
    const b = loadBest();
    if (!b) {
      bestHint.textContent = '历史最佳：暂无记录';
    } else {
      bestHint.textContent = `最佳：${b.score}分 (${b.avgMs ? b.avgMs + 'ms' : '--'})`;
    }
  }

  function renderStamina() {
    staminaSlots.forEach((el, idx) => {
      el.classList.toggle('filled', idx < stamina);
      el.classList.toggle('low', idx < stamina && stamina <= 2);
    });
  }

  function updateModeButtons() {
    const isRB = modeKey === 'rb';
    actionButtons.forEach((btn) => {
      const act = btn.dataset.action;
      btn.classList.toggle('dimmed', isRB && (act === 'break' || act === 'skill'));
    });
    startBtn.textContent = MODES[modeKey].btnText;
    timerLabel.textContent = modeKey === 'endless' ? '剩余生命' : '剩余时间';
    timerVal.textContent = modeKey === 'endless' ? '❤️❤️❤️' : `${MODES[modeKey].durationSec}.0s`;
    updateBestHint();
  }

  function showToast(text, kind) {
    feedbackToast.textContent = text;
    feedbackToast.className = `feedback-toast show ${kind}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      feedbackToast.classList.remove('show');
    }, 1150);
  }

  function updateMetricsHUD(now) {
    scoreVal.textContent = score;
    comboVal.textContent = combo;
    if (reactionTimes.length) {
      const avg = Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length);
      avgMsVal.textContent = `${avg} ms`;
    } else {
      avgMsVal.textContent = '-- ms';
    }

    if (modeKey === 'endless') {
      timerVal.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, 3 - lives));
    } else if (running) {
      const left = Math.max(0, MODES[modeKey].durationSec - (now - sessionStartTs) / 1000);
      timerVal.textContent = `${left.toFixed(1)}s`;
    }
  }

  function clearArenaState() {
    arena.classList.remove('sig-red', 'sig-blue', 'sig-gold', 'sig-white');
  }

  function currentWindowMs() {
    const cfg = MODES[modeKey];
    const progress = hits + misses;
    return Math.max(cfg.minWindowMs, cfg.baseWindowMs - progress * 16);
  }

  function scheduleNextPrompt(delayMs) {
    waitingNext = true;
    currentPrompt = null;
    clearArenaState();
    signalTag.textContent = '拉扯对峙中…';
    signalIcon.textContent = '👁️';
    signalMove.textContent = '盯紧对手起手光效';
    signalSub.textContent = '别抢按！等光效亮起瞬间拆招';
    countdownFill.style.transform = 'scaleX(0)';

    clearTimeout(nextPromptTimer);
    nextPromptTimer = setTimeout(() => {
      if (!running) return;
      spawnPrompt();
    }, delayMs);
  }

  function spawnPrompt() {
    waitingNext = false;
    const pool = MODES[modeKey].pool;
    // Slight weight toward red & blue since they are the core reflex loop
    let type;
    if (pool.length === 4 && Math.random() < 0.62) {
      type = Math.random() < 0.5 ? 'red' : 'blue';
    } else {
      type = pool[Math.floor(Math.random() * pool.length)];
    }

    const def = SIGNALS[type];
    const move = def.moves[Math.floor(Math.random() * def.moves.length)];
    const windowMs = currentWindowMs();

    currentPrompt = {
      type,
      spawnedAt: performance.now(),
      windowMs,
    };

    clearArenaState();
    arena.classList.add(def.cls);
    signalTag.textContent = def.label;
    signalIcon.textContent = def.icon;
    signalIcon.classList.remove('pop');
    void signalIcon.offsetWidth;
    signalIcon.classList.add('pop');
    signalMove.textContent = move.name;
    signalSub.textContent = move.sub;
    countdownFill.style.transform = 'scaleX(1)';
    sfx.cue(type);
  }

  function handleAction(action) {
    if (!running) return;

    // Button press flash
    const btn = actionButtons.find((b) => b.dataset.action === action);
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 120);
    }

    // Premature press during neutral spacing
    if (waitingNext || !currentPrompt) {
      stamina = Math.max(0, stamina - 1);
      renderStamina();
      showToast('⚠️ 抢按空挥！-1 模拟体力，盯紧光效再出手', 'bad');
      sfx.bad();
      return;
    }

    const prompt = currentPrompt;
    const def = SIGNALS[prompt.type];
    const elapsed = Math.round(performance.now() - prompt.spawnedAt);
    currentPrompt = null;

    if (action === def.answer) {
      hits += 1;
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      reactionTimes.push(elapsed);

      const isPerfect = elapsed <= PERFECT_MS;
      const comboBonus = Math.min(40, Math.floor(combo / 3) * 10);
      if (isPerfect) {
        perfects += 1;
        score += 150 + comboBonus;
        stamina = Math.min(5, stamina + (prompt.type === 'red' ? 2 : 1));
        const label = prompt.type === 'red' ? '⚡ 极限闪避 +2体力！' : '✨ 精准拆招！';
        showToast(`${label} ${elapsed}ms`, 'perfect');
        sfx.perfect();
      } else {
        score += 100 + comboBonus;
        stamina = Math.min(5, stamina + 1);
        showToast(`✅ 拆招成功 · ${elapsed}ms`, 'good');
        sfx.good();
      }
      renderStamina();
    } else {
      registerMistake(prompt.type, def.wrongHint(action));
    }

    updateMetricsHUD(performance.now());
    if (running) {
      const gap = Math.max(240, 560 - (hits + misses) * 6) + Math.random() * 240;
      scheduleNextPrompt(gap);
    }
  }

  function registerMistake(type, msg) {
    misses += 1;
    combo = 0;
    mistakeByType[type] = (mistakeByType[type] || 0) + 1;
    stamina = Math.max(0, stamina - 2);
    renderStamina();

    arena.classList.remove('hit-shake');
    void arena.offsetWidth;
    arena.classList.add('hit-shake');

    showToast(`❌ ${msg}`, 'bad');
    sfx.bad();

    if (modeKey === 'endless') {
      lives -= 1;
      if (lives <= 0) {
        finishSession();
      }
    }
  }

  function tick(now) {
    if (!running) return;

    // Time check for timed modes
    if (modeKey !== 'endless') {
      const elapsedSec = (now - sessionStartTs) / 1000;
      if (elapsedSec >= MODES[modeKey].durationSec) {
        finishSession();
        return;
      }
    }

    // Active prompt countdown
    if (currentPrompt) {
      const spent = now - currentPrompt.spawnedAt;
      const ratio = Math.max(0, 1 - spent / currentPrompt.windowMs);
      countdownFill.style.transform = `scaleX(${ratio})`;
      if (spent >= currentPrompt.windowMs) {
        const missedType = currentPrompt.type;
        currentPrompt = null;
        registerMistake(missedType, `反应超时！被「${SIGNALS[missedType].shortName}」命中`);
        updateMetricsHUD(now);
        if (running) {
          scheduleNextPrompt(460);
        }
      }
    }

    updateMetricsHUD(now);
    rafId = requestAnimationFrame(tick);
  }

  function computeRank(avgMs, acc, finalScore) {
    if (finalScore >= 4200 && acc >= 92 && avgMs <= 340) {
      return { badge: 'SSS · 十佬亲传', title: '天师府级别反应！' };
    }
    if (finalScore >= 3000 && acc >= 85 && avgMs <= 420) {
      return { badge: 'SS · 罗天大醮黑马', title: '见招拆招已成气候' };
    }
    if (finalScore >= 2000 && acc >= 75) {
      return { badge: 'S · 哪都通精英员工', title: '实战节奏很稳！' };
    }
    if (finalScore >= 1000) {
      return { badge: 'A · 异人界新秀', title: '已入门，还差一点火候' };
    }
    return { badge: 'B · 哪都通临时工', title: '先别急着冲排位，再练两局！' };
  }

  function findWeakness() {
    let worstKey = null;
    let worstCount = 0;
    for (const [k, v] of Object.entries(mistakeByType)) {
      if (v > worstCount) {
        worstCount = v;
        worstKey = k;
      }
    }
    if (!worstKey) return { short: '无明显短板', tip: '全程零失误或极稳，直接去天梯上分吧！' };
    const name = SIGNALS[worstKey].shortName;
    const tips = {
      red: `你在「红光险招」失误最多（${worstCount}次），记住红光绝对不能防，直接练「红蓝专项」把闪避刻进肌肉记忆！`,
      blue: `你在「蓝光平招」失误最多（${worstCount}次），蓝光起手极快克制普攻，看到蓝光第一时间按防御最稳！`,
      gold: `面对「对手龟防」失误了 ${worstCount} 次，别拿平招撞防御，贴身普攻直接破防投技！`,
      white: `面对「对手普攻」失误了 ${worstCount} 次，看到白光无特效普攻，果断按平招打断抢先手！`,
    };
    return { short: `${name}(${worstCount}错)`, tip: tips[worstKey] };
  }

  function finishSession() {
    running = false;
    clearTimeout(nextPromptTimer);
    cancelAnimationFrame(rafId);
    clearArenaState();

    const total = hits + misses;
    const acc = total ? Math.round((hits / total) * 100) : 0;
    const avgMs = reactionTimes.length
      ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
      : 0;
    const rank = computeRank(avgMs || 999, acc, score);
    const weak = findWeakness();

    const summary = {
      modeName: MODES[modeKey].name,
      score,
      avgMs,
      acc,
      perfects,
      maxCombo,
      rankBadge: rank.badge,
      rankTitle: rank.title,
      weakShort: weak.short,
      weakTip: weak.tip,
      date: new Date().toLocaleDateString('zh-CN'),
    };
    lastSummary = summary;
    const isNewBest = saveBest({ score, avgMs, acc });

    rankBadge.textContent = isNewBest && score > 0 ? `${rank.badge} · 新纪录!` : rank.badge;
    rankTitle.textContent = rank.title;
    diagnosisText.textContent = weak.tip;
    resScore.textContent = score;
    resAvgMs.textContent = avgMs ? `${avgMs} ms` : '--';
    resAcc.textContent = `${acc}%`;
    resPerfect.textContent = `${perfects} 次`;
    resMaxCombo.textContent = maxCombo;
    resWeak.textContent = weak.short;

    startView.classList.add('hidden');
    resultView.classList.remove('hidden');
    overlay.classList.add('visible');
    updateMetricsHUD(performance.now());
  }

  function startSession() {
    sfx.ensure();
    running = true;
    score = 0;
    combo = 0;
    maxCombo = 0;
    hits = 0;
    misses = 0;
    perfects = 0;
    reactionTimes = [];
    mistakeByType = { red: 0, blue: 0, gold: 0, white: 0 };
    stamina = 5;
    lives = MODES.endless.lives;
    sessionStartTs = performance.now();

    renderStamina();
    overlay.classList.remove('visible');
    updateMetricsHUD(sessionStartTs);
    scheduleNextPrompt(650);
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  // --- 国潮战绩海报生成（750x1120 PNG）---
  function exportPoster() {
    if (!lastSummary) return;
    const c = document.getElementById('posterCanvas');
    const g = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    // 背景渐变
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070b15');
    bg.addColorStop(0.5, '#0d1526');
    bg.addColorStop(1, '#090c14');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // 装饰红蓝光晕
    const redGlow = g.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, 280);
    redGlow.addColorStop(0, 'rgba(255,59,92,0.32)');
    redGlow.addColorStop(1, 'rgba(255,59,92,0)');
    g.fillStyle = redGlow;
    g.fillRect(0, 0, W, H);

    const blueGlow = g.createRadialGradient(W * 0.15, H * 0.82, 10, W * 0.15, H * 0.82, 300);
    blueGlow.addColorStop(0, 'rgba(56,189,248,0.28)');
    blueGlow.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = blueGlow;
    g.fillRect(0, 0, W, H);

    // 外框
    g.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    g.lineWidth = 3;
    roundRect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // 顶部标题
    g.fillStyle = '#fbbf24';
    g.font = 'bold 26px -apple-system, "PingFang SC", sans-serif';
    g.textAlign = 'center';
    g.fillText('异人之下 · 红蓝光博弈反应特训', W / 2, 108);

    g.fillStyle = '#94a3b8';
    g.font = '600 20px -apple-system, "PingFang SC", sans-serif';
    g.fillText(`${lastSummary.modeName}  |  ${lastSummary.date}`, W / 2, 146);

    // 段位勋章区
    g.fillStyle = 'rgba(251, 191, 36, 0.14)';
    g.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    g.lineWidth = 2;
    roundRect(g, 145, 190, W - 290, 56, 28);
    g.fill();
    g.stroke();

    g.fillStyle = '#fef3c7';
    g.font = '800 26px -apple-system, "PingFang SC", sans-serif';
    g.fillText(lastSummary.rankBadge, W / 2, 228);

    // 核心大数字：平均反应 ms
    g.fillStyle = '#f8fafc';
    g.font = '900 104px -apple-system, "SF Pro Display", sans-serif';
    g.fillText(lastSummary.avgMs ? `${lastSummary.avgMs} ms` : '-- ms', W / 2, 368);

    g.fillStyle = '#38bdf8';
    g.font = '700 26px -apple-system, "PingFang SC", sans-serif';
    g.fillText(lastSummary.rankTitle, W / 2, 418);

    // 数据卡片 2x2
    const stats = [
      { k: '实战总分', v: String(lastSummary.score), color: '#34d399' },
      { k: '拆招正确率', v: `${lastSummary.acc}%`, color: '#38bdf8' },
      { k: '极限精准拆招', v: `${lastSummary.perfects} 次`, color: '#fbbf24' },
      { k: '最高连击', v: `${lastSummary.maxCombo} 连`, color: '#ff3b5c' },
    ];
    const cardW = 300;
    const cardH = 128;
    const startX = 64;
    const startY = 472;
    const gap = 22;

    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);

      g.fillStyle = 'rgba(15, 23, 42, 0.88)';
      g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      g.lineWidth = 1.5;
      roundRect(g, x, y, cardW, cardH, 18);
      g.fill();
      g.stroke();

      g.fillStyle = '#94a3b8';
      g.font = '600 20px -apple-system, "PingFang SC", sans-serif';
      g.fillText(st.k, x + cardW / 2, y + 44);

      g.fillStyle = st.color;
      g.font = '800 42px -apple-system, "SF Pro Display", sans-serif';
      g.fillText(st.v, x + cardW / 2, y + 98);
    });

    // 弱项诊断框
    g.fillStyle = 'rgba(15, 23, 42, 0.88)';
    g.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    roundRect(g, 64, 774, W - 128, 178, 18);
    g.fill();
    g.stroke();

    g.fillStyle = '#fbbf24';
    g.font = '700 22px -apple-system, "PingFang SC", sans-serif';
    g.textAlign = 'left';
    g.fillText(`🎯 实战诊断（薄弱项：${lastSummary.weakShort}）`, 92, 822);

    g.fillStyle = '#e2e8f0';
    g.font = '500 22px -apple-system, "PingFang SC", sans-serif';
    wrapText(g, lastSummary.weakTip, 92, 864, W - 184, 34);

    // 底部口诀
    g.textAlign = 'center';
    g.fillStyle = '#64748b';
    g.font = '600 19px -apple-system, "PingFang SC", sans-serif';
    g.fillText('红光闪避 · 蓝光防御 · 龟防破防 · 普攻平招断', W / 2, 1020);

    g.fillStyle = '#475569';
    g.font = '500 17px -apple-system, "PingFang SC", sans-serif';
    g.fillText('异人之下实战反应特训器 · 你敢来测测多少毫秒吗？', W / 2, 1054);

    // 生成 DataURL 并在弹窗中展示（兼容 TapTap 客户端长按保存，同时支持点击下载）
    const dataUrl = c.toDataURL('image/png');
    lastPosterDataUrl = dataUrl;
    posterPreviewImg.src = dataUrl;
    posterModal.classList.remove('hidden');
    showToast('🖼️ 海报已生成，长按图片或点击按钮保存', 'perfect');
  }

  let lastPosterDataUrl = '';
  function triggerPosterDownload() {
    if (!lastPosterDataUrl || !lastSummary) return;
    try {
      const link = document.createElement('a');
      link.download = `异人之下反应战绩_${lastSummary.avgMs || 0}ms.png`;
      link.href = lastPosterDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('📥 已触发下载，若未弹出请直接长按上方图片保存', 'good');
    } catch {
      showToast('请直接长按上方战绩海报保存', 'good');
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    let line = '';
    let curY = y;
    for (const ch of text) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, curY);
        line = ch;
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, curY);
  }

  // --- 事件绑定 ---
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (running) {
        running = false;
        clearTimeout(nextPromptTimer);
        cancelAnimationFrame(rafId);
        clearArenaState();
      }
      modeKey = tab.dataset.mode;
      document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
      startView.classList.remove('hidden');
      resultView.classList.add('hidden');
      overlay.classList.add('visible');
      updateModeButtons();
    });
  });

  actionButtons.forEach((btn) => {
    const trigger = (e) => {
      e.preventDefault();
      handleAction(btn.dataset.action);
    };
    btn.addEventListener('pointerdown', trigger);
  });

  window.addEventListener('keydown', (e) => {
    if (!posterModal.classList.contains('hidden')) {
      if (e.key === 'Escape') posterModal.classList.add('hidden');
      return;
    }
    if (!guideModal.classList.contains('hidden')) {
      if (e.key === 'Escape') guideModal.classList.add('hidden');
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'm') {
      sfx.toggle();
      return;
    }
    if (!running && (k === ' ' || k === 'enter')) {
      e.preventDefault();
      startSession();
      return;
    }
    if (!running) return;

    if (k === '1' || k === 'a') handleAction('dodge');
    else if (k === '2' || k === 's') handleAction('block');
    else if ((k === '3' || k === 'd') && modeKey !== 'rb') handleAction('break');
    else if ((k === '4' || k === 'f') && modeKey !== 'rb') handleAction('skill');
  });

  startBtn.addEventListener('click', startSession);
  retryBtn.addEventListener('click', startSession);
  posterBtn.addEventListener('click', exportPoster);
  soundBtn.addEventListener('click', () => sfx.toggle());

  guideBtn.addEventListener('click', () => guideModal.classList.remove('hidden'));
  closeGuideBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
  guideModal.addEventListener('click', (e) => {
    if (e.target === guideModal) guideModal.classList.add('hidden');
  });

  closePosterBtn.addEventListener('click', () => posterModal.classList.add('hidden'));
  posterModal.addEventListener('click', (e) => {
    if (e.target === posterModal) posterModal.classList.add('hidden');
  });
  downloadPosterBtn.addEventListener('click', triggerPosterDownload);

  // 初始化
  renderStamina();
  updateModeButtons();
})();
