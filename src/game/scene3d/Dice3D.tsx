import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { RoundedBox } from '@react-three/drei'

interface DieProps {
  value: number
  rollId: number
  position: [number, number, number]
  seedOffset: number
}

// Target Euler rotations that orient each die face upward (+Y)
const FACE_ROTATIONS: Record<number, [number, number, number]> = {
  1: [0, 0, 0],
  2: [Math.PI / 2, 0, 0],
  3: [0, 0, Math.PI / 2],
  4: [0, 0, -Math.PI / 2],
  5: [-Math.PI / 2, 0, 0],
  6: [Math.PI, 0, 0],
}

const PIP_OFFSET = 0.26
const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[0, 0]],
  2: [
    [-0.14, -0.14],
    [0.14, 0.14],
  ],
  3: [
    [-0.14, -0.14],
    [0, 0],
    [0.14, 0.14],
  ],
  4: [
    [-0.14, -0.14],
    [0.14, -0.14],
    [-0.14, 0.14],
    [0.14, 0.14],
  ],
  5: [
    [-0.14, -0.14],
    [0.14, -0.14],
    [0, 0],
    [-0.14, 0.14],
    [0.14, 0.14],
  ],
  6: [
    [-0.14, -0.15],
    [0.14, -0.15],
    [-0.14, 0],
    [0.14, 0],
    [-0.14, 0.15],
    [0.14, 0.15],
  ],
}

function PipFace({
  face,
  position,
  rotation,
}: {
  face: number
  position: [number, number, number]
  rotation: [number, number, number]
}) {
  return (
    <group position={position} rotation={rotation}>
      {PIP_POSITIONS[face].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <sphereGeometry args={[0.044, 12, 12]} />
          <meshStandardMaterial color="#D4AF63" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
    </group>
  )
}

function SingleDie({ value, rollId, position, seedOffset }: DieProps) {
  const ref = useRef<Group>(null)
  const animTime = useRef(1.2)
  const startRoll = useRef(rollId)

  useEffect(() => {
    if (rollId !== startRoll.current) {
      startRoll.current = rollId
      animTime.current = 0
    }
  }, [rollId])

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = FACE_ROTATIONS[value] ?? FACE_ROTATIONS[1]
    if (animTime.current < 1.05) {
      animTime.current += delta
      const p = Math.min(animTime.current / 1.05, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      const spins = (1 - ease) * Math.PI * (4 + seedOffset)
      ref.current.rotation.x = target[0] + spins
      ref.current.rotation.y = target[1] + spins * 0.85
      ref.current.rotation.z = target[2] + spins * 0.45
      // Convincing hop & settle bounce
      const bounce = Math.sin(p * Math.PI) * (1 - p * 0.35) * 1.15
      ref.current.position.y = position[1] + Math.max(0, bounce)
    } else {
      ref.current.rotation.x += (target[0] - ref.current.rotation.x) * 0.25
      ref.current.rotation.y += (target[1] - ref.current.rotation.y) * 0.25
      ref.current.rotation.z += (target[2] - ref.current.rotation.z) * 0.25
      ref.current.position.y += (position[1] - ref.current.position.y) * 0.25
    }
  })

  return (
    <group ref={ref} position={position}>
      <RoundedBox args={[0.52, 0.52, 0.52]} radius={0.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#0F1829" metalness={0.35} roughness={0.22} />
      </RoundedBox>
      {/* +Y = 1 */}
      <PipFace face={1} position={[0, PIP_OFFSET, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* -Y = 6 */}
      <PipFace face={6} position={[0, -PIP_OFFSET, 0]} rotation={[Math.PI / 2, 0, 0]} />
      {/* +Z = 2 */}
      <PipFace face={2} position={[0, 0, PIP_OFFSET]} rotation={[0, 0, 0]} />
      {/* -Z = 5 */}
      <PipFace face={5} position={[0, 0, -PIP_OFFSET]} rotation={[0, Math.PI, 0]} />
      {/* -X = 3 */}
      <PipFace face={3} position={[-PIP_OFFSET, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
      {/* +X = 4 */}
      <PipFace face={4} position={[PIP_OFFSET, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}

export default function Dice3D({ dice, rollId }: { dice: [number, number]; rollId: number }) {
  return (
    <group position={[0, 0.34, 1.15]}>
      <SingleDie value={dice[0]} rollId={rollId} position={[-0.46, 0, 0]} seedOffset={0} />
      <SingleDie value={dice[1]} rollId={rollId} position={[0.46, 0, 0.08]} seedOffset={1} />
    </group>
  )
}
