# AI City Explorer Technical Architecture

---

# Core Flow

Prompt

↓

AI Service

↓

Blueprint

↓

World Generator

↓

Scene

↓

Player Explore

---

# Module Layers

UI Layer

↓

Store Layer

↓

Service Layer

↓

Generator Layer

↓

Three.js Layer

---

# Service Layer

AIService

StorageService

ScreenshotService

---

# Generator Layer

RoadGenerator

BuildingGenerator

LandmarkGenerator

WeatherGenerator

ChunkGenerator

DiscoverGenerator

---

# Runtime Systems

WorldSystem

ChunkSystem

PlayerSystem

DiscoverSystem

WeatherSystem

---

# Data Flow

Prompt

↓

Blueprint

↓

Store

↓

Generator

↓

Scene

---

# World Seed

所有世界必须由：

Seed

Blueprint

共同决定

保证可重现

---

# Chunk Lifecycle

Create

↓

Load

↓

Active

↓

Unload

↓

Destroy

---

# Performance Targets

Desktop

60 FPS

Mobile

30 FPS

Scene Draw Calls

< 300

Visible Buildings

< 1000

Chunk Load Time

< 300ms
