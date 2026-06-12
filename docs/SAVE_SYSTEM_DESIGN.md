# SAVE_SYSTEM_DESIGN.md

# AI City Explorer

## Save System Design

Version: 1.0

---

# Overview

Save System负责：

世界存档

玩家数据

Discover记录

设置数据

Chunk持久化

未来云同步

---

# Save Goals

必须支持：

可扩展

可版本升级

兼容旧存档

支持Seed恢复

支持未来Create模式

---

# Save Strategy

V1

LocalStorage

---

V2

IndexedDB

---

V3

Cloud Save

---

# Save Structure

interface SaveFile {

version:string

meta:SaveMeta

world:WorldSave

player:PlayerSave

discover:DiscoverSave

settings:SettingsSave

chunks:ChunkSave

}

---

# SaveMeta

interface SaveMeta {

saveId:string

createdAt:number

updatedAt:number

gameVersion:string

playTime:number

}

---

# WorldSave

interface WorldSave {

seed:number

blueprint:WorldBlueprint

worldAge:number

worldLevel:number

}

---

# PlayerSave

interface PlayerSave {

position:Vector3

rotation:Vector3

currentChunk:string

discoverCount:number

}

---

# DiscoverSave

interface DiscoverSave {

items:DiscoverItem

}

---

# DiscoverItem

interface DiscoverItem {

id:string

name:string

rarity:string

chunkId:string

discoveredAt:number

}

---

# SettingsSave

interface SettingsSave {

quality:"low"|"medium"|"high"

shadow:boolean

music:boolean

sound:boolean

renderDistance:number

}

---

# ChunkSave

interface ChunkSave {

id:string

seed:number

modified:boolean

playerObjects:PlayerObject

discoverState:DiscoverState

}

---

# PlayerObject

未来Create模式使用。

interface PlayerObject {

id:string

type:string

position:Vector3

rotation:Vector3

scale:Vector3

createdAt:number

}

---

# DiscoverState

interface DiscoverState {

discoverId:string

discovered:boolean

}

---

# Save Slot

V1支持：

5个世界存档

---

# Save Naming

默认：

WorldName_Date

---

Example

NeoTokyo_2026_06_10

---

# Auto Save

每：

60秒

自动保存一次。

---

# Manual Save

支持：

ESC Menu

↓

Save World

---

# Save Trigger

以下行为自动触发保存：

Discover

进入新Chunk

设置变更

Create模式修改

---

# Serialization

必须：

JSON序列化

---

禁止：

直接存Three对象

---

正确：

position

rotation

scale

转换为普通数据结构

---

# Compression

V1

不压缩

---

V2

LZ-string

---

V3

Binary Save

---

# Version Control

所有存档必须包含：

version

---

Example

"1.0.0"

---

# Migration System

未来升级：

旧存档

↓

Migration

↓

新结构

---

Example

1.0.0

↓

1.1.0

新增：

playerInventory

---

Migration自动补充默认值

---

# Backup System

V2开始：

自动备份最近3次存档

---

# Corrupted Save

读取失败：

自动恢复最近备份

---

# Save Size Budget

V1目标：

单世界存档

< 1MB

---

# Chunk Persistence

V1：

仅保存修改Chunk

---

未修改Chunk：

通过Seed重新生成

---

# Save Flow

World Running

↓

Collect Runtime Data

↓

Serialize

↓

SaveFile

↓

Storage

---

# Load Flow

Read SaveFile

↓

Validate Version

↓

Restore Blueprint

↓

Restore Seed

↓

Restore Player

↓

Restore Discover

↓

Restore Modified Chunks

↓

Generate World

---

# Cloud Save

V3开始支持：

上传：

SaveFile

---

支持：

多设备同步

---

# Share World

未来支持：

仅分享：

Blueprint

-

Seed

---

不分享：

PlayerData

---

# Future Expansion

V2

Create Mode Save

---

V3

NPC Data Save

---

V4

Civilization Save

---

V5

Multiverse Save

---

# Important Rules

禁止：

保存Three.Mesh

保存Scene

保存Renderer

保存Texture

---

必须：

保存纯数据

---

正确：

Blueprint

Seed

Position

Rotation

DiscoverState

PlayerObjects

---

# Final Principle

世界

=

Blueprint

-

Seed

-

Modified Chunks

-

Player Data

---

End of Document
