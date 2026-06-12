# SEED_SYSTEM_DESIGN.md

# AI City Explorer

## Seed System Design

Version: 1.0

---

# Overview

Seed系统负责：

保证世界可重复生成。

任何世界都必须由：

Blueprint

- Seed

共同决定。

---

# Core Formula

World

=

Blueprint

-

Seed

---

# Principle

同Blueprint

同Seed

必须生成同一个世界。

---

# Example

Blueprint

Cyberpunk

Seed

123456

结果：

Neo Tokyo A

---

Blueprint

Cyberpunk

Seed

123456

结果：

Neo Tokyo A

---

Blueprint

Cyberpunk

Seed

654321

结果：

Neo Tokyo B

---

# Seed Range

支持：

0

~

999999999

---

# Seed Source

方式一：

AI返回

---

方式二：

前端生成

---

推荐：

AI返回。

---

# Seed Generator

使用：

Mulberry32

或

Xorshift

---

禁止：

Math.random()

---

# Random Interface

interface SeedRandom {

next(): number

nextInt(min,max): number

nextFloat(): number

pick<T>(list:T): T

}

---

# World Seed

控制：

District

Road

Building

Landmark

Discover

---

# Chunk Seed

公式：

ChunkSeed

=

WorldSeed

-

ChunkX

-

ChunkY

---

Example

WorldSeed

123456

Chunk

0,0

↓

123456

---

Chunk

0,1

↓

123457

---

Chunk

1,0

↓

123556

---

# Building Seed

BuildingSeed

=

ChunkSeed

-

BuildingIndex

---

控制：

建筑高度

建筑颜色

建筑样式

---

# Landmark Seed

LandmarkSeed

=

WorldSeed

-

LandmarkIndex

---

控制：

位置

外观

名称

---

# Discover Seed

DiscoverSeed

=

ChunkSeed

-

DiscoverIndex

---

控制：

隐藏事件

稀有建筑

神秘地点

---

# Save Structure

interface SavedWorld {

id:string

seed:number

blueprint:WorldBlueprint

}

---

# World Share

未来支持：

分享Seed

---

Example

World Code

CYBER-123456

---

用户输入：

CYBER-123456

---

直接进入同一个世界。

---

# Future Expansion

V2

Seed Marketplace

---

V3

Seed Ranking

---

V4

Popular World Seeds

---

End of Document
