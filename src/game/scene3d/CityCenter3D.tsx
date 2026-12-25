import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei'
import { useMemo } from 'react'
import { BOARD_SPACES } from '../boardData'
import { CHARACTER_MAP } from '../characters'
import type { GameState } from '../types'
import Dice3D from './Dice3D'
import HeroToken3D from './HeroToken3D'

interface CityCenter3DProps {
  state: GameState
  expanded?: boolean
}

/**
 * Luxury 3D City Centerpiece rendered inside the hybrid 2D+3D game board.
 * Visually evolves as players buy properties and construct houses & hotels.
 */
export default function CityCenter3D({ state, expanded = false }: CityCenter3DProps) {
  const developedBuildings = useMemo(() => {
    const items: Array<{
      id: number
      x: number
      z: number
      height: number
      color: string
      isHotel: boolean
      ownerColor: string
    }> = []

    Object.values(state.properties).forEach((prop) => {
      if (!prop.ownerId) return
      const space = BOARD_SPACES[prop.spaceId]
      const owner = state.players.find((p) => p.id === prop.ownerId)
      const angle = (prop.spaceId / 40) * Math.PI * 2
      const radius = 1.65 + (prop.spaceId % 3) * 0.36
      const isHotel = prop.houses === 5
      items.push({
        id: prop.spaceId,
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        height: 0.32 + prop.houses * 0.24 + (isHotel ? 0.35 : 0),
        color: space?.districtColor ?? '#D4AF63',
        isHotel,
        ownerColor: owner ? CHARACTER_MAP[owner.characterId].primaryColor : '#D4AF63',
      })
    })
    return items
  }, [state.properties, state.players])

  const activePlayer = state.players[state.currentPlayerIndex]

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: expanded ? [0, 5.2, 6.4] : [0, 4.4, 5.6],
          fov: expanded ? 38 : 42,
        }}
      >
        <color attach="background" args={['#09111E']} />
        <fog attach="fog" args={['#09111E', 9, 20]} />

        <ambientLight intensity={0.45} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.6}
          color="#FFF3D6"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-4, 3, -3]} intensity={0.9} color="#2D8EFF" />
        <pointLight position={[4, 2.5, 3]} intensity={0.75} color="#D4AF63" />

        <Environment preset="city" />

        {/* Polished marble & gold city plinth */}
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <cylinderGeometry args={[3.15, 3.3, 0.14, 48]} />
          <meshStandardMaterial color="#0D1626" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[2.92, 3.05, 64]} />
          <meshStandardMaterial color="#D4AF63" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[1.25, 1.32, 64]} />
          <meshStandardMaterial color="#185E50" metalness={0.65} roughness={0.28} />
        </mesh>

        {/* Central Iconic Metropolis Spire */}
        <group position={[0, 0, -0.85]}>
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.7, 1.8, 0.7]} />
            <meshStandardMaterial color="#14233C" metalness={0.72} roughness={0.2} />
          </mesh>
          <mesh position={[0, 1.88, 0]} castShadow>
            <boxGeometry args={[0.52, 0.52, 0.52]} />
            <meshStandardMaterial color="#D4AF63" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 2.45, 0]} castShadow>
            <coneGeometry args={[0.18, 0.85, 4]} />
            <meshStandardMaterial color="#EBD295" metalness={0.92} roughness={0.15} />
          </mesh>
          {/* Ambient surrounding skyline towers */}
          {[
            [-0.85, 0.55, -0.25, 0.42, 1.1],
            [0.85, 0.48, -0.22, 0.4, 0.96],
            [-0.52, 0.38, 0.42, 0.34, 0.76],
            [0.55, 0.42, 0.42, 0.34, 0.84],
          ].map(([x, y, z, w, h], i) => (
            <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
              <boxGeometry args={[w, h, w]} />
              <meshStandardMaterial color="#192942" metalness={0.6} roughness={0.26} />
            </mesh>
          ))}
        </group>

        {/* Dynamically Evolving Owned Property Towers & Hotels */}
        {developedBuildings.map((b) => (
          <group key={b.id} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.isHotel ? 0.34 : 0.24, b.height, b.isHotel ? 0.34 : 0.24]} />
              <meshStandardMaterial
                color={b.isHotel ? '#D4AF63' : b.color}
                metalness={b.isHotel ? 0.88 : 0.45}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, b.height + 0.04, 0]}>
              <boxGeometry args={[0.18, 0.06, 0.18]} />
              <meshStandardMaterial color={b.ownerColor} emissive={b.ownerColor} emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}

        {/* Active Turn Hero Spotlight Figurine */}
        {activePlayer && (
          <HeroToken3D
            characterId={activePlayer.characterId}
            position={[0, 0.02, 0.18]}
            scale={expanded ? 0.85 : 0.72}
            celebrating={activePlayer.celebrating}
          />
        )}

        {/* Engine-Driven 3D Dice Pair */}
        <Dice3D dice={state.dice} rollId={state.diceRollId} />

        <ContactShadows position={[0, 0.02, 0]} opacity={0.55} scale={9} blur={2.4} far={4} />
        <OrbitControls
          enablePan={false}
          minDistance={4.2}
          maxDistance={9.5}
          maxPolarAngle={Math.PI / 2.25}
          minPolarAngle={0.45}
        />
      </Canvas>
    </div>
  )
}
