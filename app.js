(() => {
  'use strict';

  // --- 模块 1：红蓝光与五类招式克制速查数据 ---
  const SIGNALS = [
    {
      id: 'red',
      cls: 'red',
      title: '红光 · 险招',
      brief: '不可防御 · 破平招与格挡',
      best: '垫步闪避 / 极限闪避',
      avoid: '切忌按住防御（必被直接破防）',
      priority: '红光险招起手通常较慢，但判定优先级高于防御与蓝光平招。',
      tip: '看到红光出现第一时间交闪避；如果在攻击判定瞬间闪避，可触发「极限闪避」无敌并立刻返还 2 格体力，直接抓对手大后摇反打一套。',
    },
    {
      id: 'blue',
      cls: 'blue',
      title: '蓝光 · 平招',
      brief: '起手快 · 专门打断普通攻击',
      best: '稳健防御（格挡化解）',
      avoid: '切忌用普通攻击硬顶对拼',
      priority: '蓝光平招克制普通攻击，但会被常规防御稳稳挡下。',
      tip: '看到蓝光直接按防御最省体力；像诸葛青等具备防反机制的角色，甚至可以在防御后精准接反击抢回节奏。',
    },
    {
      id: 'gold',
      cls: 'gold',
      title: '对手持续防御',
      brief: '架势龟防 · 格挡普攻与平招',
      best: '贴身普通攻击触发破防投技',
      avoid: '切忌拿蓝光平招反复撞盾',
      priority: '普攻近身破防与红光险招均可瓦解对手的持续防御姿态。',
      tip: '对手死按防御不松手时，直接近身按普攻即可自动转化为投技破防，或者使用红光险招强行打穿其防守。',
    },
    {
      id: 'white',
      cls: 'white',
      title: '对手普通攻击',
      brief: '白光/无光 · 多段延续连击',
      best: '交蓝光平招强行打断抢先手',
      avoid: '切忌一被摸到就秒交强制脱出',
      priority: '蓝光平招与霸体身外身可直接打断对手的常规普攻起手。',
      tip: '普通攻击命中后具有段数延续性，不要盲目硬吃或乱交 3 格体力的脱出；看清距离直接用平招打断或防御找空隙。',
    },
    {
      id: 'ult',
      cls: 'purple',
      title: '对手满炁绝技',
      brief: '高优先级 · 强打断与爆发',
      best: '观察对方炁条，提前拉开或无敌帧规避',
      avoid: '切忌在对手满炁时交长后摇险招',
      priority: '绝技拥有极高判定优先级，可强行打断红光险招与蓝光平招。',
      tip: '时刻盯紧对手头像下方炁条：对手满炁且你刚交完强制脱出时最危险，应优先留 2 格体力走位拉扯。',
    },
  ];

  // --- 模块 2：10 秒对局角色对策库 ---
  const MATCHUPS = [
    {
      id: 'fengbaobao',
      name: '冯宝宝',
      role: '近身快攻 · 压轴高频',
      watchOut: [
        '普攻穿梭刺击极快，后段可衔接上撩追击与炁刃击飞，一不小心容易吃满整套。',
        '红光破防重斩贴脸压迫感强，残局追击能力极高。',
      ],
      counter: [
        '不要和冯宝宝无脑拼近身普攻，看到蓝光快斩优先防御化解。',
        '被连段时别第一帧乱交强制脱出，等她追击空档或墙角高伤节点再交，平时至少留 2 格体力防她红光重斩。',
        '可用王也、诸葛青等防反/拉扯型角色打乱她的近身节奏。',
      ],
    },
    {
      id: 'zhangchulan',
      name: '张楚岚',
      role: '迅雷游走 · 先锋高频',
      watchOut: [
        '开启阳雷经脉后垫步速度极快且体力有保底，频繁突进拉扯极易骗出你的技能。',
        '浮空连段衔接满炁绝技「小白长虫」爆发伤害很高。',
      ],
      counter: [
        '不要被他高速垫步晃晕乱丢长后摇技能，稳住中距离守株待兔。',
        '预判他突进蓝光平招按防御，看到红光突进立刻闪避抓后摇。',
        '他炁条快满时必须留好脱出或闪避体力，防止浮空后直接吃满大招。',
      ],
    },
    {
      id: 'wangye',
      name: '王也',
      role: '太极控场 · 首发磨血',
      watchOut: [
        '太极云手与风后奇门会大幅限制走位，专门诱骗对手急躁交出险招或闪避。',
        '作为 3V3 先锋消耗力极强，拖久了你的体力与血线都会吃亏。',
      ],
      counter: [
        '保持耐心不要盲目追击进他的控场圈，避免频繁垫步把体力按空。',
        '对手切防守姿态时果断近身普攻破防，不给他舒服拉扯的空间。',
        '必要时利用自带短暂霸体的身外身打断他的消耗循环。',
      ],
    },
    {
      id: 'zhugeqing',
      name: '诸葛青',
      role: '奇门防反 · 中坚核心',
      watchOut: [
        '防住普攻后能触发高容错防反/化解，无脑连按普攻非常容易正中下怀。',
        '巽字风场能把远距离对手拉回身前，绝技武侯奇门阵脚下持续灼烧。',
      ],
      counter: [
        '打诸葛青最忌讳一直按普攻撞他防反，多做停顿假动作骗出防守架势再用红光险招或破防投技。',
        '看到他展开奇门阵第一时间闪避离开阵法范围，不要在阵内硬拼。',
        '他主动交平招压进时反过来防御他的蓝光，把节奏夺回来。',
      ],
    },
    {
      id: 'xiahe',
      name: '夏禾',
      role: '魅影位移 · 范围压制',
      watchOut: [
        '大范围起手配合灵活位移，在中距离不断混合红光抓投与蓝光快攻打心理择。',
        '一旦逼出你的强制脱出，她的压起身连段滚雪球能力极强。',
      ],
      counter: [
        '留心她的红光魅影抓投，千万别死按防御不动，盯紧红光闪避。',
        '她位移技能放空时后摇明显，提前预留 2 格体力抓她落点反打。',
        '尽量保留强制脱出应对她的墙角压起身，别在场中轻微换血时交掉。',
      ],
    },
    {
      id: 'zhanglingyu',
      name: '张灵玉',
      role: '阴五雷 · 中远消耗',
      watchOut: [
        '中远距离阴五雷持续消耗非常烦人，容易逼出你的冲动突进。',
        '近身拉扯时有稳健的蓝光平招反制手段。',
      ],
      counter: [
        '别走直线冲脸吃满消耗，利用斜向走位/单次垫步接近，省着体力近身后再施压。',
        '逼近后留意他反手交蓝光平招，防御住即可贴身建立压制优势。',
      ],
    },
    {
      id: 'zhugemeng',
      name: '诸葛萌',
      role: '火流星 · 高频压起身',
      watchOut: [
        '进攻节奏极猛，拿到先手后火流星压起身极容易把新手按死在墙角。',
        '红光险招穿插在连段压制中，防守方一慌就会按错防御被破防。',
      ],
      counter: [
        '防守时沉住气看清红蓝光：蓝光稳防、红光必闪，抓她猛攻空档打极限闪避返 2 格体力。',
        '手里留一个低费霸体身外身专门在她压起身时强行解围断节奏。',
      ],
    },
    {
      id: 'xuefan',
      name: '薛幡',
      role: '尸气鬼火 · 持续干扰',
      watchOut: [
        '尸气与鬼火覆盖范围独特，容易让不熟悉判定的对手在追击中不断掉血。',
        '擅长作为先锋消耗主力血线、破坏心态。',
      ],
      counter: [
        '别被鬼火牵着鼻子绕圈跑空体力，看清技能冷却窗口果断贴身打近战压制。',
        '薛幡近身拼刀相对弱势，拉近距离后保持蓝光/破防压迫即可占据主动。',
      ],
    },
  ];

  // --- Tab 切换 ---
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = {
    matrix: document.getElementById('tab-matrix'),
    matchup: document.getElementById('tab-matchup'),
    stamina: document.getElementById('tab-stamina'),
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      Object.entries(panels).forEach(([k, el]) => el.classList.toggle('hidden', k !== target));
    });
  });

  // --- 渲染模块 1 ---
  const signalPicker = document.getElementById('signalPicker');
  const signalDetail = document.getElementById('signalDetail');
  let activeSigId = 'red';

  function renderSignals() {
    signalPicker.innerHTML = '';
    SIGNALS.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sig-btn ${s.cls}${s.id === activeSigId ? ' active' : ''}`;
      btn.innerHTML = `<strong>${s.title}</strong><span>${s.brief}</span>`;
      btn.addEventListener('click', () => {
        activeSigId = s.id;
        renderSignals();
      });
      signalPicker.appendChild(btn);
    });

    const cur = SIGNALS.find((s) => s.id === activeSigId) || SIGNALS[0];
    signalDetail.innerHTML = `
      <div class="detail-head">
        <h3>${cur.title}</h3>
        <span class="pill ${cur.cls}">${cur.brief}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-box good">
          <span>✅ 最优反制操作</span>
          <strong>${cur.best}</strong>
        </div>
        <div class="detail-box bad">
          <span>⛔ 常见误操作</span>
          <strong>${cur.avoid}</strong>
        </div>
      </div>
      <p class="detail-note"><strong>判定说明：</strong>${cur.priority}</p>
      <p class="detail-note"><strong>实战要点：</strong>${cur.tip}</p>
    `;
  }

  // --- 渲染模块 2 ---
  const charPicker = document.getElementById('charPicker');
  const matchupCard = document.getElementById('matchupCard');
  let activeCharId = 'fengbaobao';

  function renderMatchups() {
    charPicker.innerHTML = '';
    MATCHUPS.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `char-btn${m.id === activeCharId ? ' active' : ''}`;
      btn.textContent = m.name;
      btn.addEventListener('click', () => {
        activeCharId = m.id;
        renderMatchups();
      });
      charPicker.appendChild(btn);
    });

    const cur = MATCHUPS.find((m) => m.id === activeCharId) || MATCHUPS[0];
    matchupCard.innerHTML = `
      <div class="mu-head">
        <h3>对阵：${cur.name}</h3>
        <span class="mu-tag">${cur.role}</span>
      </div>
      <div class="mu-block danger">
        <h4>⚠️ 重点防备招式</h4>
        <ul>${cur.watchOut.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
      <div class="mu-block">
        <h4>🛡️ 针对破解与对策思路</h4>
        <ul>${cur.counter.map((x) => `<li>${x}</li>`).join('')}</ul>
      </div>
    `;
  }

  // --- 模块 3：5 格体力与脱出规划计算器 ---
  const OP_DEFS = {
    dash: { label: '垫步 / 常规闪避', delta: -1, need: 1 },
    cancel: { label: '强制取消连招后摇', delta: -1, need: 1 },
    perfect: { label: '极限闪避（无敌返体力）', delta: +2, need: 0 },
    escape: { label: '强制脱出（替身 · 12s CD）', delta: -3, need: 3, isEscape: true },
  };

  let initStamina = 5;
  let opList = [];

  const calcSlots = document.getElementById('calcSlots');
  const calcNum = document.getElementById('calcNum');
  const calcStatus = document.getElementById('calcStatus');
  const calcWarn = document.getElementById('calcWarn');
  const stepLog = document.getElementById('stepLog');
  const escapeCdNote = document.getElementById('escapeCdNote');

  function recomputeStamina() {
    let cur = initStamina;
    let escapeUsed = false;
    const rows = [];

    opList.forEach((opKey) => {
      const def = OP_DEFS[opKey];
      const before = cur;
      cur = Math.max(0, Math.min(5, cur + def.delta));
      if (def.isEscape) escapeUsed = true;
      const sign = def.delta > 0 ? `+${def.delta}` : String(def.delta);
      const warnTag = cur < 2 ? '（⚠️ 低于 2 格安全线）' : '';
      rows.push(`${def.label}（${sign}格）：${before} → <strong>${cur} 格</strong>${warnTag}`);
    });

    calcSlots.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('span');
      s.className = `slot${i < cur ? ' filled' : ''}${i < cur && cur <= 1 ? ' low' : ''}`;
      calcSlots.appendChild(s);
    }

    calcNum.textContent = `${cur} / 5 格`;
    if (cur >= 3) {
      calcStatus.textContent = '安全余量充足（可交强制脱出）';
      calcStatus.className = 'status-ok';
    } else if (cur === 2) {
      calcStatus.textContent = '处于 2 格应急安全线（不可交脱出）';
      calcStatus.className = 'status-ok';
    } else {
      calcStatus.textContent = '⚠️ 体力告急！极易被红光或压起身带走';
      calcStatus.className = 'status-low';
    }

    escapeCdNote.textContent = escapeUsed ? '强制脱出：已使用（进入 12 秒冷却）' : (cur >= 3 ? '强制脱出：可用（需 3 格）' : '强制脱出：体力不足 3 格');

    if (!rows.length) {
      stepLog.innerHTML = '<li>尚未添加操作步骤，点击上方按钮开始核算体力消耗。</li>';
    } else {
      stepLog.innerHTML = rows.map((r) => `<li>${r}</li>`).join('');
    }
    return { cur, escapeUsed };
  }

  document.querySelectorAll('#initStaminaBtns .num-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      initStamina = parseInt(btn.dataset.init, 10) || 5;
      document.querySelectorAll('#initStaminaBtns .num-btn').forEach((b) => b.classList.toggle('active', b === btn));
      opList = [];
      calcWarn.classList.add('hidden');
      recomputeStamina();
    });
  });

  document.querySelectorAll('.add-op-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.op;
      const def = OP_DEFS[key];
      const state = recomputeStamina();
      calcWarn.classList.add('hidden');

      if (def.isEscape && state.escapeUsed) {
        calcWarn.textContent = '⚠️ 强制脱出处于 12 秒冷却中，短时间内无法连续施放。';
        calcWarn.classList.remove('hidden');
        return;
      }
      if (state.cur < def.need) {
        calcWarn.textContent = `⚠️ 当前剩余体力仅 ${state.cur} 格，不足以执行「${def.label}」（需 ${def.need} 格）。`;
        calcWarn.classList.remove('hidden');
        return;
      }
      opList.push(key);
      recomputeStamina();
    });
  });

  document.getElementById('resetCalcBtn').addEventListener('click', () => {
    opList = [];
    calcWarn.classList.add('hidden');
    recomputeStamina();
  });

  // 初始化
  renderSignals();
  renderMatchups();
  recomputeStamina();
})();
