# ERROR_HANDLING.md

# AI City Explorer

## Error Handling Strategy

Version: 1.0

---

# Goal

保证：

不白屏

不崩溃

可恢复

可追踪

---

# Error Levels

Info

Warning

Error

Fatal

---

# AI Errors

AI请求失败

↓

Retry

↓

最多3次

↓

Fallback Template

---

# JSON Errors

AI返回非法JSON

↓

重新请求

↓

仍失败

↓

Fallback Template

---

# Blueprint Errors

字段缺失

↓

Validation Fail

↓

Fallback Template

---

# Chunk Errors

Chunk生成失败

↓

重新生成Chunk

↓

最多3次

---

# Save Errors

保存失败

↓

Toast

↓

允许继续游戏

---

# Load Errors

读取失败

↓

恢复最近备份

↓

无法恢复

↓

创建新世界

---

# Texture Errors

资源加载失败

↓

默认纹理

---

# Model Errors

模型加载失败

↓

占位模型

---

# Audio Errors

音频失败

↓

静音模式

---

# FPS Errors

FPS < 30

↓

降低质量

↓

关闭阴影

↓

降低渲染距离

---

# Network Errors

请求超时

↓

Retry

↓

指数退避

---

# Retry Strategy

1s

↓

2s

↓

4s

---

最多：

3次

---

# Error Logger

interface ErrorLog {

id:string

type:string

message:string

time:number

stack?:string

}

---

# User Notification

Info

Toast

---

Warning

Toast

---

Error

Dialog

---

Fatal

Error Screen

---

# Global Error Boundary

必须实现：

window.onerror

window.onunhandledrejection

---

# Rules

禁止：

try-catch后忽略错误

---

禁止：

console.log代替错误处理

---

必须：

记录错误

提示用户

提供恢复方案

---

# Final Principle

任何错误

都不能导致：

白屏

卡死

存档丢失

---

End of Document
