# WORLD_EXPANSION_ROADMAP.md

# AI City Explorer

## Phase 2 - World Expansion

Version: 1.0

---

# Overview

Phase 1 已完成：

AI生成世界

↓

城市生成

↓

第一人称探索

↓

Discover

↓

Save

---

Phase 2目标：

增强可玩性

增强探索体验

增强分享传播能力

增强世界差异化

---

# Phase Goals

玩家能够：

生成不同风格世界

发现独特内容

收藏发现

截图分享

分享世界

---

# Milestone 9

Theme Expansion System

预计：

5 Days

---

# Goal

支持多主题世界。

---

# Supported Themes

Cyberpunk

Future City

Cultivation

Steampunk

Seaside Town

---

# New Modules

ThemeFactory

ThemeConfig

ThemeAssets

ThemeEnvironment

---

# Theme Content

每个主题必须拥有：

独立建筑风格

独立颜色体系

独立天空

独立天气

独立地标

独立Discover事件

---

# Acceptance

输入：

赛博东京

↓

生成赛博朋克城市

---

输入：

仙侠宗门

↓

生成修仙世界

---

输入：

海边小镇

↓

生成海滨小镇

---

# Milestone 10

Landmark System 2.0

预计：

4 Days

---

# Goal

地标升级为大型区域。

---

# New Structures

LandmarkArea

LandmarkEvent

LandmarkTrigger

---

# Area Size

500m

~

1000m

---

# Examples

Cyberpunk

Hologram Tower District

---

Cultivation

Heaven Sword Peak

---

Steampunk

Great Steam Engine

---

# Discovery Trigger

进入区域

↓

自动发现

---

# Acceptance

玩家进入区域

自动触发发现事件

---

# Milestone 11

Discover Event System

预计：

5 Days

---

# Goal

从发现建筑

升级为发现事件

---

# Event Types

Secret Market

Underground Lab

Ancient Ruin

Mystery Merchant

Time Rift

Hidden Temple

---

# Rarity

Common

Rare

Legendary

---

# Event Structure

interface DiscoverEvent {

id:string

title:string

description:string

rarity:string

trigger:string

reward:string

}

---

# Trigger Types

Enter Area

Reach Landmark

Interact Object

Random Trigger

---

# Acceptance

探索过程中

持续出现随机事件

---

# Milestone 12

World Album System

预计：

3 Days

---

# Goal

建立收藏系统。

---

# Collections

World Collection

Landmark Collection

Discover Collection

Screenshot Collection

---

# Data Structure

interface Album {

worlds:[]
landmarks:[]
discoveries:[]
screenshots:[]

}

---

# Features

查看历史世界

查看发现记录

查看截图

查看地标

---

# Acceptance

所有发现内容永久保存

---

# Milestone 13

Screenshot System

预计：

2 Days

---

# Goal

支持高质量截图。

---

# Features

Hide HUD

Free Camera

Screenshot Button

Auto Composition

---

# Shortcut

P

---

# Output

PNG

---

# Future

4K Screenshot

Photo Mode

---

# Acceptance

玩家可以保存世界截图

---

# Milestone 14

World Share System

预计：

3 Days

---

# Goal

分享世界。

---

# Share Data

Blueprint

*

Seed

---

# Example

CYBER-827362

---

# Share Flow

Generate World

↓

Create Share Code

↓

Copy

↓

Other Player Import

---

# Import Flow

Input Share Code

↓

Restore Blueprint

↓

Restore Seed

↓

Generate World

---

# Acceptance

两个玩家进入相同世界

---

# Phase 2 Deliverables

Theme System

Landmark 2.0

Discover Events

World Album

Screenshot System

World Share

---

# Success Criteria

玩家能够：

生成不同风格世界

↓

探索世界

↓

发现秘密

↓

收藏内容

↓

截图

↓

分享世界

↓

朋友进入同一个世界

---

# Next Phase

Phase 3

Create Mode

支持：

玩家建造

玩家编辑城市

玩家创造世界

---

End of Document
