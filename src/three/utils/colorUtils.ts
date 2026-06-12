import { Color } from 'three'

export function mixColor(color: string, target: string, amount: number): string {
  return new Color(color).lerp(new Color(target), amount).getStyle()
}
