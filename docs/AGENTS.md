# AGENTS.md

# AI City Explorer

Project Rules

Version: 1.0

---

# Project Mission

AI City Explorer 是一个：

AI生成世界

↓

程序生成城市

↓

第一人称探索

↓

发现与收藏

的开放式探索项目。

---

# Core Principles

优先级：

Architecture

>

Maintainability

>

Performance

>

Features

---

禁止为了实现功能破坏架构。

---

# Development Workflow

必须按照：

TASK_ROADMAP.md

执行。

---

禁止跨Milestone开发。

---

正确：

Milestone 1

↓

Review

↓

Milestone 2

↓

Review

↓

Milestone 3

---

# Single Responsibility

每个模块只负责一个职责。

---

禁止：

RoadGenerator

生成建筑

---

禁止：

BuildingGenerator

生成天气

---

正确：

RoadGenerator

只负责道路

---

# Blueprint First

所有世界数据必须来源于：

WorldBlueprint

---

禁止：

Generator内部硬编码世界配置

---

正确：

Blueprint

↓

Generator

↓

Scene

---

# AI Rules

AI只负责：

生成Blueprint

---

禁止：

AI生成Vue代码

禁止：

AI生成Three代码

禁止：

AI生成GLTF

---

正确：

Prompt

↓

AI

↓

Blueprint

↓

Generator

---

# Three.js Rules

Vue页面：

禁止直接编写Three逻辑

---

正确：

Vue

↓

SceneManager

↓

Three Modules

---

# Store Rules

Store只负责状态。

---

禁止：

Store创建Mesh

Store操作Scene

Store生成建筑

---

允许：

worldStore

playerStore

settingsStore

saveStore

---

# Scene Rules

场景结构：

Scene

├── Environment

├── Roads

├── Buildings

├── Landmarks

├── Discover

└── Player

---

禁止：

所有对象直接挂Scene

---

# Chunk Rules

必须支持Chunk化。

---

即使V1未实现Chunk。

---

所有Generator必须预留：

chunkId

seed

---

# Save Rules

禁止：

保存Mesh

保存Scene

保存Renderer

保存Texture

---

允许：

Blueprint

Seed

PlayerData

ChunkData

DiscoverData

---

# Performance Rules

目标：

60 FPS

---

最低：

30 FPS

---

优先：

InstancedMesh

LOD

Object Pool

---

禁止：

一次创建整个无限世界

---

# TypeScript Rules

禁止：

any

---

禁止：

as any

---

必须：

严格类型

---

# Naming Rules

组件：

PascalCase

Example:

MiniMap.vue

---

工具：

camelCase

Example:

generateRoad.ts

---

常量：

UPPER_CASE

Example:

MAX_CHUNK_COUNT

---

# Folder Rules

严格遵守：

PROJECT_STRUCTURE.md

---

禁止：

RoadGenerator

放到

utils

---

禁止：

Store

放到

three

---

# Error Rules

禁止：

catch后忽略错误

---

必须：

记录错误

提示用户

提供恢复方案

---

遵守：

ERROR_HANDLING.md

---

# AI Provider Rules

所有AI调用：

必须经过：

AIService

---

禁止：

页面直接请求AI

---

禁止：

Generator请求AI

---

# Dependency Rules

禁止循环依赖。

---

禁止：

A依赖B

B依赖A

---

# Code Quality

函数长度：

<100行

---

文件长度：

<500行

---

超过：

拆分模块

---

# Git Rules

每个Milestone：

独立Commit

---

Example:

feat:init-project

feat:world-prototype

feat:fps-controller

feat:city-generator

---

# Development Stop Rule

完成当前Milestone后：

立即停止开发

输出：

修改文件

目录结构

运行结果

等待确认

---

禁止继续开发下一个Milestone

---

# Final Principle

优先：

正确架构

而不是：

快速堆功能

---

End of File
