# Environment System Design

Version: 1.0.0

Status: Approved

Owner: AI City Explorer

---

# 1. 目标

构建统一环境系统。

负责管理：

* 天空
* 光照
* 雾效
* 天气
* 粒子
* 时间

提升世界沉浸感。

支持 Theme 环境差异化。

---

# 2. 设计原则

环境系统独立于：

* Chunk System
* Save System
* Discover System
* Building System

通过 Theme 驱动环境配置。

---

# 3. 系统架构

EnvironmentManager

↓

ThemeEnvironmentPack

↓

SkySystem

LightingSystem

FogSystem

WeatherSystem

ParticleSystem

TimeSystem

---

# 4. EnvironmentManager

统一环境入口。

职责：

* 初始化环境
* 切换 Theme
* 更新环境
* 销毁环境

API：

```ts
initialize()

update(delta)

applyTheme(theme)

dispose()
```

---

# 5. Theme Environment Pack

每个 Theme 拥有独立环境配置。

示例：

```ts
interface ThemeEnvironmentPack {

sky: SkyConfig

lighting: LightingConfig

fog: FogConfig

weather: WeatherConfig

particle: ParticleConfig

}
```

---

# 6. Sky System

负责：

* 天空颜色
* 渐变天空
* 星空
* 太阳
* 月亮

---

支持：

Gradient Sky

Star Field

Sun

Moon

---

API：

```ts
setSky()

updateSky()

dispose()
```

---

# 7. Lighting System

负责：

Ambient Light

Directional Light

Hemisphere Light

---

API：

```ts
setLighting()

updateLighting()

dispose()
```

---

LightingConfig

```ts
interface LightingConfig {

ambientColor:string

ambientIntensity:number

directionalColor:string

directionalIntensity:number

hemisphereSky:string

hemisphereGround:string

}
```

---

# 8. Fog System

负责：

世界远景雾化。

提升氛围。

隐藏远处细节。

---

支持：

Fog

FogExp2

---

API：

```ts
setFog()

updateFog()

dispose()
```

---

FogConfig

```ts
interface FogConfig {

enabled:boolean

color:string

density:number

near:number

far:number

}
```

---

# 9. Time System

世界时间管理器。

---

支持：

Morning

Day

Evening

Night

---

WorldTime

```ts
enum WorldTime {

Morning,

Day,

Evening,

Night

}
```

---

API：

```ts
setTime()

getTime()

tick()
```

---

预留：

昼夜循环

季节循环

---

# 10. Weather System

管理天气。

---

支持：

Clear

Cloudy

Rain

Fog

Storm

---

WeatherType

```ts
enum WeatherType {

Clear,

Cloudy,

Rain,

Fog,

Storm

}
```

---

API：

```ts
setWeather()

getWeather()

update()
```

---

# 11. Particle System

统一粒子管理。

---

支持：

Rain

Fog

Dust

Magic

Snow

---

API：

```ts
spawn()

clear()

update()
```

---

# 12. Theme 默认配置

## Cyberpunk

```ts
{
 sky:"night",
 weather:"rain",
 fog:"#1a2d5f",
 particle:"rain"
}
```

特点：

* 夜晚
* 蓝紫色雾
* 雨滴
* 赛博城市

---

## Cultivation

```ts
{
 sky:"day",
 weather:"clear",
 fog:"#ffffff",
 particle:"spirit"
}
```

特点：

* 云海
* 阳光
* 灵气粒子

---

## Seaside

```ts
{
 sky:"sunset",
 weather:"cloudy",
 fog:"#bfe8ff",
 particle:"wind"
}
```

特点：

* 海边日落
* 微风

---

## Future

```ts
{
 sky:"future",
 weather:"clear",
 fog:"#88d8ff",
 particle:"energy"
}
```

特点：

* 科幻天空
* 能量粒子

---

## Steampunk

```ts
{
 sky:"smoke",
 weather:"fog",
 fog:"#887766",
 particle:"steam"
}
```

特点：

* 蒸汽烟雾
* 工业风

---

# 13. Theme 切换流程

Theme

↓

EnvironmentManager

↓

ThemeEnvironmentPack

↓

Sky

Lighting

Fog

Weather

Particle

↓

Scene

---

# 14. Debug Panel

开发模式提供：

Environment Debug

---

支持：

切换 Theme

切换天气

切换时间

切换雾效

切换粒子

---

仅开发环境启用。

---

# 15. Screenshot 集成

截图必须包含：

* Sky
* Fog
* Lighting
* Weather
* Particle

确保截图具备完整环境效果。

---

# 16. Save System 集成

当前版本：

无需保存天气。

无需保存时间。

---

未来版本：

可保存：

```ts
{
 time:"night",
 weather:"rain"
}
```

---

# 17. 性能规范

目标：

FPS ≥ 60

---

天气粒子：

≤ 2000

---

雾效：

优先 FogExp2

---

环境更新：

≤ 1次/帧

---

禁止：

频繁创建对象

频繁销毁对象

---

# 18. Milestone 18 接口预留

AudioSystem

环境变化触发：

```ts
Rain
↓
Rain Audio

Night
↓
Night Ambience

Storm
↓
Thunder Audio
```

---

# 19. Milestone 21 接口预留

NPC Agent

NPC根据环境变化行为：

```ts
Night
↓
回家

Rain
↓
寻找遮挡物

Storm
↓
停止巡逻
```

---

# 20. Milestone 22 接口预留

World Evolution

环境影响世界演化：

```ts
Rain
↓
植被增长

Storm
↓
建筑损坏概率提升

Season
↓
环境变化
```

---

# 21. 验收标准

必须完成：

✓ EnvironmentManager

✓ ThemeEnvironmentPack

✓ SkySystem

✓ LightingSystem

✓ FogSystem

✓ WeatherSystem

✓ ParticleSystem

✓ TimeSystem

✓ Theme切换

✓ Debug面板

✓ Screenshot集成

✓ 性能验证
