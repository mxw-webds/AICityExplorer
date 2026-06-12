# PROJECT_STRUCTURE.md

# AI City Explorer

## Project Structure

Version: 1.0

---

# Goal

统一项目目录结构。

保证：

可维护

可扩展

低耦合

模块化

---

# Root Structure

src

├── app

├── pages

├── components

├── stores

├── services

├── three

├── assets

├── constants

├── types

├── utils

└── router

---

# app

应用初始化。

app

├── App.vue

├── main.ts

└── plugins

---

# pages

页面级模块。

pages

├── Home

├── Loading

└── World

---

# components

通用组件。

components

├── PromptInput

├── ThemeCard

├── MiniMap

├── LoadingPanel

├── FPSInfo

├── DiscoverToast

└── ScreenshotButton

---

# stores

Pinia状态管理。

stores

├── worldStore

├── playerStore

├── settingsStore

└── saveStore

---

# services

业务服务层。

services

├── ai

├── save

├── screenshot

└── storage

---

# services/ai

services/ai

└── aiService.ts

---

# services/save

services/save

├── saveService.ts

├── loadService.ts

└── migrationService.ts

---

# three

Three.js核心逻辑。

three

├── generators

├── systems

├── managers

├── controls

├── entities

├── shaders

└── utils

---

# generators

负责生成内容。

generators

├── DistrictGenerator

├── RoadGenerator

├── BuildingGenerator

├── LandmarkGenerator

├── WeatherGenerator

└── ChunkGenerator

---

# systems

运行时系统。

systems

├── WorldSystem

├── ChunkSystem

├── DiscoverSystem

├── WeatherSystem

└── ScreenshotSystem

---

# managers

全局管理器。

managers

├── SceneManager

├── CameraManager

├── LightManager

└── ResourceManager

---

# controls

控制器。

controls

├── FPSController

└── FlyController

---

# entities

世界实体。

entities

├── Building

├── Landmark

├── Discover

└── Player

---

# shaders

自定义Shader。

shaders

├── FogShader

├── RainShader

└── SkyShader

---

# assets

静态资源。

assets

├── textures

├── models

├── audio

└── icons

---

# constants

常量配置。

constants

├── themes.ts

├── landmarks.ts

└── discover.ts

---

# types

全局类型。

types

├── blueprint.ts

├── chunk.ts

├── save.ts

└── player.ts

---

# Rules

禁止：

Vue页面直接操作Three对象

禁止：

Store调用Three逻辑

禁止：

Generator相互依赖

---

必须：

Blueprint

↓

Generator

↓

Scene

---

End of Document
