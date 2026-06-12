import { BackSide, Color, type IUniform } from 'three'
import type { Vector3Tuple } from 'three'

export class SkySystem {
  constructor(topColor = '#18284F', bottomColor = '#0B0F19') {
    this.uniforms = {
      topColor: { value: new Color(topColor) },
      bottomColor: { value: new Color(bottomColor) },
    }
  }

  readonly scale: Vector3Tuple = [1, 1, 1]

  readonly geometryArgs: [number, number, number] = [220, 32, 16]

  readonly side = BackSide

  readonly uniforms: Record<string, IUniform<Color>>

  readonly vertexShader = `
    varying vec3 vWorldPosition;

    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  readonly fragmentShader = `
    uniform vec3 topColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPosition;

    void main() {
      float heightFactor = normalize(vWorldPosition + vec3(0.0, 25.0, 0.0)).y;
      float gradient = smoothstep(-0.1, 0.8, heightFactor);
      gl_FragColor = vec4(mix(bottomColor, topColor, gradient), 1.0);
    }
  `
}
