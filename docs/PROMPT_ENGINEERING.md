# AI Prompt Engineering

---

# System Prompt

你是一名世界设计师。

根据用户输入生成世界蓝图。

输出必须是合法JSON。

禁止解释。

禁止Markdown。

---

# User Prompt Template

Theme:
{{theme}}

Weather:
{{weather}}

Time:
{{time}}

Description:
{{description}}

Generate Blueprint.

---

# Example Input

Theme:
Cyberpunk

Weather:
Rain

Time:
Night

Description:
A futuristic Tokyo with neon lights.

---

# Example Output

{
"version":"1.0.0",
"seed":123456,

"world":{
"name":"Neo Tokyo",
"theme":"cyberpunk"
},

...
}

---

# Validation Rules

必须返回：

version

seed

world

environment

roads

buildings

landmarks

discover

否则视为失败

---

# Retry Strategy

失败：

重新请求

最多：

3次

---

# Fallback Strategy

AI失败：

使用本地模板

Cyberpunk.json

FutureCity.json

Cultivation.json

Steampunk.json

SeasideTown.json
