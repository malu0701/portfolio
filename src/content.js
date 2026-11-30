import { siteUrl } from './sitePaths.js';

// 网站内容集中在这里；补充正式作品图时，替换 public/images 内的图片和下方 image 路径即可。
export const profile = {
  name: '马潞', englishName: 'MA LU', city: '杭州',
  email: '16627538804@163.com', phone: '16627538804',
  intro: '我相信，好的设计能让文化被感知，让品牌被记住。',
  bio: '我是马潞，一名关注文化与生活的设计师。从一张海报、一件文创产品，到完整的品牌体验，我用视觉语言连接想法与真实世界。',
};
export const projects = [
  {
    id: 'hengshan', number: '01', title: '把一座山，带进日常', subtitle: '恒山 NFC 纸雕灯系列', category: '文创产品', year: '2026',
    image: siteUrl('/images/project-hengshan.svg'), className: 'warm', tags: ['产品设计', '包装设计', '文化转译'],
    description: '以恒山自然与人文为线索，将山岳意象融入层叠纸雕结构，延伸至配套包装与 AI 伴游体验。让文旅记忆成为一件可以带回家的日常之物。',
    responsibilities: ['产品造型与纸雕视觉设计', '配套包装及线下推广物料', 'AI 伴游小程序界面设计', '恒山拼豆文创及包装设计'],
  },
  {
    id: 'esports', number: '02', title: '为热爱，点燃赛场', subtitle: '2025 电魂娱乐星赛季', category: '品牌视觉', year: '2025',
    image: siteUrl('/images/project-esports.svg'), className: 'acid', tags: ['赛事视觉', '线上传播', '线下物料'],
    description: '结合赛事竞技属性与电魂 IP 调性，建立贯穿线上传播与线下现场的视觉表达，支持多渠道、多尺寸的规范交付。',
    responsibilities: ['宣传 Banner、倒计时及战队海报', '游戏签到界面', '现场屏幕、工作证与赛程海报', '跨方沟通与现场物料落地跟进'],
  },
  {
    id: 'museum', number: '03', title: '让馆藏，走入生活', subtitle: '金华博物馆「三望杯」', category: '文创产品', year: '2026',
    image: siteUrl('/images/project-museum.svg'), className: 'jade', tags: ['器物设计', '插画设计', '包装设计'],
    description: '从金华博物馆馆藏文化元素出发，将文化叙事融入杯型、插画和包装，形成兼顾日常使用与量产落地的陶瓷杯套装。',
    responsibilities: ['陶瓷杯型设计', '馆藏元素转译与插画', '系列包装设计', '量产落地导向的产品整合'],
  },
  {
    id: 'baizhangji', number: '04', title: '山水之间，指引有方', subtitle: '百丈漈 AI 伴游小程序', category: '数字体验', year: '2026',
    className: 'digital', tags: ['UI 设计', '视觉规范', '文旅体验'],
    description: '负责 AI 伴游小程序全流程 UI 设计，制定视觉规范，完成核心功能界面并推动上线，同时连接实体文创与线下推广场景。',
    responsibilities: ['视觉规范制定', '核心功能界面设计', '界面视觉落地与上线推进', '配套文创与伴游卡推广海报'],
  },
  {
    id: 'meetup', number: '05', title: '让相聚，自带主场', subtitle: '2025 梦三国至尊玩家见面会', category: '品牌视觉', year: '2025',
    className: 'meetup', tags: ['活动主视觉', 'IP 视觉', '活动物料'],
    description: '围绕梦三国 IP 调性，完成玩家见面会线上线下视觉物料设计，保持主视觉、海报与现场屏幕的一致表达。',
    responsibilities: ['活动主 KV 与宣传海报', '现场屏幕视觉物料', '线上线下视觉统一', '各方对接与规范交付'],
  },
];
export const capabilities = [
  { number: '01', icon: 'visual', title: '视觉表达', en: 'VISUAL COMMUNICATION', body: '从主视觉到多触点延展，建立清晰、有辨识度的视觉语言。', skills: '主视觉 / 海报 / 品牌物料' },
  { number: '02', icon: 'culture', title: '文化转译', en: 'CULTURAL & CREATIVE', body: '提取地域与馆藏中的文化线索，让传统意象成为当代日常。', skills: '文创产品 / 插画 / 包装' },
  { number: '03', icon: 'digital', title: '数字体验', en: 'DIGITAL EXPERIENCE', body: '梳理信息与使用场景，让线上界面与线下体验相互连接。', skills: '小程序 UI / 视觉规范 / 导览' },
  { number: '04', icon: 'delivery', title: '从创意到落地', en: 'IDEA TO REALITY', body: '把握设计、打样、生产与交付细节，让创意在真实场景中发生。', skills: '物料制作 / 打样跟进 / 协作交付' },
];
