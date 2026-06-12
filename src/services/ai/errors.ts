import type { AIErrorCode } from '../../types/api'

export class AIServiceError extends Error {
  readonly code: AIErrorCode

  constructor(code: AIErrorCode, message: string) {
    super(message)
    this.name = 'AIServiceError'
    this.code = code
  }
}
