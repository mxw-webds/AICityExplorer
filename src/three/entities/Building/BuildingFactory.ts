import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from 'three'
import type { BufferGeometry, Object3D } from 'three'

import type { BuildingAssetId } from './BuildingAssetPack'

type MaterialRole = 'body' | 'accent' | 'glass' | 'roof'

export class BuildingFactory {
  create(assetId: BuildingAssetId): Object3D {
    if (assetId.startsWith('cultivation_')) return this.createCultivation(assetId)
    if (assetId.startsWith('seaside_')) return this.createSeaside(assetId)
    if (assetId.startsWith('future_')) return this.createFuture(assetId)
    if (assetId.startsWith('steampunk_')) return this.createSteampunk(assetId)

    return this.createCyberpunk(assetId)
  }

  private createCyberpunk(assetId: BuildingAssetId): Object3D {
    const group = this.createGroup(assetId)
    this.addBox(group, 'body', [0, 0.44, 0], [0.7, 0.88, 0.7])
    this.addBox(group, 'glass', [0.18, 0.7, 0.36], [0.18, 0.36, 0.04])
    this.addBox(group, 'accent', [-0.38, 0.52, 0], [0.04, 0.84, 0.08])
    this.addBox(group, 'roof', [0, 1.0, 0], [0.46, 0.16, 0.46])
    if (assetId === 'cyber_building_02') this.addBox(group, 'body', [0, 0.18, 0], [1, 0.32, 0.85])
    if (assetId === 'cyber_building_03') this.addCylinder(group, 'accent', [0, 0.58, 0], 0.22, 0.9, 6)

    return group
  }

  private createCultivation(assetId: BuildingAssetId): Object3D {
    const group = this.createGroup(assetId)
    this.addBox(group, 'body', [0, 0.34, 0], [0.78, 0.58, 0.72])
    this.addCone(group, 'roof', [0, 0.75, 0], 0.64, 0.3, 4)
    this.addBox(group, 'accent', [0, 0.08, 0.38], [0.18, 0.16, 0.06])
    if (assetId === 'cultivation_building_02') this.addPagodaLevels(group)
    if (assetId === 'cultivation_building_03') this.addCylinder(group, 'accent', [0, 0.58, 0], 0.18, 0.72, 12)

    return group
  }

  private createSeaside(assetId: BuildingAssetId): Object3D {
    const group = this.createGroup(assetId)
    this.addBox(group, 'body', [0, 0.28, 0], [0.86, 0.48, 0.76])
    this.addCone(group, 'roof', [0, 0.62, 0], 0.62, 0.26, 4)
    this.addBox(group, 'glass', [0.22, 0.32, 0.4], [0.22, 0.2, 0.04])
    if (assetId === 'seaside_building_02') this.addBox(group, 'accent', [0, 0.12, 0.44], [0.68, 0.14, 0.08])
    if (assetId === 'seaside_building_03') this.addCylinder(group, 'body', [0, 0.48, 0], 0.22, 0.96, 16)

    return group
  }

  private createFuture(assetId: BuildingAssetId): Object3D {
    const group = this.createGroup(assetId)
    this.addCylinder(group, 'body', [0, 0.45, 0], 0.36, 0.9, 10)
    this.addBox(group, 'glass', [0, 0.72, 0.32], [0.36, 0.28, 0.04])
    this.addCylinder(group, 'accent', [0, 0.98, 0], 0.28, 0.08, 16)
    if (assetId === 'future_building_02') this.addBox(group, 'body', [0.28, 0.22, 0], [0.5, 0.42, 0.5])
    if (assetId === 'future_building_03') this.addCone(group, 'roof', [0, 1.02, 0], 0.34, 0.26, 12)

    return group
  }

  private createSteampunk(assetId: BuildingAssetId): Object3D {
    const group = this.createGroup(assetId)
    this.addBox(group, 'body', [0, 0.38, 0], [0.86, 0.7, 0.72])
    this.addCylinder(group, 'accent', [0.36, 0.7, 0], 0.1, 0.55, 12)
    this.addCylinder(group, 'roof', [-0.18, 0.82, 0.32], 0.12, 0.2, 12)
    if (assetId === 'steampunk_building_02') this.addCylinder(group, 'glass', [0, 0.72, 0.38], 0.16, 0.04, 16)
    if (assetId === 'steampunk_building_03') this.addCone(group, 'roof', [0, 0.98, 0], 0.42, 0.28, 8)

    return group
  }

  private createGroup(assetId: BuildingAssetId): Group {
    const group = new Group()

    group.name = assetId

    return group
  }

  private addPagodaLevels(group: Group): void {
    this.addBox(group, 'body', [0, 0.72, 0], [0.46, 0.3, 0.46])
    this.addCone(group, 'roof', [0, 0.94, 0], 0.42, 0.22, 4)
  }

  private addBox(group: Group, role: MaterialRole, position: number[], scale: number[]): void {
    this.addMesh(group, role, new BoxGeometry(1, 1, 1), position, scale)
  }

  private addCylinder(
    group: Group,
    role: MaterialRole,
    position: number[],
    radius: number,
    height: number,
    segments: number,
  ): void {
    this.addMesh(group, role, new CylinderGeometry(radius, radius, height, segments), position, [1, 1, 1])
  }

  private addCone(
    group: Group,
    role: MaterialRole,
    position: number[],
    radius: number,
    height: number,
    segments: number,
  ): void {
    this.addMesh(group, role, new ConeGeometry(radius, height, segments), position, [1, 1, 1])
  }

  private addMesh(
    group: Group,
    role: MaterialRole,
    geometry: BufferGeometry,
    position: number[],
    scale: number[],
  ): void {
    const material =
      role === 'accent' || role === 'glass'
        ? new MeshBasicMaterial({ color: '#ffffff' })
        : new MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0.08 })
    const mesh = new Mesh(geometry, material)

    mesh.name = role
    mesh.position.set(position[0] ?? 0, position[1] ?? 0, position[2] ?? 0)
    mesh.scale.set(scale[0] ?? 1, scale[1] ?? 1, scale[2] ?? 1)
    group.add(mesh)
  }
}
