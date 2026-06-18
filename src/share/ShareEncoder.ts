import type { WorldShareData } from '../types/share'

export const SHARE_CODE_PREFIX = 'AICITY'

export class ShareEncoder {
  encode(data: WorldShareData): string {
    return `${SHARE_CODE_PREFIX}:${this.toBase64Url(JSON.stringify(data))}`
  }

  private toBase64Url(value: string): string {
    const bytes = new TextEncoder().encode(value)
    let binary = ''

    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte)
    })

    return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
  }
}
