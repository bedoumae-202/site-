import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { CHARACTER_MAP } from '../characters'
import type { CharacterId } from '../types'

interface HeroToken3DProps {
  characterId: CharacterId
  position?: [number, number, number]
  scale?: number
  celebrating?: boolean
  walking?: boolean
  autoRotate?: boolean
}

/**
 * Procedural 3D Superhero Token (Placeholder Figurine Asset).
 * Each hero has a distinct silhouette, luxury metallic plinth,
 * idle/walk/celebration animation, and strictly COSMETIC visual effect aura.
 */
export default function HeroToken3D({
  characterId,
  position = [0, 0, 0],
  scale = 1,
  celebrating = false,
  walking = false,
  autoRotate = false,
}: HeroToken3DProps) {
  const rootRef = useRef<Group>(null)
  const effectRef = useRef<Group>(null)
  const def = CHARACTER_MAP[characterId]

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (rootRef.current) {
      if (autoRotate) {
        rootRef.current.rotation.y += delta * 0.75
      }
      if (celebrating) {
        rootRef.current.position.y = position[1] + Math.abs(Math.sin(t * 7)) * 0.28
        rootRef.current.rotation.y += delta * 4.5
      } else if (walking) {
        rootRef.current.position.y = position[1] + Math.abs(Math.sin(t * 10)) * 0.14
      } else {
        rootRef.current.position.y = position[1] + Math.sin(t * 2.2) * 0.035
      }
    }
    if (effectRef.current) {
      effectRef.current.rotation.z = t * 0.9
      effectRef.current.rotation.y = -t * 0.6
    }
  })

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {/* Luxury beveled brass/gold plinth */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.48, 0.16, 28]} />
        <meshStandardMaterial color="#101826" metalness={0.7} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.165, 0]} receiveShadow>
        <cylinderGeometry args={[0.41, 0.41, 0.03, 28]} />
        <meshStandardMaterial color="#D4AF63" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Cosmetic Character-Specific Effect Ring (Purely Visual) */}
      <group ref={effectRef} position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        {def.effectKey === 'web' && (
          <mesh>
            <torusGeometry args={[0.48, 0.012, 8, 6]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#C62839" emissiveIntensity={0.6} transparent opacity={0.7} />
          </mesh>
        )}
        {def.effectKey === 'holo' && (
          <mesh>
            <torusGeometry args={[0.52, 0.018, 12, 32]} />
            <meshStandardMaterial color="#58C4FF" emissive="#58C4FF" emissiveIntensity={1.2} transparent opacity={0.75} />
          </mesh>
        )}
        {def.effectKey === 'golden' && (
          <mesh>
            <torusGeometry args={[0.5, 0.016, 12, 32]} />
            <meshStandardMaterial color="#EBD295" emissive="#D4AF63" emissiveIntensity={1.1} metalness={0.9} roughness={0.15} />
          </mesh>
        )}
        {def.effectKey === 'shadow' && (
          <mesh>
            <torusGeometry args={[0.49, 0.016, 8, 24]} />
            <meshStandardMaterial color="#B82132" emissive="#B82132" emissiveIntensity={0.8} transparent opacity={0.65} />
          </mesh>
        )}
        {def.effectKey === 'electric' && (
          <mesh>
            <torusGeometry args={[0.51, 0.014, 6, 12]} />
            <meshStandardMaterial color="#2D8EFF" emissive="#2D8EFF" emissiveIntensity={1.4} transparent opacity={0.85} />
          </mesh>
        )}
      </group>

      {/* Legs */}
      <mesh position={[-0.1, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.28, 6, 12]} />
        <meshStandardMaterial color={def.secondaryColor} roughness={0.42} metalness={characterId === 'iron-man' ? 0.8 : 0.2} />
      </mesh>
      <mesh position={[0.1, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.28, 6, 12]} />
        <meshStandardMaterial color={def.secondaryColor} roughness={0.42} metalness={characterId === 'iron-man' ? 0.8 : 0.2} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.16, 0.48, 16]} />
        <meshStandardMaterial
          color={def.primaryColor}
          roughness={characterId === 'iron-man' ? 0.22 : 0.38}
          metalness={characterId === 'iron-man' ? 0.85 : 0.25}
        />
      </mesh>

      {/* Shoulders & Arms */}
      <mesh position={[-0.27, 0.82, 0]} rotation={[0, 0, 0.18]} castShadow>
        <capsuleGeometry args={[0.06, 0.32, 6, 10]} />
        <meshStandardMaterial color={def.primaryColor} roughness={0.35} metalness={characterId === 'iron-man' ? 0.82 : 0.22} />
      </mesh>
      <mesh position={[0.27, 0.82, 0]} rotation={[0, 0, -0.18]} castShadow>
        <capsuleGeometry args={[0.06, 0.32, 6, 10]} />
        <meshStandardMaterial color={def.primaryColor} roughness={0.35} metalness={characterId === 'iron-man' ? 0.82 : 0.22} />
      </mesh>

      {/* Chest Emblem / Arc Reactor */}
      {characterId === 'iron-man' && (
        <mesh position={[0, 0.88, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.03, 16]} />
          <meshStandardMaterial color="#9BE3FF" emissive="#58C4FF" emissiveIntensity={2.0} />
        </mesh>
      )}
      {characterId === 'wonder-woman' && (
        <mesh position={[0, 0.94, 0.18]}>
          <boxGeometry args={[0.24, 0.06, 0.04]} />
          <meshStandardMaterial color="#EBD295" metalness={0.9} roughness={0.18} />
        </mesh>
      )}
      {(characterId === 'spider-man' || characterId === 'miles-morales') && (
        <mesh position={[0, 0.86, 0.18]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial
            color={characterId === 'miles-morales' ? '#C62839' : '#0B1220'}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>
      )}
      {characterId === 'batwoman' && (
        <mesh position={[0, 0.88, 0.18]}>
          <boxGeometry args={[0.22, 0.075, 0.04]} />
          <meshStandardMaterial color="#B82132" emissive="#7A111D" emissiveIntensity={0.4} metalness={0.6} roughness={0.3} />
        </mesh>
      )}

      {/* Cape for Batwoman */}
      {characterId === 'batwoman' && (
        <mesh position={[0, 0.72, -0.19]} rotation={[0.14, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.72, 0.04]} />
          <meshStandardMaterial color="#12161E" roughness={0.6} metalness={0.2} />
        </mesh>
      )}

      {/* Head */}
      <mesh position={[0, 1.24, 0]} castShadow>
        <sphereGeometry args={[0.18, 22, 22]} />
        <meshStandardMaterial
          color={characterId === 'wonder-woman' ? '#E8C5A5' : def.primaryColor}
          roughness={characterId === 'iron-man' ? 0.2 : 0.35}
          metalness={characterId === 'iron-man' ? 0.85 : 0.15}
        />
      </mesh>

      {/* Eyes / Visors / Tiara */}
      {(characterId === 'spider-man' || characterId === 'miles-morales') && (
        <>
          <mesh position={[-0.07, 1.26, 0.15]} rotation={[0, -0.25, 0.22]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#FFFFFF" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.07, 1.26, 0.15]} rotation={[0, 0.25, -0.22]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#FFFFFF" emissiveIntensity={0.35} />
          </mesh>
        </>
      )}

      {characterId === 'iron-man' && (
        <>
          <mesh position={[0, 1.23, 0.145]}>
            <boxGeometry args={[0.2, 0.19, 0.09]} />
            <meshStandardMaterial color="#D4AF63" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[-0.055, 1.26, 0.195]}>
            <boxGeometry args={[0.055, 0.022, 0.02]} />
            <meshStandardMaterial color="#9BE3FF" emissive="#58C4FF" emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[0.055, 1.26, 0.195]}>
            <boxGeometry args={[0.055, 0.022, 0.02]} />
            <meshStandardMaterial color="#9BE3FF" emissive="#58C4FF" emissiveIntensity={2.0} />
          </mesh>
        </>
      )}

      {characterId === 'wonder-woman' && (
        <>
          {/* Flowing dark hair */}
          <mesh position={[0, 1.2, -0.09]} castShadow>
            <sphereGeometry args={[0.19, 18, 18]} />
            <meshStandardMaterial color="#1B1818" roughness={0.55} />
          </mesh>
          {/* Golden tiara */}
          <mesh position={[0, 1.35, 0.08]} rotation={[0.18, 0, 0]}>
            <torusGeometry args={[0.16, 0.022, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#EBD295" metalness={0.95} roughness={0.14} />
          </mesh>
        </>
      )}

      {characterId === 'batwoman' && (
        <>
          {/* Cowl ears */}
          <mesh position={[-0.1, 1.44, 0]} rotation={[0, 0, 0.15]}>
            <coneGeometry args={[0.045, 0.18, 4]} />
            <meshStandardMaterial color="#161B24" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0.1, 1.44, 0]} rotation={[0, 0, -0.15]}>
            <coneGeometry args={[0.045, 0.18, 4]} />
            <meshStandardMaterial color="#161B24" roughness={0.4} metalness={0.3} />
          </mesh>
          {/* Crimson hair streak */}
          <mesh position={[0, 1.18, -0.14]}>
            <boxGeometry args={[0.24, 0.2, 0.1]} />
            <meshStandardMaterial color="#A81F2D" roughness={0.5} />
          </mesh>
        </>
      )}
    </group>
  )
}
