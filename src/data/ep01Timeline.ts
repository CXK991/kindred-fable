export type AnimaticTone = "ivory" | "teal" | "amber" | "emphasis";
export type AnimaticAlign = "center" | "left" | "right";
export type AnimaticFx =
  | "fade"
  | "drop"
  | "shutter"
  | "scatter"
  | "hush"
  | "split"
  | "arrow"
  | "hunt"
  | "dialogue"
  | "twist"
  | "title";

export interface Ep01Line {
  start: number; // seconds
  end: number;   // seconds
  act: string;
  text: string;
  sub?: string;
  align?: AnimaticAlign;
  tone?: AnimaticTone;
  fx?: AnimaticFx;
  sfxTag?: string;
}

export const EP01_DURATION_SEC = 150.0;
export const EP01_FPS = 30;
export const EP01_DURATION_FRAMES = EP01_DURATION_SEC * EP01_FPS; // 4500 frames
export const EP01_SPLIT_SEC = 44.0;
export const EP01_TWIST_HUSH_START = 128.4;
export const EP01_TWIST_REVEAL_SEC = 132.0;

export const EP01_LINES: Ep01Line[] = [
  // === ACT 1: 悬念钩子 (0:00 - 0:28) ===
  { start: 0.4, end: 3.0, act: "第一幕 · 悬念", text: "你有没有想过——", tone: "ivory", fx: "fade", sfxTag: "♪ 低沉孤弦 · 暗风起" },
  { start: 3.2, end: 6.4, act: "第一幕 · 悬念", text: "连死神，也会怕孤单。", tone: "emphasis", fx: "drop", sfxTag: "♥ 重拍心跳落字" },
  { start: 6.8, end: 11.4, act: "第一幕 · 悬念", text: "很久很久以前，世上只有一个苍白的男人，", sub: "留着一头漆黑的长发。", tone: "ivory", fx: "fade", sfxTag: "♪ 75 BPM 稳态心跳 + D小调孤竖琴" },
  { start: 11.8, end: 15.2, act: "第一幕 · 悬念", text: "他从不伤害谁，只是安静地走在人间。", tone: "ivory", fx: "fade" },
  { start: 15.6, end: 20.0, act: "第一幕 · 悬念", text: "可无论他走到哪座城，", sub: "人们一看见他的脸，就会尖叫着关紧门窗。", tone: "ivory", fx: "shutter", sfxTag: "⚡ 木窗三连紧闭 ×3（踩拍）" },
  { start: 20.4, end: 24.0, act: "第一幕 · 悬念", text: "连林子里的飞鸟和麋鹿，", sub: "也会在他靠近前，惊恐逃散。", tone: "ivory", fx: "scatter", sfxTag: "♪ 振翅惊散声" },
  { start: 24.4, end: 28.0, act: "第一幕 · 悬念", text: "他赢了世上每一场追逐，", sub: "却从未有过一个朋友。", tone: "emphasis", fx: "drop" },

  // === ACT 2: 最决绝的解药 (0:28 - 0:58.4) ===
  { start: 28.6, end: 31.6, act: "第二幕 · 劈裂", text: "百年过去，千年过去。", tone: "ivory", fx: "fade", sfxTag: "♪ 远方低沉钟鸣" },
  { start: 32.0, end: 36.4, act: "第二幕 · 劈裂", text: "黑夜越来越冷，空旷的世界里，", sub: "连他自己的回声，都懒得再回应他。", tone: "ivory", fx: "fade" },
  { start: 36.8, end: 39.6, act: "第二幕 · 劈裂", text: "他实在……太孤单了。", tone: "emphasis", fx: "hush", sfxTag: "♥ 最后一声缓慢心跳" },
  { start: 41.2, end: 43.95, act: "第二幕 · 劈裂", text: "于是，在一个没有月亮的夜晚——", tone: "ivory", fx: "hush", sfxTag: "★ 真空静谧 + 晶锐拉升张力" },
  { start: 44.0, end: 48.8, act: "第二幕 · 劈裂", text: "他拿起一把沉重的斧头，", sub: "亲手，把自己劈成了两半。", tone: "emphasis", fx: "split", sfxTag: "⚡ 斩击 + 碎瓷 + 45Hz 次低音重击" },
  { start: 49.2, end: 53.2, act: "第二幕 · 劈裂", text: "血没有流出来，", sub: "流出来的，是两道截然不同的影子。", tone: "ivory", fx: "fade", sfxTag: "♪ 左右声道双生竖琴琶音进入" },
  { start: 53.6, end: 58.0, act: "第二幕 · 劈裂", text: "只为了从此以后，", sub: "他永远，都有一个朋友。", tone: "emphasis", fx: "drop" },

  // === ACT 3: 银箭与黑牙 (0:58.4 - 1:42.4) ===
  { start: 58.8, end: 62.0, act: "第三幕 · 双生", text: "从那一天起，苍白的男人消失了。", tone: "ivory", fx: "fade" },
  { start: 62.4, end: 66.0, act: "第三幕 · 双生", text: "取而代之的，是一只雪白的羊，", sub: "和一头漆黑的狼。", tone: "ivory", fx: "fade" },
  { start: 66.4, end: 71.2, act: "第三幕 · 双生", text: "羊灵很温柔。当生命走到尽头，", sub: "如果他愿意停下脚步，平静地闭上眼睛——", tone: "teal", fx: "fade", sfxTag: "♪ 幽灵青空灵弦乐" },
  { start: 71.6, end: 76.4, act: "第三幕 · 双生", text: "羊灵就会拉开银弓，", sub: "送他一支毫无痛苦、如梦般轻柔的箭。", tone: "teal", fx: "arrow", sfxTag: "♪ 拉弓紧绷 → 银箭左至右划破黑幕" },
  { start: 76.8, end: 80.4, act: "第三幕 · 双生", text: "可如果那个人不肯认命，", sub: "疯狂地转身逃跑呢？", tone: "amber", fx: "drop", sfxTag: "♪ 低频暗鼓渐起" },
  { start: 80.8, end: 85.2, act: "第三幕 · 双生", text: "雪白的羊就会轻轻侧过身，", sub: "把漆黑的猎场，交给她最饥饿的伙伴。", tone: "amber", fx: "fade", sfxTag: "♪ 暗影狼低吼逼近" },
  { start: 85.6, end: 92.0, act: "第三幕 · 双生", text: "黑狼会兴奋地扑进迷雾，", sub: "在狂风与心跳里，追逐每一颗不肯屈服的灵魂。", tone: "amber", fx: "hunt", sfxTag: "⚡ 150 BPM 双倍速追猎战鼓（全屏微震）" },
  { start: 92.4, end: 97.6, act: "第三幕 · 双生", text: "一个带来安宁，一个带来狂热；", sub: "一个代表接受，一个代表挣扎。", tone: "ivory", fx: "hunt" },
  { start: 98.0, end: 102.0, act: "第三幕 · 双生", text: "他们形影不离，永不分离。", tone: "emphasis", fx: "drop", sfxTag: "♪ 战鼓收束 · 庄严钟鸣" },

  // === ACT 4: 温柔刀反转 (1:42.4 - 2:17.0) ===
  { start: 102.8, end: 106.8, act: "第四幕 · 反转", text: "无数个寒冷的夜晚里，", sub: "黑狼总会在雾气中凑近，像个孩子一样低声问：", tone: "ivory", fx: "fade", sfxTag: "♪ 极简八音盒进入" },
  { start: 107.2, end: 109.8, act: "第四幕 · 反转", text: "“羊灵，告诉我一个故事吧。”", align: "right", tone: "amber", fx: "dialogue", sfxTag: "♪ 右声道八音盒（狼灵）" },
  { start: 110.2, end: 114.4, act: "第四幕 · 反转", text: "羊灵便轻轻拂过他的黑毛，念起那句古老的开头：", tone: "ivory", fx: "fade" },
  { start: 114.8, end: 118.4, act: "第四幕 · 反转", text: "“从前，有一个苍白的男人，留着一头黑发……”", align: "left", tone: "teal", fx: "dialogue", sfxTag: "♪ 左声道八音盒（羊灵）" },
  { start: 118.8, end: 120.6, act: "第四幕 · 反转", text: "“他很孤单吗？”", align: "right", tone: "amber", fx: "dialogue" },
  { start: 121.0, end: 122.8, act: "第四幕 · 反转", text: "“是的，他很孤单。”", align: "left", tone: "teal", fx: "dialogue" },
  { start: 123.2, end: 125.6, act: "第四幕 · 反转", text: "“那他为什么，要把自己劈成两半？”", align: "right", tone: "amber", fx: "dialogue" },
  { start: 126.0, end: 128.4, act: "第四幕 · 反转", text: "“为了永远……都有一个朋友。”", align: "left", tone: "teal", fx: "dialogue" },
  { start: 130.0, end: 131.9, act: "第四幕 · 反转", text: "最温柔，也最让人心酸的是——", tone: "ivory", fx: "hush", sfxTag: "★ 二次真空静谧 · 独声慢心跳" },
  { start: 132.0, end: 136.8, act: "第四幕 · 反转", text: "他们早已忘了，故事里那个独自拿起斧头的苍白男人，", sub: "其实就是他们自己。", tone: "emphasis", fx: "twist", sfxTag: "♥ 大提琴深沉涌起（全片泪点）" },

  // === EPILOGUE: 尾声点题 (2:17.2 - 2:30.0) ===
  { start: 137.2, end: 141.6, act: "尾声 · 点题", text: "所以，如果有一天，你在迷雾尽头，", sub: "看见一只雪白的羊与一头漆黑的狼并肩走来——", tone: "ivory", fx: "fade" },
  { start: 142.0, end: 145.6, act: "尾声 · 点题", text: "别害怕。", sub: "那只是一个害怕孤单的灵魂，送给自己最漫长的陪伴。", tone: "emphasis", fx: "drop" },
  { start: 146.0, end: 150.0, act: "尾声 · 点题", text: "双生之灵", sub: "游戏寓言集 · EP01｜致敬《英雄联盟》永猎双子 · 千珏", tone: "emphasis", fx: "title", sfxTag: "♪ 悠长古钟鸣 · 渐隐黑屏" },
];
