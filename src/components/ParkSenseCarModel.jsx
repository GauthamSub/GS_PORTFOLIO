import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  ACESFilmicToneMapping, Box3, DirectionalLight, Matrix4, PerspectiveCamera,
  PMREMGenerator, Quaternion, Scene, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { asset } from '../data/experiences.js'
import { CAR_LEN } from '../lib/parkingCar.js'

const CAR_ASSET = '/assets/parksense-coupe.glb'
// Source is Y up, +Z nose. The garage is Z up and the nose points toward −X.
const GARAGE_AXES = new Matrix4().makeBasis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0))
const AXLE = new Vector3(1, 0, 0)
const WHEEL_NAMES = ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR']

function disposeModel(model) {
  const resources = new Set()
  model.traverse((node) => {
    if (!node.isMesh) return
    resources.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      resources.add(material)
      for (const property of Object.values(material)) {
        if (property?.isTexture) resources.add(property)
      }
    }
  })
  const bitmaps = new Set()
  for (const resource of resources) {
    if (resource.isTexture && resource.image?.close) bitmaps.add(resource.image)
    resource.dispose()
  }
  for (const bitmap of bitmaps) bitmap.close()
}

// Transparent car layer, using the same perspective and near plane as the
// SVG bay. Draw only when distance or camera changes, with no render loop.
export default function ParkSenseCarModel({ cam, distance, width, height, focal, near, ready, onReady }) {
  const canvasRef = useRef(null)
  const draw = useRef(null)
  const pose = useRef({ cam, distance })

  useLayoutEffect(() => {
    pose.current = { cam, distance }
    draw.current?.(pose.current)
  }, [cam, distance])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) return undefined
    let renderer
    try {
      renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    } catch {
      return undefined
    }
    const resize = () => {
      const visibleWidth = canvas.getBoundingClientRect().width || width
      const pixelRatio = visibleWidth * Math.min(window.devicePixelRatio || 1, 2) / width
      const ratio = Math.min(2, Math.max(0.5, pixelRatio))
      renderer.setDrawingBufferSize(width, height, ratio)
      draw.current?.(pose.current)
    }
    resize()
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas.closest('svg'))
    renderer.toneMapping = ACESFilmicToneMapping

    const scene = new Scene()
    const camera = new PerspectiveCamera(360 / Math.PI * Math.atan(height / (2 * focal)), width / height, near, 4000)
    camera.up.set(0, 0, 1)
    const aim = new Vector3()
    const wheelSpin = new Quaternion()
    const studio = new RoomEnvironment()
    studio.rotateX(Math.PI / 2)
    const pmrem = new PMREMGenerator(renderer)
    const environment = pmrem.fromScene(studio, 0.035)
    scene.environment = environment.texture
    studio.dispose()
    pmrem.dispose()
    const key = new DirectionalLight('#e5f3ff', 1.25)
    key.position.set(-300, -400, 600)
    scene.add(key)

    const abort = new AbortController()
    let car
    const lost = (event) => {
      event.preventDefault()
      onReady(false)
    }
    const restored = () => {
      draw.current?.(pose.current)
      onReady(Boolean(car))
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)

    async function load() {
      const response = await fetch(asset(CAR_ASSET), { signal: abort.signal })
      if (!response.ok) throw new Error('Car model unavailable')
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      const { scene: model } = await loader.parseAsync(await response.arrayBuffer(), '')
      if (abort.signal.aborted) {
        disposeModel(model)
        return
      }
      car = model
      const bounds = new Box3().setFromObject(car, true)
      const scale = CAR_LEN / (bounds.max.z - bounds.min.z)
      const offset = [bounds.max.z * scale, (bounds.min.x + bounds.max.x) * scale / 2, -bounds.min.y * scale]
      const wheels = WHEEL_NAMES.map((name, index) => {
        const wheel = car.getObjectByName(name)
        return { wheel, base: wheel.quaternion.clone(), radius: wheel.position.y * scale, direction: index % 2 ? -1 : 1 }
      })
      car.traverse((node) => {
        if (!node.isMesh) return
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
          if (material.name === 'Paint_Green') material.color.set('#326989')
        }
      })
      car.setRotationFromMatrix(GARAGE_AXES)
      car.scale.setScalar(scale)
      scene.add(car)

      draw.current = ({ cam: view, distance: d }) => {
        if (context.isContextLost()) return
        car.position.set(d + offset[0], offset[1], offset[2])
        for (const { wheel, base, radius, direction } of wheels) {
          wheelSpin.setFromAxisAngle(AXLE, direction * (140 - d) / radius)
          wheel.quaternion.copy(base).multiply(wheelSpin)
        }
        camera.position.set(...view.pos)
        camera.lookAt(aim.set(...view.f).add(camera.position))
        renderer.render(scene, camera)
      }
      draw.current(pose.current)
      onReady(!context.isContextLost())
    }

    load().catch(() => {
      if (!abort.signal.aborted) onReady(false)
    })

    return () => {
      abort.abort()
      draw.current = null
      sizeObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      if (car) disposeModel(car)
      environment.dispose()
      renderer.dispose()
    }
  }, [width, height, focal, near, onReady])

  return (
    <foreignObject width={width} height={height} aria-hidden="true" pointerEvents="none" visibility={ready ? 'visible' : 'hidden'} data-car-model={ready ? 'ready' : 'fallback'}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </foreignObject>
  )
}
