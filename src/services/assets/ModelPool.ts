import type { Object3D } from 'three'

export interface ModelPoolStats {
  available: number
  active: number
}

export class ModelPool<TModel extends Object3D = Object3D> {
  private readonly available: TModel[] = []
  private readonly active = new Set<TModel>()
  private readonly createModel: () => TModel

  constructor(createModel: () => TModel) {
    this.createModel = createModel
  }

  acquire(): TModel {
    const model = this.available.pop() ?? this.createModel()

    model.visible = true
    this.active.add(model)

    return model
  }

  release(model: TModel): void {
    if (!this.active.delete(model)) {
      return
    }

    model.visible = false
    model.parent?.remove(model)
    this.available.push(model)
  }

  clear(): void {
    this.active.forEach((model) => {
      model.parent?.remove(model)
    })
    this.available.forEach((model) => {
      model.parent?.remove(model)
    })
    this.active.clear()
    this.available.length = 0
  }

  getStats(): ModelPoolStats {
    return {
      available: this.available.length,
      active: this.active.size,
    }
  }
}
