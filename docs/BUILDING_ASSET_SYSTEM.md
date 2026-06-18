# Building Asset System Design

Version: 1.0.0

Status: Active

---

# 1. 系统目标

Building Asset System 是城市建筑资产管理系统。

负责：

- 建筑资产定义
- 建筑加载
- 建筑生成
- 建筑缓存
- 建筑 LOD
- 建筑主题适配
- 建筑实例管理


目标：

支持：

1. 程序化建筑
2. GLTF/GLB真实建筑
3. Landmark地标建筑


最终实现：

Procedural City

+

Real Asset City

混合城市生成方案。

---

# 2. 系统边界

## 负责

✓ Building Definition

✓ Building Registry

✓ Building Factory

✓ GLTF Loader

✓ Building Cache

✓ LOD System

✓ Landmark Building


---

## 不负责

✗ Chunk Streaming

✗ Save System

✗ NPC System

✗ World Evolution

✗ Audio System


---

# 3. 建筑资产类型


## 3.1 Procedural Building


程序生成建筑。


来源：

BuildingFactory


特点：

- 无限生成
- 性能稳定
- 支持随机化


生成结构：

```
BuildingFactory

↓

Object3D

↓

Group

↓

Mesh
```


常用Geometry：

- BoxGeometry
- CylinderGeometry
- ConeGeometry


适合：

普通城市建筑。


---

# 3.2 GLTF Building


真实模型建筑。


来源：

```
.glb
.gltf
```


加载：

```
GLTFLoader
```


结构：

```
GLTF

↓

Scene

↓

Object3D

↓

Mesh
```


适合：

- 地标建筑
- 高价值建筑
- 特殊区域建筑


---

# 3.3 Landmark Building


特殊城市地标。


特点：

- 固定位置
- 高辨识度
- 可探索
- 可触发事件


例如：

```
landmark_cyber_tower_01

ai_data_center_01

neon_station_01
```


---

# 4. 系统架构


整体：

```
BuildingManager

        |

BuildingRegistry

        |

-----------------------

|                     |

BuildingFactory     GLTFLoader

|                     |

Procedural          Real Asset

Building            Building

        |

Landmark System

```


---

# 5. Building Definition


所有建筑必须注册。


数据结构：


```ts
interface BuildingDefinition {

    id:string

    name:string


    type:
    "procedural"
    |
    "gltf"
    |
    "landmark"


    theme:string


    modelPath?:string


    thumbnail?:string


    bounds?:Vector3


    lod?:BuildingLOD


    tags:string[]


    discoverable?:boolean

}
```


---

# 6. 建筑注册示例


## 程序建筑


```ts
{
 id:"office_small_01",

 name:"Small Office",

 type:"procedural",

 theme:"cyberpunk",

 tags:[
   "office",
   "city"
 ]
}
```


---

## GLTF建筑


```ts
{
 id:"cyber_tower_01",

 name:"Cyber Tower",

 type:"gltf",

 modelPath:
 "/models/cyber_tower.glb",

 theme:"cyberpunk"
}
```


---

## Landmark建筑


```ts
{
 id:"landmark_cyber_tower_01",

 name:"Cyber Tower",

 type:"landmark",

 modelPath:
 "/models/cyber_tower.glb",

 discoverable:true,

 rarity:"legendary"
}
```


---

# 7. Building Loading Pipeline


流程：

```
Request Building


↓

Building Registry 查询


↓

判断类型


↓

----------------

Procedural

↓

BuildingFactory


----------------


GLTF

↓

GLTFLoader


----------------


↓

Cache


↓

Scene Add

```


---

# 8. GLTF Loading System


## 功能


支持：

- 异步加载
- 模型缓存
- 资源释放


API：


```ts
loadBuilding(id)

preloadBuilding(id)

disposeBuilding(id)

```


---

# 9. Building Cache


目的：

避免重复加载。


结构：


```
Map


buildingId


        |


Object3D
```


规则：

同一个模型：

只允许存在一个缓存源。


实例：

clone使用。


---

# 10. Building Instance


建筑实例：

不是重复加载模型。


流程：


```
GLTF Source


↓

Clone


↓

Transform


↓

Scene
```


---

# 11. LOD System


建筑支持三级LOD。


---

## LOD0


近距离。


内容：

完整模型。


范围：

0-100m


---

## LOD1


中距离。


内容：

简化模型。


范围：

100-300m


---

## LOD2


远距离。


内容：

低模

或者

Instanced Mesh


范围：

300m+


---

# 12. Procedural 与 GLTF 混合策略


默认城市：

```
95%

Procedural Building


+

5%

GLTF Landmark
```


原因：

- 保持无限生成
- 控制性能
- 保留视觉焦点


---

# 13. Landmark生成规则


普通建筑：

随机生成。


Landmark：

固定位置。


示例：


```
City Chunk


建筑

建筑

Cyber Tower

建筑

建筑

```


---

# 14. Theme系统适配


## Cyberpunk


允许：

- GLTF
- Neon
- Emission Material
- Billboard


---

## Cultivation


偏向：

- Procedural
- Ancient Style


---

## Seaside


偏向：

- Low Density
- Natural Material


---

# 15. Visual Polish兼容


所有建筑必须支持：


## Bloom


灯光材质：

Emission


---

## Fog


远距离自动淡化。


---

## Rain


雨天材质变化。


---

## Wet Reflection


支持：

- 玻璃反射
- 地面倒影


---

## Billboard


建筑可挂载：

广告牌

灯牌


---

## Beacon


建筑附近可生成事件标记。


---

# 16. Asset目录规范


```
src/assets/


models/

    buildings/

        cyber/

            cyber_tower.glb


textures/

    buildings/


icons/

    landmarks/


```


---

# 17. 模型规范


单个GLTF：

推荐：

10k-80k triangles


最大：

100k triangles


禁止：

- 复杂室内
- 高面数装饰
- 大量透明材质
- 无意义动画


---

# 18. Debug支持


Debug Panel显示：


```
Building ID


Type


GLTF Status


LOD Level


Memory Usage


Distance

```


---

# 19. 性能要求


目标：

FPS >= 60


限制：


GLTF同时加载：

<=50


Draw Call增加：

<=20%


禁止：

每帧加载模型


禁止：

重复创建材质


禁止：

重复创建Geometry


---

# 20. 验收标准


必须满足：


✓ 程序建筑正常生成


✓ GLTF建筑正常加载


✓ Landmark建筑正常出现


✓ Chunk兼容


✓ LOD正常切换


✓ Bloom正常作用


✓ Fog正常作用


✓ Rain正常作用


✓ Reflection正常作用


✓ Theme切换正常


✓ 不重复加载资源


✓ FPS稳定



---

# 21. 后续扩展


未来支持：


## Building Damage

建筑破坏系统


## Interior System

建筑内部探索


## NPC Occupation

NPC占用建筑


## Building Evolution

建筑成长变化


## AI Generated Building

AI生成建筑资产


---

End