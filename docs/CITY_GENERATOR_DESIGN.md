# CITY_GENERATOR_DESIGN.md

# AI City Explorer

## City Generator Design

Version: 1.0

---

# Overview

City Generator负责将：

WorldBlueprint

转换为：

可运行Three.js世界

流程：

Prompt

↓

Blueprint

↓

World Generator

↓

Chunk Generator

↓

Scene

---

# Generator Pipeline

WorldBlueprint

↓

Seed Generator

↓

District Generator

↓

Road Generator

↓

Building Generator

↓

Landmark Generator

↓

Environment Generator

↓

Discover Generator

↓

Chunk Streaming

---

# World Generation Order

必须按照以下顺序：

1. Seed
2. District
3. Road
4. Building
5. Landmark
6. Environment
7. Discover
8. Runtime Systems

禁止改变顺序。

---

# Seed Generator

目标：

保证世界可重复生成。

输入：

seed

输出：

SeedRandom

规则：

同Seed

同Blueprint

必须生成同一个世界。

---

# District Generator

目标：

决定城市区域分布。

支持区域：

Residential

Commercial

Industrial

Entertainment

Landmark

---

# District Size

Small

20%

Medium

40%

Large

60%

---

# Theme District Rules

Cyberpunk

Commercial 50%

Residential 20%

Industrial 20%

Landmark 10%

---

Future City

Commercial 35%

Residential 35%

Industrial 10%

Landmark 20%

---

Cultivation

Residential 40%

Landmark 40%

Commercial 10%

Industrial 10%

---

Steampunk

Industrial 40%

Commercial 30%

Residential 20%

Landmark 10%

---

Seaside Town

Residential 50%

Commercial 20%

Entertainment 20%

Landmark 10%

---

# Road Generator

Road Types

Main Road

Secondary Road

Path

---

Main Road Width

8

---

Secondary Road Width

4

---

Path Width

2

---

Road Density

Blueprint.roads.density

控制道路数量。

---

Road Complexity

Blueprint.roads.complexity

控制弯曲程度。

---

# Building Generator

目标：

填充道路之间区域。

---

Building Types

Residential

Office

Shop

Factory

Temple

Tower

---

Building Height Formula

Random

between

minHeight

maxHeight

---

Theme Height Rules

Cyberpunk

20 - 150

---

Future City

10 - 120

---

Cultivation

5 - 40

---

Steampunk

10 - 60

---

Seaside

3 - 20

---

# Building Variations

每种建筑：

至少3种变体。

避免重复感。

---

# Landmark Generator

目标：

生成独特地标。

---

Landmark Rules

Common

2

Rare

2

Legendary

1

---

Total

5

---

Cyberpunk

Legendary

Hologram Tower

Rare

AI Shrine

Sky Rail Station

Common

Neon Plaza

Data Center

---

Cultivation

Legendary

Heaven Sword Peak

Rare

Cloud Palace

Immortal Tower

Common

Tea Pavilion

Spirit Market

---

Future City

Legendary

Fusion Core

Rare

Sky Garden

Quantum Center

Common

Transit Hub

Solar Tower

---

Steampunk

Legendary

Great Steam Engine

Rare

Clock Tower

Airship Dock

Common

Gear Factory

Steam Station

---

Seaside

Legendary

White Lighthouse

Rare

Ocean Observatory

Coral Garden

Common

Fishing Dock

Sea Market

---

# Environment Generator

Time

Day

Sunset

Night

---

Weather

Sunny

Cloudy

Rain

Snow

---

Fog

True

False

---

# Lighting

Day

Directional Light

---

Night

Directional Light

-

Point Lights

---

Cyberpunk

大量Point Lights

---

# Discover Generator

目标：

增强探索感。

---

Discover Types

Hidden Building

Hidden Cave

Secret Market

Underground Lab

Ancient Ruin

---

Spawn Rate

5%

per Chunk

---

Legendary Discover

1%

per World

---

# Chunk System

Chunk Size

100 x 100

---

Chunk Structure

Chunk

├── Roads

├── Buildings

├── Landmarks

├── Discover

└── Environment

---

# Chunk Loading

Player Position

↓

Calculate Chunk

↓

Load Nearby Chunks

---

Active Chunks

3 x 3

---

Maximum

9

Chunks

---

# Chunk Unload

Distance > 2 Chunks

↓

Unload

---

# Performance Rules

Single Chunk

Max Buildings

100

---

Visible Buildings

1000

---

Draw Calls

< 300

---

Target FPS

60

---

Minimum FPS

30

---

# Future Expansion

V2

Create System

支持玩家建造。

---

V3

World Evolution

支持世界成长。

---

V4

NPC Agent

支持自主NPC。

---

V5

Civilization

支持文明系统。

---

End of Document
