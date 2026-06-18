# Asset Pipeline Design

Version: 1.0.0

Status: Approved

Owner: AI City Explorer

---

# 1. 目标

建立统一资源管理系统。

解决：

- 模型重复加载
- 贴图重复加载
- 音频重复加载
- 内存无法释放
- Theme资源管理混乱

问题。

所有资源必须通过 Asset Pipeline 访问。

禁止业务层直接使用 Loader。

---

# 2. 支持资源类型

## Model

支持：

- GLB
- GLTF

示例：

cyber_building_01.glb

---

## Texture

支持：

- PNG
- JPG
- WEBP

示例：

cyber_wall_01.png

---

## Audio

支持：

- MP3
- WAV
- OGG

示例：

discover_event.mp3

---

# 3. 目录规范

src/assets

├── models
│
├── textures
│
├── audio
│
└── icons

---

# 4. 系统架构

AssetManager

↓

AssetRegistry

↓

Loader Layer

↓

Cache Layer

↓

Pool Layer

↓

Game System

---

# 5. 核心模块

## AssetManager

统一资源入口。

职责：

- 注册资源
- 获取资源
- 预加载资源
- 卸载资源

API：

register()

load()

preload()

dispose()

getModel()

getTexture()

getAudio()

---

## AssetRegistry

资源注册表。

职责：

维护资源映射。

例如：

cyber_building_01

↓

/assets/models/cyberpunk/building_01.glb

---

示例：

{
  id: "cyber_building_01",
  type: "model",
  path: "/assets/models/cyberpunk/building_01.glb"
}

---

## ModelLoader

职责：

加载：

- GLB
- GLTF

底层：

GLTFLoader

---

## TextureLoader

职责：

加载：

PNG

JPG

WEBP

---

## AudioLoader

职责：

加载：

MP3

WAV

OGG

---

## ModelPool

职责：

对象池管理。

避免频繁：

new

dispose

提升性能。

API：

acquire()

release()

clear()
