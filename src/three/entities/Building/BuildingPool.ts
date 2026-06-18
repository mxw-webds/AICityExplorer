import type { Object3D } from 'three'

import { ModelPool } from '../../../services/assets/ModelPool'
import { type BuildingAssetId } from './BuildingAssetPack'
import { BuildingFactory } from './BuildingFactory'

export class BuildingPool {
  private readonly pools = new Map<BuildingAssetId, ModelPool<Object3D>>()
  private readonly factory: BuildingFactory

  constructor(factory = new BuildingFactory()) {
    this.factory = factory
  }

  acquire(assetId: BuildingAssetId): Object3D {
    return this.getPool(assetId).acquire()
  }

  release(assetId: BuildingAssetId, model: Object3D): void {
    this.getPool(assetId).release(model)
  }

  clear(): void {
    this.pools.forEach((pool) => pool.clear())
    this.pools.clear()
  }

  getStats(assetId: BuildingAssetId): { available: number; active: number } {
    return this.getPool(assetId).getStats()
  }

  private getPool(assetId: BuildingAssetId): ModelPool<Object3D> {
    const existingPool = this.pools.get(assetId)

    if (existingPool) {
      return existingPool
    }

    const pool = new ModelPool<Object3D>(() => this.factory.create(assetId))

    this.pools.set(assetId, pool)

    return pool
  }
}
