import type { WorldTheme } from '../types/blueprint'
import type { DiscoverEvent, DiscoverEventRarity } from '../types/discover'

const XP_BY_RARITY: Record<DiscoverEventRarity, number> = {
  common: 10,
  rare: 50,
  legendary: 200,
}

interface EventDefinition {
  id: string
  title: string
  description: string
  rarity: DiscoverEventRarity
}

const EVENT_DEFINITIONS: Record<WorldTheme, EventDefinition[]> = {
  cyberpunk: [
    {
      id: 'CP001',
      title: '秘密服务器机房',
      description: '封闭的霓虹检修门后，隐藏服务器正在低声运转。',
      rarity: 'rare',
    },
    {
      id: 'CP002',
      title: 'AI 信徒集会',
      description: '地下人群围着闪烁的合成神像低声祈祷。',
      rarity: 'legendary',
    },
    {
      id: 'CP003',
      title: '地下黑市',
      description: '狭窄市场在全息帷幕下交易违禁硬件。',
      rarity: 'common',
    },
    {
      id: 'CP004',
      title: '数据保险库',
      description: '上锁的数据保险库暴露出一段城市记忆碎片。',
      rarity: 'rare',
    },
    {
      id: 'CP005',
      title: '幽灵信号',
      description: '一道幽灵信号穿过天际线，并对你的靠近作出回应。',
      rarity: 'legendary',
    },
  ],
  future_city: [
    {
      id: 'FC001',
      title: '太阳能枢纽',
      description: '公共能源枢纽在安静的城市自动化中缓慢脉动。',
      rarity: 'common',
    },
    {
      id: 'FC002',
      title: '量子档案馆',
      description: '量子档案馆打开了一扇通往明日的微小窗口。',
      rarity: 'rare',
    },
    {
      id: 'FC003',
      title: '原型 AI',
      description: '一台原型 AI 在你行动前就识别出了你的路线。',
      rarity: 'legendary',
    },
  ],
  cultivation: [
    {
      id: 'CU001',
      title: '灵泉',
      description: '灵泉聚拢雾气，也唤回了古老传闻。',
      rarity: 'common',
    },
    {
      id: 'CU002',
      title: '隐秘洞府',
      description: '山体深处的隐秘洞府吐出一缕寒气。',
      rarity: 'rare',
    },
    {
      id: 'CU003',
      title: '远古卷轴',
      description: '一卷远古卷轴静静压在石印之下。',
      rarity: 'legendary',
    },
    {
      id: 'CU004',
      title: '剑冢',
      description: '无人触碰，剑冢却传来轻微的剑鸣。',
      rarity: 'rare',
    },
  ],
  steampunk: [
    {
      id: 'SP001',
      title: '隐藏工坊',
      description: '压力表墙后，隐藏工坊传出规律的齿轮声。',
      rarity: 'common',
    },
    {
      id: 'SP002',
      title: '遗失图纸',
      description: '一张遗失图纸揭示了不可能存在的齿轮传动。',
      rarity: 'rare',
    },
    {
      id: 'SP003',
      title: '蒸汽宝库',
      description: '蒸汽宝库伴随黄铜与热浪的叹息缓缓开启。',
      rarity: 'legendary',
    },
  ],
  seaside_town: [
    {
      id: 'SE001',
      title: '隐秘海滩',
      description: '两道风化海墙之间，显露出一片安静海滩。',
      rarity: 'common',
    },
    {
      id: 'SE002',
      title: '古老沉船',
      description: '泛白浪沫下方，古老沉船静静横卧。',
      rarity: 'rare',
    },
    {
      id: 'SE003',
      title: '珊瑚秘洞',
      description: '本该昏暗的潮水深处，珊瑚秘洞泛着微光。',
      rarity: 'legendary',
    },
  ],
}

export class EventRegistry {
  getEvents(theme: WorldTheme): DiscoverEvent[] {
    return EVENT_DEFINITIONS[theme].map((event) => ({
      ...event,
      theme,
      trigger: this.getTrigger(event.rarity),
      reward: {
        xp: XP_BY_RARITY[event.rarity],
      },
    }))
  }

  private getTrigger(rarity: DiscoverEventRarity): DiscoverEvent['trigger'] {
    if (rarity === 'legendary') return 'reach_landmark'
    if (rarity === 'rare') return 'enter_area'

    return 'random_chance'
  }
}
