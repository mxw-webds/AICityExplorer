# Visual Polish System Design

Version: 1.0.0

Status: Approved

---

# 1. 目标

提升世界视觉表现力。

本系统不负责：

- 建筑生成
- Chunk管理
- Save系统

本系统负责：

- Bloom
- Wet Surface
- Hologram Billboard
- Event Beacon
- Photo Mode
- Skyline Layer
- Atmosphere Particle

---

# 2. 系统架构

VisualPolishManager

↓

PostProcessingController

WetSurfaceSystem

BillboardSystem

SkylineSystem

EventBeaconSystem

PhotoModeSystem

AtmosphereParticleSystem

---

# 3. 设计原则

Visual Polish 不得影响：

- Chunk FPS
- Save System
- Theme System

所有效果可关闭。

---

# 4. 模块列表

## Post Processing

负责：

- Bloom
- Tone Mapping
- Color Grading
- Vignette

---

## Wet Surface

负责：

- 雨天地面反射
- 建筑反光

---

## Billboard

负责：

- 全息广告牌

---

## Skyline

负责：

- 城市天际线

---

## Event Beacon

负责：

- 事件光柱

---

## Photo Mode

负责：

- 拍照模式

---

## Atmosphere Particle

负责：

- 漂浮粒子
- 能量粒子

---

# 5. Theme联动

Cyberpunk

↓

Bloom++
Rain++
Billboard++

Cultivation

↓

Fog++
Spirit++

Seaside

↓

Sunset++
Wind++

---

# 6. 验收标准

✓ Bloom生效

✓ 雨天反射

✓ 广告牌显示

✓ 天际线显示

✓ 光柱显示

✓ Photo Mode正常

✓ FPS ≥ 60