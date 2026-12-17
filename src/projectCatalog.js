import { withSiteAssetPaths } from './sitePaths.js';

// visualId links to the corresponding existing concept cover in content.js.
const categoryContent = [
  {
    id: 'game',
    title: '游戏视觉设计',
    visualId: 'esports',
    thumbnail: '/images/cover-game-star-season.webp',
    thumbnailWidth: 1280,
    thumbnailHeight: 720,
    projects: [
      {
        id: 'esports-visual',
        title: '赛事视觉',
        visualId: 'esports',
        thumbnail: '/images/thumb-portfolio-star-season.webp',
        pieceLayout: 'stack',
        pieces: [
          {
            id: 'mengsanguo-star-season',
            title: '梦三国2025星赛季',
            thumbnail: '/images/thumb-portfolio-star-season.webp',
            imageLayout: 'portfolio',
            images: [
              { src: '/images/portfolio-star-season.webp', alt: '梦三国2025星赛季赛事全案设计完整长图，保留作品集中的主视觉、倒计时、赛事物料、冠军海报、现场展示与玩家见面会原排版', width: 2933, height: 15152 },
            ],
          },
          {
            id: 'mengsanguo-player-meetup',
            title: '梦三国2025至尊玩家见面会',
            description: '以「梦之旅程，你我同行」为主题，展示线上主视觉及工作证、抽奖券、甲板条幅的视觉延展。',
            thumbnail: '/images/thumb-player-meetup.webp',
            imageLayout: 'event-materials',
            images: [
              { src: '/images/player-meetup-keyvisual.webp', alt: '梦三国2025至尊玩家见面会线上主视觉，金色旋涡背景、红色书法与角色群像', caption: '线上主视觉', width: 1920, height: 1080, fullRow: true },
              { src: '/images/player-meetup-badge.webp', alt: '梦三国玩家见面会工作人员证，延续金红配色与角色群像', caption: '工作人员证', width: 945, height: 1417 },
              { src: '/images/player-meetup-ticket.webp', alt: '梦三国玩家见面会抽奖券正面，左侧主视觉与右侧票券信息', caption: '抽奖券 · 正面', width: 2126, height: 685 },
              { src: '/images/player-meetup-banner.webp', alt: '梦三国玩家见面会甲板条幅，展示梦之旅程、你我同行主题文字与两侧角色', caption: '甲板条幅', width: 2400, height: 429 },
            ],
          },
        ],
      },
      {
        id: 'ninja-must-die-banner',
        title: '忍者必须死 Banner 设计',
        thumbnail: '/images/thumb-ninja.webp',
        images: [
          { src: '/images/ninja-banner-01.webp', alt: '忍者必须死3周年庆红底主视觉，角色群像与纵排金色标题', width: 1672, height: 941 },
          { src: '/images/ninja-banner-02.webp', alt: '忍者必须死3周年庆横版主视觉，三位角色与金色横排标题', width: 1920, height: 1080 },
          { src: '/images/ninja-banner-03.webp', alt: '忍者必须死3周年庆横版主视觉，中央角色挥出弧形刀光', width: 1920, height: 1080 },
        ],
        imageLayout: 'stack',
      },
      {
        id: 'arena-breakout-event',
        title: '暗区突围活动详情页设计',
        thumbnail: '/images/thumb-arena-breakout.webp',
        image: '/images/arena-breakout-event.webp',
        imageAlt: '暗区突围「逃离黑屋·规则怪谈」活动详情长图',
        imageWidth: 1093,
        imageHeight: 6368,
      },
      {
        id: 'doudizhu-banner',
        title: '斗地主 Banner 设计',
        description: '两组斗地主宣传视觉，展示横版 Banner 与方形版式适配。',
        thumbnail: '/images/thumb-doudizhu.webp',
        imageLayout: 'boards',
        images: [
          { src: '/images/doudizhu-banner-01.webp', alt: '斗地主好运开局横版宣传图，湖畔场景、两位角色及金色王炸标题', caption: '横版宣传 · 好运开局', width: 1280, height: 720, fullRow: true },
          { src: '/images/doudizhu-banner-02.webp', alt: '斗地主立即开斗横版宣传图，角色驾驶红色飞机并搭配金色王者标题', caption: '横版宣传 · 立即开斗', width: 1280, height: 720, fullRow: true },
          { src: '/images/doudizhu-banner-03.webp', alt: '斗地主立即开斗方形宣传图，红色飞机角色与牌技主题文字', caption: '方形适配 · 立即开斗', width: 800, height: 800 },
          { src: '/images/doudizhu-banner-04.webp', alt: '斗地主好运开局方形宣传图，两位角色、扑克牌与金色王炸标题', caption: '方形适配 · 好运开局', width: 800, height: 800 },
        ],
      },
    ],
  },
  {
    id: 'culture',
    title: '文创设计',
    visualId: 'hengshan',
    thumbnail: '/images/thumb-paper-lamp.webp',
    projects: [
      {
        id: 'hengshan-culture',
        title: '恒山文创项目',
        visualId: 'hengshan',
        thumbnail: '/images/thumb-paper-lamp.webp',
        pieces: [
          {
            id: 'xuankong-paper-lamp',
            title: '悬空寺纸雕灯',
            video: true,
            videoSrc: '/videos/xuankong-paper-lamp.mp4',
            videoPoster: '/images/hengshan-paper-lamp-scene.webp',
            images: [
              {
                src: '/images/hengshan-paper-lamp-product.webp',
                alt: '悬空寺 NFC 纸雕灯和产品包装摆放在木桌上',
                caption: '纸雕灯与包装',
                width: 1280,
                height: 1707,
              },
              {
                src: '/images/hengshan-paper-lamp-scene.webp',
                alt: '悬空寺纸雕灯在床头点亮，灯光勾勒出山形与寺庙轮廓',
                caption: '暖光点亮场景',
                width: 1312,
                height: 1199,
              },
              {
                src: '/images/hengshan-paper-lamp-poster.webp',
                alt: '悬空寺纸雕 NFC 灯光便签宣传海报，展示产品、包装和周历',
                caption: '产品宣传海报',
                width: 2160,
                height: 3840,
                fullRow: true,
              },
            ],
          },
          {
            id: 'xuankong-perler-beads',
            title: '悬空寺拼豆',
            thumbnail: '/images/thumb-hengshan-beads.webp',
            imageLayout: 'triptych',
            images: [
              { src: '/images/hengshan-beads-poster.webp', alt: '悬空寺拼豆套装海报，展示包装、拼豆成品和工具', caption: '套装宣传海报', width: 2160, height: 3840 },
              { src: '/images/hengshan-beads-scene.webp', alt: '在悬空寺前手持拼豆成品，像素屋檐与实景相映', caption: '悬空寺实景与拼豆成品', width: 1086, height: 1448 },
              { src: '/images/hengshan-beads-packaging.webp', alt: '手持悬空寺拼豆成品及套装包装', caption: '拼豆成品与包装', width: 1280, height: 1707 },
            ],
          },
          {
            id: 'hengshan-nfc-mini-program',
            title: '「碰一碰」小程序',
            description: '这是悬空寺纸雕灯附带的小程序。用支持 NFC 的手机轻碰文创产品，即可打开小程序，向「恒小岳」咨询游览问题，或查看恒山游览路线。',
            imageLayout: 'screens-pair',
            images: [
              { src: '/images/hengshan-nfc-assistant.webp', alt: '恒山小程序的恒小岳 AI 对话和行程入口', caption: '「恒小岳」AI 助手', width: 1280, height: 2781 },
              { src: '/images/hengshan-nfc-route.webp', alt: '恒山小程序以画卷展示北岳极顶·御风速达线', caption: '北岳极顶 · 御风速达线', width: 1280, height: 2781 },
            ],
          },
        ],
      },
      {
        id: 'baoben-paper-lamp',
        title: '报本塔纸雕灯设计',
        thumbnail: '/images/thumb-baoben-paper-lamp.webp',
        image: '/images/baoben-paper-lamp.webp',
        imageAlt: '报本塔纸雕灯设计展板，展示层叠纸雕古塔、便签功能、透明防尘罩和夜灯效果',
        imageWidth: 2304,
        imageHeight: 7250,
      },
      {
        id: 'xuzhou-museum-paper-lamp',
        title: '徐州博物馆纸雕灯设计',
        thumbnail: '/images/thumb-xuzhou-museum-paper-lamp.webp',
        image: '/images/xuzhou-museum-paper-lamp.webp',
        imageAlt: '徐州博物馆「馆藏之光」多层纸雕灯，展示亮灯时的馆舍与松枝、可撕日历和烫金礼盒',
        imageWidth: 2480,
        imageHeight: 9801,
      },
      {
        id: 'jinhua-sanwang-cups',
        title: '金华市博物馆（八咏楼三望杯）',
        thumbnail: '/images/thumb-jinhua-sanwang-cups-display.webp',
        imageLayout: 'portfolio',
        images: [
          { src: '/images/jinhua-sanwang-cups-display.webp', alt: '金华市博物馆八咏楼三望杯礼盒陈列，展示望山、望城、望水三款茶杯与独立包装', width: 986, height: 1595 },
        ],
      },
      {
        id: 'hangzhou-arts-crafts-museum',
        title: '杭州市工艺美术馆文创设计',
        thumbnail: '/images/thumb-hangzhou-museum-plush.webp',
        pieceLayout: 'stack',
        pieces: [
          {
            id: 'museum-ip-plush-charms',
            title: '四款 IP 形象毛绒挂件设计',
            thumbnail: '/images/thumb-hangzhou-museum-plush.webp',
            image: '/images/hangzhou-museum-plush.webp',
            imageAlt: '杭州市工艺美术馆四款 IP 毛绒挂件，展示角色形象、挂件应用和系列包装',
            imageWidth: 1748,
            imageHeight: 5938,
          },
          {
            id: 'flower-handcraft-series',
            title: '「一枝花事」手作系列文创设计',
            thumbnail: '/images/thumb-flower-handcraft-series.webp',
            image: '/images/flower-handcraft-series.webp',
            imageAlt: '一枝花事手作系列，展示桃花、桂花和白玉兰三款手作套装、包装及制作步骤',
            imageWidth: 1748,
            imageHeight: 4472,
          },
        ],
      },
      {
        id: 'hangzhou-lunar-museum',
        title: '杭州市农历博物馆盲盒设计',
        thumbnail: '/images/thumb-lububu-blind-box.webp',
        pieceLayout: 'stack',
        pieces: [
          {
            id: 'lububu-blind-box',
            title: '鹿卜卜 IP 盲盒设计',
            thumbnail: '/images/thumb-lububu-blind-box.webp',
            image: '/images/lububu-blind-box.webp',
            imageAlt: '鹿卜卜 IP 盲盒系列，展示鹿形角色、不同服饰造型及盲盒包装',
            imageWidth: 2048,
            imageHeight: 6444,
          },
          {
            id: 'miao-daren-blind-box',
            title: '喵大人盲盒设计',
            thumbnail: '/images/thumb-miao-daren-blind-box.webp',
            image: '/images/miao-daren-blind-box.webp',
            imageAlt: '喵大人系列盲盒，展示六款猫咪造型及系列包装',
            imageWidth: 2304,
            imageHeight: 7250,
          },
        ],
      },
      {
        id: 'henan-museum-guardians',
        title: '河博守护神系列盲盒设计',
        thumbnail: '/images/thumb-portfolio-guardians.webp',
        imageLayout: 'portfolio',
        images: [
          { src: '/images/portfolio-guardians.webp', alt: '河博×守护神兽系列完整作品集长图，展示角色、插画、盲盒及周边应用的原始排版', width: 2933, height: 6003 },
        ],
      },
    ],
  },
  {
    id: 'branding',
    title: '品牌设计',
    thumbnail: '/images/cover-brand-ersha.webp',
    thumbnailWidth: 1280,
    thumbnailHeight: 720,
    projects: [
      {
        id: 'corporate-handbook',
        title: '企业手册设计',
        thumbnail: '/images/thumb-museum-handbook.webp',
        pieceLayout: 'stack',
        pieces: [
          {
            id: 'dianhun-handbook',
            title: '电魂手册',
            thumbnail: '/images/thumb-portfolio-dianhun.webp',
            imageLayout: 'portfolio',
            images: [
              { src: '/images/portfolio-dianhun-culture.webp', alt: '电魂企业文化手册完整作品集长图，展示手册封面、内容版式和书册实物效果', width: 2933, height: 4320 },
              { src: '/images/portfolio-dianhun-souvenir.webp', alt: '电魂纪念品设计方案完整作品集长图，展示造型草图、项链、挂件与实物应用', width: 2933, height: 4897 },
            ],
          },
          {
            id: 'museum-culture-trifold',
            title: '博物文化企业手册',
            description: '以橙、白、灰为主色的企业四折页，展示封面、业务介绍与案例内容的版式和折叠结构。',
            thumbnail: '/images/thumb-museum-handbook.webp',
            imageLayout: 'stack',
            images: [
              { src: '/images/museum-handbook-01.webp', alt: '博物文化2026企业品牌手册四折页展示，多组展开折页呈现封面与内页版式', caption: '四折页 · 版式与细节展示', width: 2200, height: 1469 },
              { src: '/images/museum-handbook-02.webp', alt: '博物文化企业四折页正反面展开展示，灰色背景衬托橙白灰设计与折叠结构', caption: '四折页 · 正反面展开', width: 2200, height: 1469 },
            ],
          },
        ],
      },
      {
        id: 'corporate-wayfinding',
        title: '企业导视牌设计',
        thumbnail: '/images/thumb-wayfinding.webp',
        imageLayout: 'boards',
        images: [
          { src: '/images/wayfinding-overview.webp', alt: '电魂企业导视牌设计总览与品牌色规范', caption: '导视系统总览与色彩规范', width: 2496, height: 1486, fullRow: true },
          { src: '/images/wayfinding-application-01.webp', alt: '卫生间标识、楼层编号和办公室门牌的设计及安装对照', caption: '功能标识、楼层编号与办公室门牌', width: 1392, height: 1646 },
          { src: '/images/wayfinding-application-02.webp', alt: '玉门关会议室门牌与人力资源部悬挂导视的设计及安装对照', caption: '会议室门牌与部门悬挂导视', width: 1318, height: 1160 },
        ],
      },
      {
        id: 'corporate-promotion-wall',
        title: '企业文化墙设计',
        thumbnail: '/images/thumb-culture-wall.webp',
        imageLayout: 'boards',
        images: [
          { src: '/images/corporate-culture-wall.webp', alt: '企业文化墙设计落地展示，包括会议室沟通原则墙和团队主题墙', caption: '会议室与公共空间的文化墙落地', width: 1506, height: 1668, fullRow: true },
        ],
      },
      {
        id: 'ersha-creative-park-brand',
        title: '二砂文创园品牌设计',
        thumbnail: '/images/thumb-portfolio-ersha.webp',
        imageLayout: 'portfolio',
        images: [
          { src: '/images/portfolio-ersha-cover.webp', alt: '二砂文创园品牌设计作品集封面，红底品牌文字与图形', width: 2933, height: 1650 },
          { src: '/images/portfolio-ersha-main.webp', alt: '二砂文创园品牌设计完整长图，保留色彩规范、标志、IP、海报、导视和品牌应用的作品集排版', width: 1320, height: 10000 },
        ],
      },
    ],
  },
  {
    id: 'illustration',
    title: '插画设计',
    thumbnail: '/images/cover-illustration.webp',
    thumbnailWidth: 1280,
    thumbnailHeight: 800,
    projects: [
      {
        id: 'huanshang-xiangwang',
        title: '《洹上巷往》',
        thumbnail: '/images/thumb-portfolio-huanshang.webp',
        imageLayout: 'portfolio',
        images: [
          { src: '/images/portfolio-huanshang-01.webp', alt: '洹上巷往作品集长图上段，展示项目主题、邮仔和阿满IP、街区插画与游览地图', width: 1224, height: 6083 },
          { src: '/images/portfolio-huanshang-02.webp', alt: '洹上巷往作品集长图下段，展示插画宣传册和文创物料应用，延续作品集原始排列', width: 2933, height: 4952 },
        ],
      },
      {
        id: 'shanxi-travelogue',
        title: '《晋非昔比·山西游记》',
        thumbnail: '/images/thumb-portfolio-shanxi.webp',
        imageLayout: 'portfolio',
        images: [
          { src: '/images/portfolio-shanxi.webp', alt: '晋非昔比·山西游记完整作品集长图，展示山西建筑插画、寻晋地图和折页应用', width: 1224, height: 3917 },
        ],
      },
    ],
  },
  {
    id: 'ui',
    title: 'UI设计',
    visualId: 'baizhangji',
    thumbnail: '/images/cover-ui-museum-home.webp',
    thumbnailWidth: 1280,
    thumbnailHeight: 800,
    projects: [
      {
        id: 'fuyang-science-museum',
        title: '杭州航天科技馆',
        description: '杭州航天科技馆小程序 UI 设计，展示首页、个人预约、主馆门票、个人中心与活动预约五个界面。',
        thumbnail: '/images/thumb-aerospace.webp',
        imageLayout: 'screens-five',
        images: [
          { src: '/images/aerospace-home.webp', alt: '杭州航天科技馆首页，展示航天机器人及预约、讲解等服务入口', caption: '首页', width: 1280, height: 2781 },
          { src: '/images/aerospace-reservation.webp', alt: '杭州航天科技馆个人预约页，包含各馆门票和收费展项入口', caption: '个人预约', width: 1280, height: 2781 },
          { src: '/images/aerospace-tickets.webp', alt: '杭州航天科技馆主馆门票页，展示日期、场次与票种选择', caption: '主馆门票', width: 1280, height: 2781 },
          { src: '/images/aerospace-profile.webp', alt: '杭州航天科技馆个人中心，展示订单、观众管理与积分入口', caption: '个人中心', width: 1280, height: 2781 },
          { src: '/images/aerospace-events.webp', alt: '杭州航天科技馆活动预约页，按报名状态展示活动列表', caption: '活动预约', width: 1280, height: 2781 },
        ],
      },
      {
        id: 'baizhangji-ai-tour',
        title: '百丈漈 AI 伴游页面设计',
        visualId: 'baizhangji',
        thumbnail: '/images/thumb-baizhangji.webp',
        imageLayout: 'screens',
        images: [
          { src: '/images/baizhangji-home.webp', alt: '百丈漈 AI 伴游首页，包含景点卡片和服务入口', caption: '景区首页', width: 1280, height: 2781 },
          { src: '/images/baizhangji-ai.webp', alt: '百丈漈 AI 助手「成成」的咨询对话界面', caption: 'AI 伴游助手', width: 1280, height: 2781 },
          { src: '/images/baizhangji-map.webp', alt: '百丈漈地图导览界面，沿步道展示瀑布、观景亭和服务中心', caption: '地图导览', width: 1280, height: 2781 },
        ],
      },
      {
        id: 'yuewanwu-ai-business-card',
        title: '约万物企业 AI 名片',
        description: '约万物企业 AI 名片小程序 UI 设计，展示企业名片首页、AI 数字人对话与名片编辑三个界面。',
        thumbnail: '/images/thumb-yuewanwu.webp',
        imageLayout: 'screens',
        images: [
          { src: '/images/yuewanwu-card.webp', alt: '约万物企业 AI 名片首页，包含企业与个人信息、联系操作和数字人对话入口', caption: '企业名片首页', width: 1280, height: 2781 },
          { src: '/images/yuewanwu-chat.webp', alt: '约万物 AI 数字人龙小婉对话页，展示快捷问题及语音、文字输入入口', caption: 'AI 数字人对话', width: 1280, height: 2781 },
          { src: '/images/yuewanwu-editor.webp', alt: '约万物名片编辑页，包含基础信息表单、OCR 识别、预览及保存分享操作', caption: '名片编辑', width: 1280, height: 2781 },
        ],
      },
      {
        id: 'museum-creative-store',
        title: '博物有心文创商城页面设计',
        description: '博物有心文创商城小程序 UI 设计，展示商城首页、商品分类与个人中心三个界面。',
        thumbnail: '/images/thumb-museum-store.webp',
        imageLayout: 'screens',
        images: [
          { src: '/images/museum-store-home.webp', alt: '博物有心文创商城首页，展示馆藏主题主视觉、八类文创入口、今日上新与人气推荐', caption: '商城首页', width: 1572, height: 3636 },
          { src: '/images/museum-store-categories.webp', alt: '博物有心商品分类页，以侧边分类导航组织文创礼品、茶器茶具、毛绒挂件和家居摆件', caption: '商品分类', width: 1572, height: 3636 },
          { src: '/images/museum-store-profile.webp', alt: '博物有心个人中心，展示会员卡、订单状态、优惠券、积分、收藏与服务入口', caption: '个人中心', width: 1572, height: 3636 },
        ],
      },
    ],
  },
];

export const designCategories = withSiteAssetPaths(categoryContent);

export function findCatalogProject(id) {
  for (const category of designCategories) {
    const project = category.projects.find((entry) => entry.id === id);
    if (project) return { category, project };
  }
  return null;
}
