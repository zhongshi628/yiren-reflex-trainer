(() => {
  'use strict';

  // --- 安全本地存储 ---
  const mem = Object.create(null);
  function safeGet(k) {
    try {
      const v = window.localStorage.getItem(k);
      return v !== null ? v : (k in mem ? mem[k] : null);
    } catch {
      return k in mem ? mem[k] : null;
    }
  }
  function safeSet(k, v) {
    mem[k] = String(v);
    try { window.localStorage.setItem(k, String(v)); } catch {}
  }

  // --- 游戏真实右手键位图标（1:1 复刻游戏 HUD） ---
  const KEY_ICONS = {
    atk: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 11V6a1.5 1.5 0 0 1 3 0v4h1V5.5a1.5 1.5 0 0 1 3 0V10h1V7a1.5 1.5 0 0 1 3 0v7.5c0 3.6-2.5 6-6 6H12c-3 0-5.5-2.1-6-5l-.8-4.5A1.5 1.5 0 0 1 8 10l1 1z"/></svg>',
    block: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M9 10l3-1 4 2-2 4m-5-5v5l-2 5m5-5l3 5"/></svg>',
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="5" r="2"/><path d="M6 12l5-3 4 2 4-2M11 9l-2 5 5 5m-5-5l-4 4"/></svg>',
    s1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 15c3-5 8-8 14-8"/><path d="M7 18c3-3 7-5 12-5"/><path d="M13 5l5 2-2 5"/></svg>',
    s2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 17L19 6l-2 7-13 4z"/><path d="M4 12h6"/></svg>',
    escape: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="14" cy="5" r="2"/><path d="M8 10l5-1 3 3-3 4 2 4M10 14l-4 5"/></svg>',
    ult: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7" stroke-dasharray="16 6"/><path d="M8 16L16 8"/></svg>',
    secret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12,4 20,19 4,19"/><path d="M12 10l4 9"/></svg>',
    aid1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M7 11h10M9 15h6M11 19h2"/></svg>',
    aid2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="6" r="2.2"/><path d="M8 19v-7l4-2 4 2v7"/><path d="M18 9c1.5 1.5 1.5 4.5 0 6"/></svg>',
    aid3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16 5c-4 0-7 2-7 4.5S13 13 15 15s-1 4-6 4"/><circle cx="15" cy="6" r="1" fill="currentColor"/></svg>',
  };

  // 三套键位方案坐标（百分比，1:1 对照用户上传的游戏真实键位图）
  const PAD_LAYOUTS = {
    default: {
      tip: '原版默认二指键位：右手大拇指以「普攻」为圆心向左上/上方辐射按防御、闪避与技能；顶部 3 格为身外身槽位。新手最易在紧张时把「强制脱出」和「二技能」误按。',
      keys: [
        { id: 'aid1', label: '身外身1', x: 46, y: 14, size: 46, cls: 'square' },
        { id: 'aid2', label: '身外身2', x: 64, y: 14, size: 46, cls: 'square' },
        { id: 'aid3', label: '身外身3', x: 82, y: 14, size: 46, cls: 'square' },
        { id: 's1', label: '平招/一技', x: 18, y: 38, size: 54 },
        { id: 's2', label: '险招/二技', x: 38, y: 40, size: 58 },
        { id: 'escape', label: '强制脱出', x: 60, y: 37, size: 58 },
        { id: 'ult', label: '满炁绝技', x: 82, y: 42, size: 58 },
        { id: 'dash', label: '垫步闪避', x: 25, y: 63, size: 56 },
        { id: 'block', label: '防御架势', x: 23, y: 84, size: 52 },
        { id: 'atk', label: '普攻', x: 56, y: 73, size: 96, cls: 'atk' },
        { id: 'secret', label: '秘技/变招', x: 85, y: 70, size: 52, cls: 'square' },
      ],
    },
    three: {
      tip: '进阶三指防误触方案（虚线蓝框为建议挪动键位）：将「防御架势」与「垫步闪避」拉宽间距，并把「强制脱出」移至左上食指区，彻底杜绝挨打时右手大拇指误触秒交 3 格体力！',
      keys: [
        { id: 'escape', label: '脱出(食指)', x: 14, y: 18, size: 56, cls: 'moved-key' },
        { id: 'aid1', label: '身外身1', x: 48, y: 14, size: 44, cls: 'square' },
        { id: 'aid2', label: '身外身2', x: 65, y: 14, size: 44, cls: 'square' },
        { id: 'aid3', label: '身外身3', x: 82, y: 14, size: 44, cls: 'square' },
        { id: 's1', label: '平招/一技', x: 28, y: 39, size: 54 },
        { id: 's2', label: '险招/二技', x: 48, y: 39, size: 58 },
        { id: 'ult', label: '满炁绝技', x: 82, y: 40, size: 58 },
        { id: 'dash', label: '垫步闪避', x: 25, y: 62, size: 60, cls: 'moved-key' },
        { id: 'block', label: '防御架势', x: 19, y: 85, size: 56, cls: 'moved-key' },
        { id: 'atk', label: '普攻', x: 57, y: 73, size: 96, cls: 'atk' },
        { id: 'secret', label: '秘技/变招', x: 85, y: 70, size: 52, cls: 'square' },
      ],
    },
    escape: {
      tip: '二指防误按脱出优化：如果你习惯纯二指操作，建议把「强制脱出」缩小并向上外移到最右上角远离二技能，同时把「垫步闪避」略微放大，提升应对红光险招时的极限闪成功率。',
      keys: [
        { id: 'aid1', label: '身外身1', x: 38, y: 14, size: 44, cls: 'square' },
        { id: 'aid2', label: '身外身2', x: 55, y: 14, size: 44, cls: 'square' },
        { id: 'aid3', label: '身外身3', x: 72, y: 14, size: 44, cls: 'square' },
        { id: 'escape', label: '脱出(防误)', x: 89, y: 17, size: 48, cls: 'moved-key' },
        { id: 's1', label: '平招/一技', x: 20, y: 38, size: 54 },
        { id: 's2', label: '险招/二技', x: 42, y: 38, size: 58 },
        { id: 'ult', label: '满炁绝技', x: 78, y: 42, size: 58 },
        { id: 'dash', label: '闪避(放大)', x: 24, y: 62, size: 64, cls: 'moved-key' },
        { id: 'block', label: '防御架势', x: 23, y: 85, size: 52 },
        { id: 'atk', label: '普攻', x: 56, y: 73, size: 96, cls: 'atk' },
        { id: 'secret', label: '秘技/变招', x: 85, y: 70, size: 52, cls: 'square' },
      ],
    },
  };

  // --- 10 位热门异人完整资料（连招图解 + 对策卡 + 3V3 定位合一） ---
  const CHARS = [
    {
      id: 'baobao', name: '冯宝宝', role: '压轴 / 先锋 · 近身快攻', buff: '菜刀强化 · 连段压制',
      teamTip: '推荐身外身：爆发补伤型 / 霸体反打型',
      matchup: {
        danger: '起手极快、压起身节奏紧凑，抓到后摇就会连续踢飞滚雪球。',
        counter: '保持中距离不给贴脸起手；看到红光突进第一时间交垫步闪避；手里至少留 2 颗金菱形体力防压起身，别急着秒交脱出。',
        aid: '霸体反打 / 瞬间拉距型身外身',
      },
      combos: [
        {
          name: '新手稳连',
          steps: [
            { key: 's1', title: '平招起手', stamina: 5, qi: 35, detail: '用一技能平招抢先手打断对手普攻，确认命中后再接后续连段。' },
            { key: 'atk', title: '普攻 ×3', stamina: 5, qi: 55, detail: '贴身打出三段普攻稳定积攒金色炁条，注意看对手是否交强制脱出。' },
            { key: 's2', title: '二技险招收尾', stamina: 5, qi: 72, detail: '接红光险招打出击飞倒地，保留全部 5 颗金菱形体力压对手起身。' },
          ],
        },
        {
          name: '闪避取消连',
          steps: [
            { key: 'atk', title: '普攻破防', stamina: 5, qi: 40, detail: '对面龟缩防御时近身普攻破防投技起手。' },
            { key: 's1', title: '一技追击', stamina: 5, qi: 58, detail: '顺势接一技能把对手浮空拉高。' },
            { key: 'dash', title: '垫步取消(-1)', stamina: 4, qi: 62, detail: '消耗 1 颗金菱形体力垫步取消收招后摇，紧贴身位。' },
            { key: 's2', title: '险招爆发', stamina: 4, qi: 84, detail: '打满浮空伤害，仍保留 4 颗体力处于绝对安全线以上。' },
          ],
        },
        {
          name: '满炁斩杀',
          steps: [
            { key: 'aid1', title: '身外身控场', stamina: 5, qi: 90, detail: '释放先手控场身外身封锁走位或逼出对面替身。' },
            { key: 's1', title: '平招贴身', stamina: 5, qi: 100, detail: '确认对手无脱出冷却后迅速近身打满金色炁条。' },
            { key: 'ult', title: '满炁绝技收割', stamina: 5, qi: 100, detail: '直接接满炁绝技终结残局，高优先级强打断。' },
          ],
        },
      ],
    },
    {
      id: 'chulan', name: '张楚岚', role: '先锋 / 中坚 · 雷法机动', buff: '金光护体 · 阳五雷',
      teamTip: '推荐身外身：先手控场型 / 回炁续航型',
      matchup: {
        danger: '中近距离机动性强，善用金光与雷法骗防御再偷红光险招。',
        counter: '蓝光平招突进时稳健按住防御格挡；不要在他开金光/架势阶段交出长后摇技能，等收招瞬间用平招反打。',
        aid: '控场打断 / 远程牵制型身外身',
      },
      combos: [
        {
          name: '新手稳连',
          steps: [
            { key: 'dash', title: '垫步拉近(-1)', stamina: 4, qi: 30, detail: '耗 1 颗体力快速切入中近距离，骗出对手空招。' },
            { key: 's1', title: '一技平招打断', stamina: 4, qi: 50, detail: '抓对手普攻或后摇直接打断起手。' },
            { key: 'atk', title: '普攻 ×4', stamina: 4, qi: 72, detail: '稳定连击攒炁，收尾保持 4 颗体力随时防反。' },
          ],
        },
        {
          name: '骗防破盾',
          steps: [
            { key: 's1', title: '一技试探', stamina: 5, qi: 40, detail: '诱导对手进入持续防御状态。' },
            { key: 's2', title: '红光险招破防', stamina: 5, qi: 65, detail: '直接亮红光险招击碎对手格挡架势。' },
            { key: 'secret', title: '秘技衔接', stamina: 5, qi: 82, detail: '顺势衔接变招扩大血量优势。' },
          ],
        },
        {
          name: '满炁收割',
          steps: [
            { key: 's2', title: '险招起手', stamina: 5, qi: 88, detail: '抓住对手无体力空档先手命中。' },
            { key: 'dash', title: '垫步贴脸(-1)', stamina: 4, qi: 96, detail: '耗 1 颗菱形拉近距离防止绝技落空。' },
            { key: 'ult', title: '满炁绝技', stamina: 4, qi: 100, detail: '高伤害终结收尾。' },
          ],
        },
      ],
    },
    {
      id: 'wangye', name: '王也', role: '中坚 / 压轴 · 奇门控场', buff: '风后奇门 · 阵法切换',
      teamTip: '推荐身外身：阵地增幅型 / 霸体防突脸',
      matchup: {
        danger: '极擅长风后奇门阵法拉扯与防反，急躁直线突脸极易踩坑。',
        counter: '切忌在阵法范围内盲目连点普攻；多用假动作走位逼出他的防御/反手技，再用红光险招或侧向垫步绕背抓后摇。',
        aid: '远程破阵 / 强位移突进型身外身',
      },
      combos: [
        {
          name: '新手稳连',
          steps: [
            { key: 'block', title: '防御架势抓反', stamina: 5, qi: 35, detail: '稳健格挡对手蓝光平招，逼出对手收招硬直。' },
            { key: 's1', title: '一技反击', stamina: 5, qi: 55, detail: '趁硬直瞬间用一技能起手控场。' },
            { key: 'atk', title: '普攻 ×3 + 二技', stamina: 5, qi: 78, detail: '补足连段伤害并顺手拉开安全身位。' },
          ],
        },
        {
          name: '奇门压制',
          steps: [
            { key: 'secret', title: '奇门变招起阵', stamina: 5, qi: 45, detail: '先手展开阵法限制对手垫步路线。' },
            { key: 's2', title: '红光险招逼闪', stamina: 5, qi: 68, detail: '消耗对手金菱形体力，压缩其防御空间。' },
            { key: 'dash', title: '侧向垫步(-1)', stamina: 4, qi: 75, detail: '耗 1 颗体力微调身位，保持中距离统治力。' },
          ],
        },
        {
          name: '满炁终结',
          steps: [
            { key: 'aid1', title: '身外身封位', stamina: 5, qi: 90, detail: '配合控场身外身锁死对手闪避方向。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '稳稳吃满大招伤害，不给翻盘机会。' },
          ],
        },
      ],
    },
    {
      id: 'zhugeqing', name: '诸葛青', role: '中坚 / 先锋 · 武侯奇门', buff: '术法切换 · 远程消耗',
      teamTip: '推荐身外身：反突脸控场 / 回炁增益',
      matchup: {
        danger: '远程术法压场强，持续消耗对手血量与体力。',
        counter: '保留 2~3 颗体力斜向垫步近身，不要直线硬吃远程技能；贴身后他脱身手段有限，果断持续施压逼出 3 格脱出。',
        aid: '突进追击 / 霸体抗消耗型身外身',
      },
      combos: [
        {
          name: '远程拉扯连',
          steps: [
            { key: 's1', title: '一技远程摸奖', stamina: 5, qi: 35, detail: '中远距离试探起手，打断对手直线冲刺。' },
            { key: 'secret', title: '术法变招衔接', stamina: 5, qi: 58, detail: '命中后立刻接变招压制起身空间。' },
            { key: 'dash', title: '后撤垫步(-1)', stamina: 4, qi: 65, detail: '耗 1 颗菱形迅速拉回安全距离，绝不恋战。' },
          ],
        },
        {
          name: '防突脸反打',
          steps: [
            { key: 'block', title: '格挡突进', stamina: 5, qi: 45, detail: '预判近战角色蓝光突进稳健防住。' },
            { key: 's2', title: '二技红光击退', stamina: 5, qi: 70, detail: '直接打出红光险招推开身位并反拿节奏。' },
            { key: 'ult', title: '满炁清场', stamina: 5, qi: 100, detail: '满炁时配合击飞顺势带走。' },
          ],
        },
        {
          name: '满炁斩杀',
          steps: [
            { key: 's1', title: '一技起手', stamina: 5, qi: 88, detail: '确认打中无霸体目标。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '无缝衔接绝技锁定胜局。' },
          ],
        },
      ],
    },
    {
      id: 'lingyu', name: '张灵玉', role: '先锋 / 中坚 · 阴五雷控场', buff: '北境苍潭 · 中远消耗',
      teamTip: '推荐身外身：控场拉扯型 / 回炁续航型',
      matchup: {
        danger: '中距离阴五雷覆盖范围大，容易限制走位并缓慢磨血。',
        counter: '看好地面水脏雷前摇侧闪绕开，切忌踩在技能持续区里硬拼；逼近身位后用蓝光平招打断其施法节奏。',
        aid: '快速近身 / 净化脱控型身外身',
      },
      combos: [
        {
          name: '中距稳连',
          steps: [
            { key: 's1', title: '一技中距控场', stamina: 5, qi: 38, detail: '卡好中距离起手压制，不给短手近身机会。' },
            { key: 's2', title: '二技险招补伤', stamina: 5, qi: 62, detail: '逼迫对手交闪耗体力，命中即赚大血量。' },
            { key: 'atk', title: '普攻收尾攒炁', stamina: 5, qi: 78, detail: '快速补两下普攻后撤步拉开。' },
          ],
        },
        {
          name: '反手连段',
          steps: [
            { key: 'dash', title: '极限闪避(+2)', stamina: 5, qi: 55, detail: '卡对手险招判定瞬间极限闪避，无敌反身并回满体力。' },
            { key: 's1', title: '一技接管节奏', stamina: 5, qi: 76, detail: '抓大后摇稳稳打满控制。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '顺势交绝技扩大分差。' },
          ],
        },
        {
          name: '满炁斩杀',
          steps: [
            { key: 'aid1', title: '身外身先手', stamina: 5, qi: 92, detail: '身外身限制对手垫步路线。' },
            { key: 'ult', title: '绝技收尾', stamina: 5, qi: 100, detail: '高覆盖范围终结残血。' },
          ],
        },
      ],
    },
    {
      id: 'xiahe', name: '夏禾', role: '压轴 / 先锋 · 灵活魅惑', buff: '息肌魅影 · 高机动突袭',
      teamTip: '推荐身外身：先手控场型 / 斩杀补伤型',
      matchup: {
        danger: '身法灵活、位移欺骗性强，抓心理空档打节奏差。',
        counter: '不要追着她的假位移乱交闪避耗光体力；原地稳健防御等她近身出平招，防住立刻反抓。',
        aid: '范围控场 / 反打霸体型身外身',
      },
      combos: [
        {
          name: '灵活起手连',
          steps: [
            { key: 'dash', title: '垫步骗招(-1)', stamina: 4, qi: 32, detail: '利用灵活身位诱骗对手先手交技能。' },
            { key: 's1', title: '一技切入', stamina: 4, qi: 56, detail: '对手落空瞬间贴脸连击。' },
            { key: 'atk', title: '普攻 ×3 + 二技', stamina: 4, qi: 80, detail: '打完一套快速脱身，留足 4 颗金菱形体力。' },
          ],
        },
        {
          name: '骗脱出连',
          steps: [
            { key: 's1', title: '平招压迫', stamina: 5, qi: 45, detail: '起手先打两段试探对手是否秒交强制脱出。' },
            { key: 'block', title: '瞬防接反', stamina: 5, qi: 55, detail: '防住对手替身后的反击瞬间。' },
            { key: 's2', title: '二技红光反抓', stamina: 5, qi: 82, detail: '对手已进 12 秒脱出冷却，放心打满整套输出。' },
          ],
        },
        {
          name: '残局满炁',
          steps: [
            { key: 's2', title: '险招突袭', stamina: 5, qi: 90, detail: '直接破防起手。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '残局一锤定音。' },
          ],
        },
      ],
    },
    {
      id: 'zhugemeng', name: '诸葛萌', role: '先锋 · 极速快攻', buff: '高速连击 · 压节奏',
      teamTip: '推荐身外身：先手抢攻型 / 续航回体',
      matchup: {
        danger: '出招频率极高，连续压迫感强，容易打乱新手防御节奏。',
        counter: '蓝光连段期间稳住防御别乱点普攻，抓她收尾险招红光交极限闪避（返 +2 格体力）即可一举反客为主。',
        aid: '霸体打断 / 护盾反击型身外身',
      },
      combos: [
        {
          name: '高速压制连',
          steps: [
            { key: 's1', title: '极速一技抢攻', stamina: 5, qi: 36, detail: '开局直接抢占先手压进身位。' },
            { key: 'atk', title: '多段普攻', stamina: 5, qi: 60, detail: '高速连击快速推高金色炁条。' },
            { key: 'dash', title: '垫步追击(-1)', stamina: 4, qi: 66, detail: '消耗 1 颗菱形粘住起身位置。' },
            { key: 's2', title: '险招终结', stamina: 4, qi: 86, detail: '逼迫对手交出强制脱出。' },
          ],
        },
        {
          name: '稳健拆防',
          steps: [
            { key: 'atk', title: '近身破防投', stamina: 5, qi: 42, detail: '专治一直按着防御不松手的对手。' },
            { key: 's1', title: '平招续连', stamina: 5, qi: 66, detail: '破防后立刻衔接一技能打足伤害。' },
          ],
        },
        {
          name: '满炁强杀',
          steps: [
            { key: 's1', title: '平招确认', stamina: 5, qi: 92, detail: '先手确认命中不空大。' },
            { key: 'ult', title: '绝技爆发', stamina: 5, qi: 100, detail: '直接满炁斩杀。' },
          ],
        },
      ],
    },
    {
      id: 'linglong', name: '陆玲珑', role: '中坚 / 先锋 · 全真敏捷', buff: '灵动连招 · 均衡全面',
      teamTip: '推荐身外身：控场辅助 / 爆发补伤',
      matchup: {
        danger: '招式衔接顺畅、中近距离均衡，失误率低。',
        counter: '拼基本功博弈：蓝光按防、红光交闪，重点算清她的 5 格体力余量，在她连续垫步剩 1 格体力时用红光强压。',
        aid: '控场打断 / 回炁型身外身',
      },
      combos: [
        {
          name: '新手稳连',
          steps: [
            { key: 's1', title: '一技起手', stamina: 5, qi: 38, detail: '出手干净利落，适合新手稳定打中。' },
            { key: 'atk', title: '普攻 ×3', stamina: 5, qi: 58, detail: '节奏均衡不易掉连。' },
            { key: 's2', title: '二技收尾', stamina: 5, qi: 76, detail: '留满 5 颗金菱形体力进入下一轮博弈。' },
          ],
        },
        {
          name: '防反套路',
          steps: [
            { key: 'block', title: '稳健防御', stamina: 5, qi: 40, detail: '格挡蓝光平招后不贪多。' },
            { key: 's1', title: '反手一技', stamina: 5, qi: 65, detail: '精准惩罚对手收招硬直。' },
            { key: 'secret', title: '变招补伤', stamina: 5, qi: 82, detail: '把伤害打足同时控制身位。' },
          ],
        },
        {
          name: '满炁收割',
          steps: [
            { key: 's2', title: '险招击飞', stamina: 5, qi: 90, detail: '破防并浮空对手。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '稳定接大收割残血。' },
          ],
        },
      ],
    },
    {
      id: 'shayan', name: '风莎燕', role: '先锋 / 压轴 · 缩地突袭', buff: '空间瞬移 · 奇袭破防',
      teamTip: '推荐身外身：爆发斩杀 / 先手控场',
      matchup: {
        danger: '空间瞬移突袭防不胜防，经常突然绕到身后出招。',
        counter: '看到起手空间闪烁不要傻站原地蓄力，立刻侧向垫步拉出身位差；留至少 2 颗体力专门应对她的绕后红光。',
        aid: '周身霸体反打型身外身',
      },
      combos: [
        {
          name: '缩地奇袭连',
          steps: [
            { key: 's2', title: '缩地险招切入', stamina: 5, qi: 40, detail: '利用空间突袭打对手措手不及。' },
            { key: 'atk', title: '背后普攻 ×3', stamina: 5, qi: 64, detail: '绕后打满伤害并快速攒炁。' },
            { key: 'dash', title: '闪避脱战(-1)', stamina: 4, qi: 70, detail: '打完立刻拉出安全距离，防对手反手脱出。' },
          ],
        },
        {
          name: '取消追击连',
          steps: [
            { key: 's1', title: '一技命中', stamina: 5, qi: 46, detail: '平招打断对手普攻起手。' },
            { key: 'dash', title: '垫步取消(-1)', stamina: 4, qi: 54, detail: '耗 1 颗体力无缝追击。' },
            { key: 's2', title: '险招重击', stamina: 4, qi: 80, detail: '打出高爆发压低血线。' },
          ],
        },
        {
          name: '满炁偷袭',
          steps: [
            { key: 'aid1', title: '身外身掩护', stamina: 5, qi: 92, detail: '掩护自身空间切入路线。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '突然爆发直接带走。' },
          ],
        },
      ],
    },
    {
      id: 'balun', name: '巴伦', role: '压轴 / 中坚 · 格斗反制', buff: '六库仙贼 · 硬派反打',
      teamTip: '推荐身外身：霸体硬刚 / 续航恢复型',
      matchup: {
        danger: '近身缠斗与反打能力极强，越拖到残局越难处理。',
        counter: '不要和他贴身拼换血，尽量用中远消耗或打完一套立刻撤步；时刻留意他的脱出冷却和满炁状态。',
        aid: '远程消耗 / 拉距脱战型身外身',
      },
      combos: [
        {
          name: '硬派稳连',
          steps: [
            { key: 'block', title: '稳健格挡', stamina: 5, qi: 36, detail: '吃下对手平招后不急躁，等待硬直窗口。' },
            { key: 'atk', title: '近身破防连击', stamina: 5, qi: 60, detail: '反手抢攻压制对手呼吸空间。' },
            { key: 's2', title: '红光重击收尾', stamina: 5, qi: 82, detail: '重创对手同时保持满体力威慑。' },
          ],
        },
        {
          name: '残血反杀',
          steps: [
            { key: 'escape', title: '看准交脱出(-3)', stamina: 2, qi: 72, detail: '等对手关键衔接技再交强制脱出（耗 3 颗菱形、进 12 秒 CD），切忌挨打第一帧秒交！' },
            { key: 'dash', title: '极限闪避(+2)', stamina: 4, qi: 86, detail: '起身反博极限闪避瞬间补回 2 颗金菱形体力！' },
            { key: 'ult', title: '满炁绝技翻盘', stamina: 4, qi: 100, detail: '趁对手收招硬直满炁绝杀。' },
          ],
        },
        {
          name: '满炁强攻',
          steps: [
            { key: 's1', title: '平招压进', stamina: 5, qi: 92, detail: '先手确认命中。' },
            { key: 'ult', title: '满炁绝技', stamina: 5, qi: 100, detail: '压轴一击终结比赛。' },
          ],
        },
      ],
    },
  ];

  // --- 模块 2：红蓝光招式克制判定数据 ---
  const SIGNALS = [
    {
      id: 'red', cls: 'red', title: '红光 · 险招', sub: '不可防御 · 破平招与架势',
      good: '垫步闪避 / 极限闪避（返 +2 格体力）',
      bad: '切忌按住防御（会被直接破防吃满连）',
      tip: '看到红光立刻交闪避；若在攻击判定瞬间触发极限闪避，不仅无敌还能白嫖返还 2 颗金菱形体力直接反打。',
    },
    {
      id: 'blue', cls: 'blue', title: '蓝光 · 平招', sub: '起手快 · 专门打断普通攻击',
      good: '稳健按住防御格挡，防完反打',
      bad: '切忌用普通攻击硬拼（必定被断）',
      tip: '对手亮蓝光冲脸时按住防御最稳；格挡结束后立刻抓对手收招硬直反手起手。',
    },
    {
      id: 'guard', cls: 'gold', title: '对手持续防御', sub: '架势龟防 · 格挡普攻与平招',
      good: '近身普攻破防投技 / 红光险招',
      bad: '别拿蓝光平招反复撞盾白送节奏',
      tip: '对手死按防御不放时，直接贴脸破防投或亮红光险招击碎防御架势。',
    },
    {
      id: 'normal', cls: 'slate', title: '普通攻击', sub: '白光/无光 · 多段连击攒炁',
      good: '蓝光平招直接打断压制',
      bad: '别刚挨一下普攻就秒交 3 格强制脱出',
      tip: '挨到普攻先看清对手后续动作，把 3 格体力和 12 秒 CD 的强制脱出留在关键高伤连段。',
    },
    {
      id: 'ult', cls: 'amber', title: '满炁绝技', sub: '高优先级 · 残局爆发收割',
      good: '提前留 2 颗体力拉开或无敌帧规避',
      bad: '忌在对手满炁时硬拼长后摇大招',
      tip: '时刻盯紧对手金色炁条，对手快满炁时放慢进攻节奏，防止换招吃大亏。',
    },
  ];

  // --- 模块 4：3V3 模板与身外身 4 点费用库 ---
  const PRESETS = [
    { name: '新手零门槛稳分队', desc: '张楚岚 + 张灵玉 + 冯宝宝', team: ['chulan', 'lingyu', 'baobao'], aids: ['a_ctrl', 'a_armor'] },
    { name: '奇门拉扯控场队', desc: '王也 + 诸葛青 + 陆玲珑', team: ['wangye', 'zhugeqing', 'linglong'], aids: ['a_zone', 'a_qi', 'a_dash'] },
    { name: '极速快攻压制队', desc: '诸葛萌 + 风莎燕 + 冯宝宝', team: ['zhugemeng', 'shayan', 'baobao'], aids: ['a_burst', 'a_ctrl'] },
    { name: '反打心态破坏队', desc: '夏禾 + 王也 + 巴伦', team: ['xiahe', 'wangye', 'balun'], aids: ['a_armor', 'a_qi', 'a_dash'] },
  ];

  const AIDS = [
    { id: 'a_ctrl', name: '先手控场身外身', cost: 2, type: '控场', desc: '封锁走位 / 逼出对手强制脱出' },
    { id: 'a_armor', name: '霸体反打身外身', cost: 2, type: '反打', desc: '防快攻贴脸，反抢进攻节奏' },
    { id: 'a_burst', name: '残局爆发身外身', cost: 2, type: '爆发', desc: '压轴收割补伤，提高斩杀线' },
    { id: 'a_zone', name: '阵地拉扯身外身', cost: 2, type: '消耗', desc: '中远距离压场，限制直线突进' },
    { id: 'a_qi', name: '回炁续航身外身', cost: 1, type: '续航', desc: '加快金色炁条积攒，提速绝技' },
    { id: 'a_dash', name: '位移拉距身外身', cost: 1, type: '机动', desc: '灵活调整身位，省下金菱形体力' },
    { id: 'a_guard', name: '护盾容错身外身', cost: 1, type: '防御', desc: '缓解被压起身压力，提升容错' },
  ];

  // --- 全局状态 ---
  let comboCharId = 'baobao';
  let comboRouteIdx = 0;
  let comboStepIdx = 0;
  let activeLayout = 'default';

  let activeSignalId = 'red';
  let matchupCharId = 'baobao';

  let staminaInit = 5;
  let staminaOps = []; // [{ type, label, delta, after, cd }]

  let teamSlots = ['chulan', 'lingyu', 'baobao'];
  let selectedAids = new Set(['a_ctrl', 'a_armor']);

  try {
    const savedTeam = JSON.parse(safeGet('yiren_v2_team') || 'null');
    if (Array.isArray(savedTeam) && savedTeam.length === 3) teamSlots = savedTeam;
    const savedAids = JSON.parse(safeGet('yiren_v2_aids') || 'null');
    if (Array.isArray(savedAids)) selectedAids = new Set(savedAids);
  } catch {}

  function saveTeamState() {
    safeSet('yiren_v2_team', JSON.stringify(teamSlots));
    safeSet('yiren_v2_aids', JSON.stringify(Array.from(selectedAids)));
  }

  // --- 主 Tab 切换 ---
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const panels = {
    combo: document.getElementById('tab-combo'),
    counter: document.getElementById('tab-counter'),
    stamina: document.getElementById('tab-stamina'),
    team: document.getElementById('tab-team'),
  };
  tabBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const t = b.dataset.tab;
      tabBtns.forEach((x) => x.classList.toggle('active', x === b));
      Object.entries(panels).forEach(([k, el]) => el.classList.toggle('hidden', k !== t));
    });
  });

  // --- 通用：渲染 5 颗金菱形体力 ---
  function renderDiamonds(container, count) {
    container.innerHTML = '';
    const isLow = count <= 1;
    for (let i = 0; i < 5; i++) {
      const d = document.createElement('span');
      if (i < count) d.className = isLow ? 'diamond warn' : 'diamond';
      else d.className = 'diamond empty';
      container.appendChild(d);
    }
  }

  // --- 模块 1：真实键位连招图解 ---
  const comboCharGrid = document.getElementById('comboCharGrid');
  const comboRouteTabs = document.getElementById('comboRouteTabs');
  const comboStepStrip = document.getElementById('comboStepStrip');
  const comboStepExplain = document.getElementById('comboStepExplain');
  const hudPadStage = document.getElementById('hudPadStage');
  const layoutTip = document.getElementById('layoutTip');

  function getComboChar() {
    return CHARS.find((c) => c.id === comboCharId) || CHARS[0];
  }

  function renderComboModule() {
    const ch = getComboChar();
    document.getElementById('comboRoleTag').textContent = ch.role;

    comboCharGrid.innerHTML = '';
    CHARS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `char-btn${c.id === comboCharId ? ' active' : ''}`;
      btn.textContent = c.name;
      btn.addEventListener('click', () => {
        comboCharId = c.id;
        comboRouteIdx = 0;
        comboStepIdx = 0;
        renderComboModule();
      });
      comboCharGrid.appendChild(btn);
    });

    const route = ch.combos[comboRouteIdx] || ch.combos[0];
    if (comboStepIdx >= route.steps.length) comboStepIdx = 0;
    const step = route.steps[comboStepIdx];

    comboRouteTabs.innerHTML = '';
    ch.combos.forEach((rt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `route-btn${idx === comboRouteIdx ? ' active' : ''}`;
      btn.textContent = rt.name;
      btn.addEventListener('click', () => {
        comboRouteIdx = idx;
        comboStepIdx = 0;
        renderComboModule();
      });
      comboRouteTabs.appendChild(btn);
    });

    // 更新 1:1 顶部资源条
    document.getElementById('comboHudIcon').textContent = `${ch.name} · ${ch.buff}`;
    document.getElementById('comboHudState').textContent = `炁 ${step.qi}% · 体力 ${step.stamina}/5 颗`;
    document.getElementById('comboQiFill').style.width = `${step.qi}%`;
    renderDiamonds(document.getElementById('comboDiamonds'), step.stamina);

    // 步骤条
    comboStepStrip.innerHTML = '';
    route.steps.forEach((st, idx) => {
      if (idx > 0) {
        const arr = document.createElement('span');
        arr.className = 'step-arrow';
        arr.textContent = '→';
        comboStepStrip.appendChild(arr);
      }
      const p = document.createElement('button');
      p.type = 'button';
      p.className = `step-pill${idx === comboStepIdx ? ' active' : ''}`;
      p.textContent = `${idx + 1}. ${st.title}`;
      p.addEventListener('click', () => {
        comboStepIdx = idx;
        renderComboModule();
      });
      comboStepStrip.appendChild(p);
    });

    comboStepExplain.innerHTML = `<strong>第 ${comboStepIdx + 1} 步 · ${step.title}</strong>：${step.detail}`;

    // 渲染 1:1 真实按键盘并高亮当前步骤对应键位
    const layout = PAD_LAYOUTS[activeLayout] || PAD_LAYOUTS.default;
    layoutTip.textContent = layout.tip;
    document.getElementById('padActiveBadge').textContent = `高亮：${step.title}`;
    hudPadStage.innerHTML = '';

    layout.keys.forEach((k) => {
      const el = document.createElement('button');
      el.type = 'button';
      const isHit = k.id === step.key;
      el.className = `pad-key${k.cls ? ' ' + k.cls : ''}${isHit ? ' active-key' : ''}`;
      el.style.left = `${k.x}%`;
      el.style.top = `${k.y}%`;
      el.style.width = `${k.size}px`;
      el.style.height = `${k.size}px`;
      el.innerHTML = `${KEY_ICONS[k.id] || ''}<span class="pad-label">${k.label}</span>`;
      el.addEventListener('click', () => {
        const matchedIdx = route.steps.findIndex((s) => s.key === k.id);
        if (matchedIdx !== -1) {
          comboStepIdx = matchedIdx;
          renderComboModule();
        } else {
          layoutTip.textContent = `键位「${k.label}」：${layout.tip}`;
        }
      });
      hudPadStage.appendChild(el);
    });
  }

  document.querySelectorAll('#layoutSwitch .sub-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#layoutSwitch .sub-chip').forEach((b) => b.classList.toggle('active', b === btn));
      activeLayout = btn.dataset.layout;
      renderComboModule();
    });
  });

  // --- 模块 2：红蓝光克制 & 10 秒角色对策卡 ---
  const signalGrid = document.getElementById('signalGrid');
  const signalDetail = document.getElementById('signalDetail');
  const matchupCharGrid = document.getElementById('matchupCharGrid');
  const matchupDetail = document.getElementById('matchupDetail');

  function renderCounterModule() {
    signalGrid.innerHTML = '';
    SIGNALS.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sig-btn ${s.cls}${s.id === activeSignalId ? ' active' : ''}`;
      btn.innerHTML = `<strong>${s.title}</strong><span>${s.sub}</span>`;
      btn.addEventListener('click', () => {
        activeSignalId = s.id;
        renderCounterModule();
      });
      signalGrid.appendChild(btn);
    });

    const curSig = SIGNALS.find((s) => s.id === activeSignalId) || SIGNALS[0];
    signalDetail.innerHTML = `
      <div class="ans-row">
        <div class="ans-card good"><small>最优反制操作</small><strong>${curSig.good}</strong></div>
        <div class="ans-card bad"><small>常见误操作</small><strong>${curSig.bad}</strong></div>
      </div>
      <div><strong>实战要点：</strong>${curSig.tip}</div>
    `;

    matchupCharGrid.innerHTML = '';
    CHARS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `char-btn${c.id === matchupCharId ? ' active' : ''}`;
      btn.textContent = c.name;
      btn.addEventListener('click', () => {
        matchupCharId = c.id;
        renderCounterModule();
      });
      matchupCharGrid.appendChild(btn);
    });

    const mc = CHARS.find((c) => c.id === matchupCharId) || CHARS[0];
    matchupDetail.innerHTML = `
      <div class="card-head">
        <strong style="font-size:15px;color:#f7d484;">对阵：${mc.name}</strong>
        <span class="meta-chip">${mc.role}</span>
      </div>
      <div><strong>重点警惕：</strong>${mc.matchup.danger}</div>
      <div><strong>反制思路：</strong>${mc.matchup.counter}</div>
      <div><strong>推荐带身外身：</strong><span style="color:#f7d484;font-weight:700;">${mc.matchup.aid}</span></div>
    `;
  }

  // --- 模块 3：5 菱形体力核算器 ---
  const staminaNumEl = document.getElementById('staminaNum');
  const staminaStatusEl = document.getElementById('staminaStatus');
  const staminaDiamondsEl = document.getElementById('staminaDiamonds');
  const staminaQiFillEl = document.getElementById('staminaQiFill');
  const staminaWarnEl = document.getElementById('staminaWarn');
  const staminaLogEl = document.getElementById('staminaLog');
  const escapeCdLabel = document.getElementById('escapeCdLabel');

  function getStaminaState() {
    let cur = staminaInit;
    let escapeUsed = false;
    staminaOps.forEach((op) => {
      cur = op.after;
      if (op.type === 'escape') escapeUsed = true;
    });
    return { cur, escapeUsed };
  }

  function renderStaminaModule() {
    const { cur, escapeUsed } = getStaminaState();
    staminaNumEl.textContent = `${cur} / 5 颗`;
    staminaQiFillEl.style.width = `${Math.round((cur / 5) * 100)}%`;
    renderDiamonds(staminaDiamondsEl, cur);

    if (cur >= 2) {
      staminaStatusEl.className = 'status-tag ok';
      staminaStatusEl.textContent = cur >= 3 ? '安全余量充足（可交脱出）' : '安全线边缘（可防红光）';
    } else {
      staminaStatusEl.className = 'status-tag warn';
      staminaStatusEl.textContent = '红线危险！易吃红光满连';
    }

    escapeCdLabel.textContent = escapeUsed ? '强制脱出：已进 12 秒冷却' : '强制脱出：可用（需 3 颗）';
    staminaLogEl.innerHTML = '';
    if (!staminaOps.length) {
      staminaLogEl.innerHTML = '<li style="color:#98a6bc;list-style:none;margin-left:-18px;">尚未添加操作步骤，点上方按钮开始模拟核算。</li>';
    } else {
      staminaOps.forEach((op) => {
        const li = document.createElement('li');
        li.textContent = `${op.label}（${op.delta > 0 ? '+' + op.delta : op.delta} 颗）→ 剩余 ${op.after} / 5 颗${op.cd ? ' [脱出进 12s CD]' : ''}`;
        staminaLogEl.appendChild(li);
      });
    }
  }

  document.querySelectorAll('#initStaminaBtns .num-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#initStaminaBtns .num-btn').forEach((b) => b.classList.toggle('active', b === btn));
      staminaInit = Number(btn.dataset.init);
      staminaOps = [];
      staminaWarnEl.classList.add('hidden');
      renderStaminaModule();
    });
  });

  document.querySelectorAll('.op-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      staminaWarnEl.classList.add('hidden');
      const op = btn.dataset.op;
      const { cur, escapeUsed } = getStaminaState();
      if (op === 'dash') {
        if (cur < 1) { staminaWarnEl.textContent = '当前剩余体力不足 1 颗，无法垫步闪避！'; staminaWarnEl.classList.remove('hidden'); return; }
        staminaOps.push({ type: op, label: '垫步 / 闪避', delta: -1, after: cur - 1, cd: false });
      } else if (op === 'cancel') {
        if (cur < 1) { staminaWarnEl.textContent = '当前剩余体力不足 1 颗，无法强制取消！'; staminaWarnEl.classList.remove('hidden'); return; }
        staminaOps.push({ type: op, label: '技能强制取消', delta: -1, after: cur - 1, cd: false });
      } else if (op === 'perfect') {
        const next = Math.min(5, cur + 2);
        staminaOps.push({ type: op, label: '极限闪避反打', delta: next - cur, after: next, cd: false });
      } else if (op === 'escape') {
        if (escapeUsed) { staminaWarnEl.textContent = '强制脱出已处于 12 秒冷却中，无法连续交第二次！'; staminaWarnEl.classList.remove('hidden'); return; }
        if (cur < 3) { staminaWarnEl.textContent = `当前仅剩 ${cur} 颗菱形，不足 3 颗无法交强制脱出！`; staminaWarnEl.classList.remove('hidden'); return; }
        staminaOps.push({ type: op, label: '强制脱出（替身）', delta: -3, after: cur - 3, cd: true });
      }
      renderStaminaModule();
    });
  });

  document.getElementById('resetStaminaBtn').addEventListener('click', () => {
    staminaOps = [];
    staminaWarnEl.classList.add('hidden');
    renderStaminaModule();
  });

  // --- 模块 4：3V3 鼎足论战与身外身 4 点计算器 ---
  const presetGrid = document.getElementById('presetGrid');
  const slotSelects = [0, 1, 2].map((i) => document.getElementById(`slot${i}`));
  const slotNotes = [0, 1, 2].map((i) => document.getElementById(`slotNote${i}`));
  const dupWarn = document.getElementById('dupWarn');
  const budgetPill = document.getElementById('budgetPill');
  const aidSlotsPreview = document.getElementById('aidSlotsPreview');
  const aidGrid = document.getElementById('aidGrid');
  const aidWarn = document.getElementById('aidWarn');
  const teamAnalysis = document.getElementById('teamAnalysis');

  function populateSelects() {
    slotSelects.forEach((sel, idx) => {
      sel.innerHTML = CHARS.map((c) => `<option value="${c.id}">${c.name}（${c.role}）</option>`).join('');
      sel.value = teamSlots[idx];
    });
  }

  function renderTeamModule() {
    presetGrid.innerHTML = '';
    PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.innerHTML = `<strong>${p.name}</strong><span>${p.desc}</span>`;
      btn.addEventListener('click', () => {
        teamSlots = [...p.team];
        selectedAids = new Set(p.aids);
        aidWarn.classList.add('hidden');
        saveTeamState();
        populateSelects();
        renderTeamModule();
      });
      presetGrid.appendChild(btn);
    });

    const chosenChars = teamSlots.map((id) => CHARS.find((c) => c.id === id) || CHARS[0]);
    chosenChars.forEach((c, i) => {
      slotNotes[i].textContent = `${c.buff} ｜ ${c.teamTip}`;
    });
    const hasDup = new Set(teamSlots).size < 3;
    dupWarn.classList.toggle('hidden', !hasDup);

    const chosenAidObjs = AIDS.filter((a) => selectedAids.has(a.id));
    const totalCost = chosenAidObjs.reduce((s, a) => s + a.cost, 0);
    budgetPill.textContent = `点数 ${totalCost}/4 · 槽位 ${chosenAidObjs.length}/3`;

    aidSlotsPreview.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const a = chosenAidObjs[i];
      const box = document.createElement('div');
      box.className = `aid-slot-box${a ? ' filled' : ''}`;
      box.textContent = a ? `槽位${i + 1}：${a.name.replace('身外身', '')} (${a.cost}点)` : `槽位 ${i + 1}：空`;
      aidSlotsPreview.appendChild(box);
    }

    aidGrid.innerHTML = '';
    AIDS.forEach((a) => {
      const isSel = selectedAids.has(a.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `aid-btn${isSel ? ' selected' : ''}`;
      btn.innerHTML = `
        <div class="aid-top"><span>${isSel ? '✓ ' : ''}${a.name}</span><span class="cost-tag">${a.cost} 点</span></div>
        <span class="aid-desc">${a.desc}</span>
      `;
      btn.addEventListener('click', () => {
        aidWarn.classList.add('hidden');
        if (isSel) {
          selectedAids.delete(a.id);
        } else {
          if (selectedAids.size >= 3) {
            aidWarn.textContent = '最多只能携带 3 个身外身，请先取消 1 个再选。';
            aidWarn.classList.remove('hidden');
            return;
          }
          if (totalCost + a.cost > 4) {
            aidWarn.textContent = `当前已用 ${totalCost} 点，加上「${a.name}（${a.cost}点）」将超过 4 点上限！`;
            aidWarn.classList.remove('hidden');
            return;
          }
          selectedAids.add(a.id);
        }
        saveTeamState();
        renderTeamModule();
      });
      aidGrid.appendChild(btn);
    });

    const notes = [];
    if (hasDup) notes.push('当前顺位存在重复角色，3V3 鼎足论战需上阵 3 位不同异人。');
    else notes.push(`顺位完整：先锋「${chosenChars[0].name}」探路骗脱出 → 中坚「${chosenChars[1].name}」控场攒炁 → 压轴「${chosenChars[2].name}」残局收割。`);

    if (totalCost === 4) notes.push(`身外身 4/4 点满额利用（${chosenAidObjs.map((a) => a.name).join(' + ')}），费用配置零浪费。`);
    else notes.push(`当前身外身仅用 ${totalCost}/4 点，还剩 ${4 - totalCost} 点额度，建议补满 1~2 点功能型身外身。`);

    teamAnalysis.innerHTML = notes.map((n) => `<li>${n}</li>`).join('');
  }

  slotSelects.forEach((sel, idx) => {
    sel.addEventListener('change', () => {
      teamSlots[idx] = sel.value;
      saveTeamState();
      renderTeamModule();
    });
  });

  document.getElementById('clearTeamBtn').addEventListener('click', () => {
    selectedAids.clear();
    aidWarn.classList.add('hidden');
    saveTeamState();
    renderTeamModule();
  });

  // --- 高清 PNG 战术配置单 / 连招长图导出（自带 TapTap 裂变小字水印） ---
  const exportModal = document.getElementById('exportModal');
  const exportImg = document.getElementById('exportImg');
  const exportCanvas = document.getElementById('exportCanvas');
  let lastExportName = '异人之下战术图.png';

  function wrapCanvasText(ctx, text, x, y, maxW, lineH) {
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
    return curY + lineH;
  }

  function showExportImage(title, filename) {
    lastExportName = filename;
    document.getElementById('exportModalTitle').textContent = title;
    exportImg.src = exportCanvas.toDataURL('image/png');
    exportModal.classList.remove('hidden');
  }

  function drawCardFrame(ctx, W, H, subtitle, title) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#131a27');
    grad.addColorStop(1, '#0b0f16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(230, 184, 92, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, W - 52, H - 52);

    ctx.fillStyle = '#e04f4f';
    ctx.fillRect(54, 58, 12, 54);

    ctx.fillStyle = '#e6b85c';
    ctx.font = 'bold 22px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(subtitle, 82, 82);

    ctx.fillStyle = '#f5f1e8';
    ctx.font = 'bold 38px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(title, 82, 128);

    // 底部 TapTap 裂变引导条
    ctx.fillStyle = 'rgba(230, 184, 92, 0.14)';
    ctx.fillRect(46, H - 98, W - 92, 50);
    ctx.fillStyle = '#f7d484';
    ctx.font = 'bold 20px -apple-system, PingFang SC, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('免费查全角色连招与 3V3 配装：TapTap 搜「异人之下」→ 游戏工具', W / 2, H - 66);
    ctx.textAlign = 'left';
  }

  document.getElementById('exportComboBtn').addEventListener('click', () => {
    const ch = getComboChar();
    const W = 800, H = 1140;
    exportCanvas.width = W;
    exportCanvas.height = H;
    const ctx = exportCanvas.getContext('2d');
    drawCardFrame(ctx, W, H, `《异人之下》实战连招与对策图解 · ${ch.role}`, `${ch.name} · 键位连招速查卡`);

    let y = 178;
    ch.combos.forEach((rt, idx) => {
      ctx.fillStyle = '#182131';
      ctx.fillRect(54, y, W - 108, 210);
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(54, y, W - 108, 210);

      ctx.fillStyle = '#f7d484';
      ctx.font = 'bold 25px -apple-system, PingFang SC, sans-serif';
      ctx.fillText(`路线 ${idx + 1}：${rt.name}`, 78, y + 40);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px -apple-system, PingFang SC, sans-serif';
      const seq = rt.steps.map((s) => s.title).join('  →  ');
      wrapCanvasText(ctx, seq, 78, y + 82, W - 156, 32);

      ctx.fillStyle = '#a8b7cc';
      ctx.font = '20px -apple-system, PingFang SC, sans-serif';
      const summary = rt.steps[rt.steps.length - 1].detail;
      wrapCanvasText(ctx, `收尾要点：${summary}`, 78, y + 138, W - 156, 28);

      y += 230;
    });

    // 对策提醒块
    ctx.fillStyle = 'rgba(224, 79, 79, 0.14)';
    ctx.fillRect(54, y, W - 108, 138);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 22px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(`排位遇到对面「${ch.name}」反制要点`, 78, y + 38);
    ctx.fillStyle = '#f3efe6';
    ctx.font = '20px -apple-system, PingFang SC, sans-serif';
    wrapCanvasText(ctx, mcText(ch), 78, y + 74, W - 156, 30);

    showExportImage(`${ch.name} · 实战连招速查卡`, `异人之下-${ch.name}-连招卡.png`);
  });

  function mcText(ch) {
    return `${ch.matchup.counter}`;
  }

  document.getElementById('exportTeamBtn').addEventListener('click', () => {
    const chosenChars = teamSlots.map((id) => CHARS.find((c) => c.id === id) || CHARS[0]);
    const chosenAids = AIDS.filter((a) => selectedAids.has(a.id));
    const totalCost = chosenAids.reduce((s, a) => s + a.cost, 0);

    const W = 800, H = 1080;
    exportCanvas.width = W;
    exportCanvas.height = H;
    const ctx = exportCanvas.getContext('2d');
    drawCardFrame(ctx, W, H, '《异人之下》鼎足论战 3V3 配置单', '我的 3V3 排阵与身外身 4 点方案');

    const roles = ['一号位 · 先锋', '二号位 · 中坚', '三号位 · 压轴'];
    let y = 186;
    chosenChars.forEach((c, i) => {
      ctx.fillStyle = '#182131';
      ctx.fillRect(54, y, W - 108, 128);
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.28)';
      ctx.strokeRect(54, y, W - 108, 128);

      ctx.fillStyle = '#e6b85c';
      ctx.font = 'bold 21px -apple-system, PingFang SC, sans-serif';
      ctx.fillText(roles[i], 78, y + 38);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px -apple-system, PingFang SC, sans-serif';
      ctx.fillText(c.name, 78, y + 84);

      ctx.fillStyle = '#98a6bc';
      ctx.font = '20px -apple-system, PingFang SC, sans-serif';
      ctx.fillText(`${c.role} ｜ ${c.buff}`, 230, y + 82);

      y += 146;
    });

    ctx.fillStyle = '#182131';
    ctx.fillRect(54, y + 10, W - 108, 280);
    ctx.strokeStyle = 'rgba(76, 139, 245, 0.35)';
    ctx.strokeRect(54, y + 10, W - 108, 280);

    ctx.fillStyle = '#bfdbfe';
    ctx.font = 'bold 24px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(`身外身组合（已用 ${totalCost} / 4 点 · ${chosenAids.length} / 3 槽位）`, 78, y + 54);

    let ay = y + 102;
    if (!chosenAids.length) {
      ctx.fillStyle = '#98a6bc';
      ctx.font = '22px -apple-system, PingFang SC, sans-serif';
      ctx.fillText('尚未选择身外身', 78, ay);
    } else {
      chosenAids.forEach((a, i) => {
        ctx.fillStyle = '#f7d484';
        ctx.font = 'bold 24px -apple-system, PingFang SC, sans-serif';
        ctx.fillText(`${i + 1}. ${a.name}（${a.cost} 点）`, 78, ay);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '20px -apple-system, PingFang SC, sans-serif';
        ctx.fillText(a.desc, 410, ay);
        ay += 54;
      });
    }

    showExportImage('3V3 战术配置单', '异人之下-3V3配置单.png');
  });

  document.getElementById('closeExportBtn').addEventListener('click', () => exportModal.classList.add('hidden'));
  exportModal.addEventListener('click', (e) => {
    if (e.target === exportModal) exportModal.classList.add('hidden');
  });
  document.getElementById('downloadImgBtn').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = exportImg.src;
    a.download = lastExportName;
    a.click();
  });

  // 初始化
  populateSelects();
  renderComboModule();
  renderCounterModule();
  renderStaminaModule();
  renderTeamModule();
})();
