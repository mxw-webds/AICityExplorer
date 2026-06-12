import type { WorldTheme } from '../types/blueprint'

export const DEFAULT_DISCOVER_EVENT_RATE = 0.05

export const DISCOVER_TRIGGER_RADIUS = 8

export const DISCOVER_LOG_LIMIT = 8

export const HIDDEN_LOCATION_NAMES: Record<WorldTheme, readonly string[]> = {
  cyberpunk: ['后巷神龛', '信号盲区', '屋顶中继点'],
  future_city: ['静默中庭', '维护花园', '交通回声室'],
  seaside_town: ['潮池角落', '旧码头储藏点', '风铃转角'],
  cultivation: ['灵泉', '隐剑台', '云径弯道'],
  steampunk: ['锅炉夹道', '钟表凹室', '铜阀房'],
}
