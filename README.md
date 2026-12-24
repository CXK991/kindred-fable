# EP01《双生之灵 · 千珏》2D 绘本骨骼动画短片工坊（Kindred Fable Studio）

对标 B 站「微光丨Glimmer」× Kurzgesagt / 《海洋之歌》风格的 **纯代码驱动 2D 扁平矢量骨骼动画** 短片生产工坊，首集改编自拳头官方宇宙正史（苍白男人起源 + 官方短篇《完美的临终》+ 《木秀于林》终章对白）。

## 🎬 核心实时动画 Demo（直接浏览器打开即可播放）

| 预览文件 | 时长 | 内容与亮点 | 状态 |
| :--- | :--- | :--- | :--- |
| [`demos/ep01_studio_art_42s.html`](demos/ep01_studio_art_42s.html) | `42s` | **上篇 · 起源自劈（绘本精修版）**：异色瞳慢镜睁眼 → 瓦片古村与串灯 → 伸手被拒与 3 秒心碎褪灰 → 萤火森鹿 → 日月轮转千年 → 真空慢雪挥斧劈出羊灵与狼灵 | ✅ 画风已拍板 |
| [`demos/ep01_part2_good_death_80s.html`](demos/ep01_part2_good_death_80s.html) | `80s` | **下篇 · 官方正史《完美的临终》（纯视听无旁白）**：星环变形荒野马车油灯 → 少女玛迦遇千珏（惊喘 + 狼吼磕牙）→ 暴雨狂奔变形王宫红幕 → 白发名伶谢幕 → **6 秒真空静音** → **180° 反打 5 排近百张观众逐排点亮羊狼面具** → 破晓晨曦闭环 | 🔎 导演把关中 |
| [`demos/index.html`](demos/index.html) | — | 一键导航页（含历史里程碑存档 `demos/archive/`） | 🧭 导航入口 |

## 📚 导演规范与剧本资产

- [`PREFERENCES.md`](PREFERENCES.md)：导演全部已赞同规范与避坑红线（绘本精修画风、慢燃呼吸配速、纯视听无旁白、零视频内悬浮气泡、Chrome 多帧质检等）
- [`docs/ep01_kindred_2d_director_bible.md`](docs/ep01_kindred_2d_director_bible.md)：对标 B 站百万爆款拉片拆解 & EP01 全片 2:32 导演制作圣经
- [`docs/ep01_kindred_script_v3_canon.md`](docs/ep01_kindred_script_v3_canon.md)：100% 拳头官方正史分镜剧本
- [`docs/game_fable_video_blueprint.md`](docs/game_fable_video_blueprint.md)：游戏背景故事寓言赛道全链路规划蓝图

## 🛠️ Remotion 渲染工程

本仓库同时包含完整的 Remotion + TypeScript 渲染工程模板（`src/`、`scripts/`、`public/`）：

```bash
npm install
npm run dev
```

> 审批阶段采用自包含 HTML5 Canvas + WebAudio 零依赖网页实时预览；全片定稿后将无缝迁移至 Remotion 渲染 1080p 60fps 16:9 B 站成片与 9:16 竖屏版。
