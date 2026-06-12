# AI City Explorer - V1.0 PRD

# 1. 项目概述

## 1.1 项目名称

AI City Explorer

---

## 1.2 产品定位

用户输入一句话。

AI生成世界蓝图。

程序化生成一个可探索的3D世界。

用户进入世界自由探索。

---

## 1.3 产品核心体验

```text
输入 Prompt
↓
AI 生成 Blueprint
↓
Three.js 生成世界
↓
第一人称探索
↓
Discover 隐藏内容
↓
截图分享
```

---

## 1.4 核心关键词

AI
3D
Procedural Generation
Infinite World
Explore
Discover
Sandbox

---

# 2. MVP目标

第一版本必须完成：

- Prompt 输入
- AI Blueprint 生成
- 程序化城市生成
- 第一人称探索
- Chunk 无限地图
- Discover 系统
- 截图保存
- 本地存档

不做：

- 登录
- 数据库
- 联机
- NPC Agent
- 后端系统

---

# 3. 技术架构

## 3.1 技术栈

```text
Vue3
TypeScript
Vite
Pinia
TresJS
Three.js
cannon-es
DeepSeek API
LocalStorage
```

---

## 3.2 项目架构

```text
用户 Prompt
        ↓
DeepSeek
        ↓
Blueprint(JSON)
        ↓
World Generator
        ↓
Three.js Scene
        ↓
FPS Explore
```

---

# 4. 页面结构

```text
/
├── Home
├── Loading
└── World
```

---

# 5. 首页设计

## 5.1 页面结构

```text
LOGO

AI City Explorer

Prompt 输入框

热门主题

历史记录

开始生成按钮
```

---

## 5.2 Prompt 输入

### 示例

```text
雨夜赛博东京
未来上海
修仙宗门
天空之城
海边度假小镇
```

---

## 5.3 热门主题

```ts
const themes = ['赛博朋克', '未来都市', '修仙宗门', '天空之城', '蒸汽朋克', '海边小镇']
```

---

## 5.4 历史记录

存储：

```text
localStorage
```

最大数量：

```text
20
```

---

# 6. Loading页面

## 6.1 Loading流程

```text
解析 Prompt

生成 Blueprint

创建道路

创建建筑

创建天气

创建地标

进入世界
```

---

# 7. World页面

## 7.1 页面UI

```text
MiniMap

WorldName

FPS

ScreenshotButton

Crosshair

SettingButton
```

---

# 8. AI Blueprint系统

## 8.1 输入

```text
雨夜赛博东京
```

---

## 8.2 AI Prompt

```text
你是一名世界设计师。

根据用户输入生成一个城市蓝图。

返回 JSON。

字段：

worldName
theme
weather
time
roadDensity
buildingDensity
buildingHeight
treeDensity
fog
landmarks

不要返回解释。
```

---

## 8.3 返回结构

```json
{
  "worldName": "Neo Tokyo",

  "theme": "cyberpunk",

  "weather": "rain",

  "time": "night",

  "roadDensity": 0.8,

  "buildingDensity": 0.9,

  "treeDensity": 0.1,

  "fog": true,

  "buildingHeight": {
    "min": 30,
    "max": 150
  },

  "landmarks": ["Hologram Tower", "Sky Rail Station"]
}
```

---

# 9. 数据结构

## 9.1 WorldBlueprint

```ts
interface WorldBlueprint {
  worldName: string

  theme: string

  weather: string

  time: string

  roadDensity: number

  buildingDensity: number

  treeDensity: number

  fog: boolean

  landmarks: string[]

  buildingHeight: {
    min: number
    max: number
  }
}
```

---

# 10. 世界生成系统

# 10.1 WorldGenerator

```text
WorldGenerator

├── RoadGenerator
├── BuildingGenerator
├── WeatherGenerator
├── SkyGenerator
├── LandmarkGenerator
└── ChunkGenerator
```

---

# 11. RoadGenerator

## 功能

生成：

- 主干道
- 十字路
- 支路

---

## 输入

```ts
roadDensity
```

---

# 12. BuildingGenerator

## 功能

生成：

- 商业楼
- 办公楼
- 住宅楼

---

## 输入

```ts
buildingDensity
buildingHeight
```

---

