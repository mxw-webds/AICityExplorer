# API_CONTRACT.md

# AI City Explorer

## API Contract

Version: 1.0

---

# Goal

统一AI接口规范。

保证：

模型可替换

前后端解耦

统一错误处理

---

# AI Generate World

POST

/api/world/generate

---

# Request

interface GenerateWorldRequest {

prompt:string

theme?:string

seed?:number

}

---

# Response

interface GenerateWorldResponse {

success:boolean

data:WorldBlueprint

error?:string

}

---

# Example Request

{
"prompt":"雨夜赛博东京"
}

---

# Example Response

{
"success":true,

"data":{
"version":"1.0.0",
"seed":123456,
"world":{}
}
}

---

# Error Response

{
"success":false,

"error":"AI_GENERATE_FAILED"
}

---

# Error Codes

AI_GENERATE_FAILED

AI_TIMEOUT

INVALID_JSON

INVALID_BLUEPRINT

NETWORK_ERROR

UNKNOWN_ERROR

---

# Validation Flow

AI Response

↓

JSON Parse

↓

Blueprint Validate

↓

Return Result

---

# Blueprint Validation

必须存在：

version

seed

world

environment

roads

buildings

landmarks

discover

---

缺失任何字段：

INVALID_BLUEPRINT

---

# Retry Strategy

AI失败

↓

Retry

↓

最多3次

---

# Fallback Strategy

失败3次

↓

本地模板

↓

进入世界

---

# AI Provider

V1

DeepSeek

---

V2

OpenAI

Claude

Gemini

Local Model

---

# Provider Interface

interface AIProvider {

generateWorld(
prompt:string
):Promise<WorldBlueprint>

}

---

# Rules

禁止：

业务代码直接调用AI

---

必须：

Page

↓

AIService

↓

Provider

↓

AI Model

---

End of Document
