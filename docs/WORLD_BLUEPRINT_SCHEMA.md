# WORLD_BLUEPRINT_SCHEMA.md

# Version

```json
{
  "version": "1.0.0"
}
```

---

# Blueprint目标

Blueprint 是 AI 与游戏引擎之间唯一通信协议。

原则：

AI负责设计。

Generator负责实现。

禁止 AI 直接生成 Three.js 代码。

禁止 AI 直接生成模型。

AI 只能生成 Blueprint。

---

# 顶层结构

```ts
interface WorldBlueprint {
  version: string

  seed: number

  world: WorldConfig

  environment: EnvironmentConfig

  roads: RoadConfig

  buildings: BuildingConfig

  landmarks: LandmarkConfig[]

  discover: DiscoverConfig
}
```

---

# WorldConfig

```ts
interface WorldConfig {
  name: string

  theme: string

  description: string

  size: 'small' | 'medium' | 'large'

  chunkSize: number
}
```

---

# EnvironmentConfig

```ts
interface EnvironmentConfig {
  time: 'day' | 'sunset' | 'night'

  weather: 'sunny' | 'cloudy' | 'rain' | 'snow'

  fog: boolean

  temperature: number

  skyStyle: string
}
```

---

# RoadConfig

```ts
interface RoadConfig {
  density: number

  width: number

  complexity: number
}
```

范围：

```text
density
0~1

width
1~10

complexity
0~1
```

---

# BuildingConfig

```ts
interface BuildingConfig {
  density: number

  style: string

  minHeight: number

  maxHeight: number

  colorPalette: string[]
}
```

---

# LandmarkConfig

```ts
interface LandmarkConfig {
  id: string

  name: string

  type: string

  rarity: 'common' | 'rare' | 'legendary'

  position?: {
    x: number
    z: number
  }
}
```

---

# DiscoverConfig

```ts
interface DiscoverConfig {
  enabled: boolean

  eventRate: number

  hiddenLocations: number
}
```

---

# Theme规范

允许值：

```text
cyberpunk

future_city

seaside_town

cultivation

steampunk
```

V1禁止新增主题。

---

# Seed规范

所有世界必须拥有Seed。

```ts
seed: number
```

要求：

同一个 Seed

同一个 Blueprint

必须生成同一个世界。

---

# Landmark规范

V1最多：

```text
5个
```

地标。

其中：

```text
1个传奇地标

2个稀有地标

2个普通地标
```

---

# AI返回示例

```json
{
  "version": "1.0.0",

  "seed": 982341,

  "world": {
    "name": "Neo Tokyo",
    "theme": "cyberpunk",
    "description": "A rainy cyberpunk megacity",
    "size": "large",
    "chunkSize": 100
  },

  "environment": {
    "time": "night",
    "weather": "rain",
    "fog": true,
    "temperature": 18,
    "skyStyle": "neon"
  },

  "roads": {
    "density": 0.8,
    "width": 4,
    "complexity": 0.7
  },

  "buildings": {
    "density": 0.9,
    "style": "highrise",
    "minHeight": 20,
    "maxHeight": 150,
    "colorPalette": ["#00FFFF", "#FF00FF"]
  },

  "landmarks": [],

  "discover": {
    "enabled": true,
    "eventRate": 0.05,
    "hiddenLocations": 3
  }
}
```
