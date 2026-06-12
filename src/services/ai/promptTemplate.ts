import type { GenerateWorldRequest } from '../../types/api'

export const WORLD_BLUEPRINT_SYSTEM_PROMPT = [
  '你是一名世界设计师。',
  '根据用户输入生成世界蓝图。',
  '输出必须是合法JSON。',
  '禁止解释。',
  '禁止Markdown。',
  '禁止返回Vue代码、Three.js代码或GLTF模型。',
  'Blueprint必须包含version、seed、world、environment、roads、buildings、landmarks、discover。',
].join('\n')

export function buildWorldBlueprintPrompt(request: GenerateWorldRequest): string {
  return [
    `Theme: ${request.theme ?? 'auto'}`,
    'Weather: auto',
    'Time: auto',
    `Seed: ${request.seed ?? 'auto'}`,
    `Description: ${request.prompt}`,
    'Generate Blueprint.',
  ].join('\n')
}