# 13. SkyGenerator

支持：

- 白天
- 黄昏
- 夜晚

---

# 14. WeatherGenerator

支持：

- 晴天
- 阴天
- 下雨
- 大雪

---

# 15. LandmarkGenerator

根据主题生成地标。

例如：

赛博朋克：

- 全息塔
- AI神社
- 空轨站

修仙：

- 悬空岛
- 灵剑塔
- 云海宫殿

---

# 16. 第一人称探索系统

# 16.1 PC控制

```text
WASD
移动

Mouse
视角旋转

Space
跳跃

Shift
加速

F
飞行模式
```

---

# 17. Discover系统

## 17.1 Discover目标

增强探索感。

---

## 17.2 随机发现

每个Chunk：

```text
5%概率
```

生成：

- 隐藏建筑
- 废弃实验室
- 神秘商店
- 地下空间

---

## 17.3 Discover记录

```ts
interface DiscoverItem {
  id: string

  name: string

  time: number

  chunkId: string
}
```

---

# 18. Chunk无限地图系统

## 18.1 Chunk大小

```text
100 x 100
```

---

## 18.2 加载范围

```text
3 x 3
```

---

## 18.3 加载逻辑

```text
玩家进入新区块

↓

自动生成Chunk
```

---

## 18.4 卸载逻辑

```text
玩家远离Chunk

↓

自动销毁
```

---

# 19. Screenshot系统

## 19.1 功能

支持：

```text
PNG截图
```

---

## 19.2 快捷键

```text
P
```

---

## 19.3 文件命名

```text
worldName_timestamp.png
```

---

# 20. LocalStorage

# 20.1 世界存档

```ts
interface SavedWorld {
  id: string

  blueprint: WorldBlueprint

  createdAt: number
}
```

---

## 20.2 最大存档数量

```text
50
```

---

# 21. 设置系统

```ts
interface Settings {
  quality: 'low' | 'medium' | 'high'

  music: boolean

  shadow: boolean
}
```

---

# 22. 性能目标

首页：

```text
< 2s
```

---

生成时间：

```text
< 5s
```

---

FPS：

```text
60fps
```

最低：

```text
30fps
```

---

# 23. 项目目录结构

```text
src

├── pages

│   ├── Home
│   ├── Loading
│   └── World

├── components

│   ├── PromptInput
│   ├── ThemeCard
│   ├── MiniMap
│   ├── LoadingPanel
│   ├── ScreenshotBtn
│   └── FPSInfo

├── three

│   ├── SceneManager

│   ├── generators
│   │
│   ├── RoadGenerator
│   ├── BuildingGenerator
│   ├── WeatherGenerator
│   ├── SkyGenerator
│   ├── LandmarkGenerator
│   └── ChunkGenerator

│   ├── controls
│   │
│   ├── FPSController
│   └── FlyController

│   └── systems
│
│       ├── DiscoverSystem
│       ├── WorldSystem
│       └── ScreenshotSystem

├── stores

│   ├── worldStore
│   ├── playerStore
│   └── settingStore

├── services

│   ├── aiService
│   └── storageService

└── types
```

---

# 24. Codex开发顺序

## Phase 1

项目初始化

```text
Vue3
TresJS
TypeScript
Pinia
```

---

## Phase 2

Three.js基础场景

---

## Phase 3

FPS控制器

---

## Phase 4

WorldBlueprint类型

---

## Phase 5

DeepSeek API接入

---

## Phase 6

RoadGenerator

---

## Phase 7

BuildingGenerator

---

## Phase 8

SkyGenerator

---

## Phase 9

WeatherGenerator

---

## Phase 10

LandmarkGenerator

---

## Phase 11

ChunkGenerator

---

## Phase 12

DiscoverSystem

---

## Phase 13

ScreenshotSystem

---

## Phase 14

World存档系统

---

## Phase 15

性能优化

---

# 25. V1验收标准

必须完成：

✅ Prompt输入

✅ DeepSeek生成Blueprint

✅ JSON解析

✅ Three.js场景

✅ 程序化道路

✅ 程序化建筑

✅ 昼夜系统

✅ 天气系统

✅ 第一人称控制

✅ Chunk无限地图

✅ Screenshot

✅ LocalStorage存档
