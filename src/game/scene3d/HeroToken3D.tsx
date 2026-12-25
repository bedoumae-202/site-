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
 * Upgraded Procedural 3D Superhero Token (Placeholder Figurine Asset).
 * Distinct hero silhouettes, shoulder armor, belts, emblems, glowing visors,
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
        rootRef.current.rotation.y += delta * 0.72
      }
      if (celebrating) {
        rootRef.current.position.y = position[1] + Math.abs(Math.sin(t * 7)) * 0.28
        rootRef.current.rotation.y += delta * 4.5
      } else if (walking) {
        rootRef.current.position.y = position[1] + Math.abs(Math.sin(t * 10)) * 0.14
      } else {
        rootRef.current.position.y = position[1] + Math.sin(t * 2.2) * 0.032
      }
    }
    if (effectRef.current) {
      effectRef.current.rotation.z = t * 0.9
      effectRef.current.rotation.y = -t * 0.6
    }
  })

  const metallic = characterId === 'iron-man' ? 0.88 : 0.24
  const rough = characterId === 'iron-man' ? 0.2 : 0.38

  return (
    <group ref={rootRef} position={position} scale={scale}>
      {/* Luxury beveled obsidian & gold plinth */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.5, 0.16, 32]} />
        <meshStandardMaterial color="#0E1624" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.165, 0]} receiveShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.035, 32]} />
        <meshStandardMaterial color="#D4AF63" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Cosmetic Character-Specific Effect Ring (Purely Visual) */}
      <group ref={effectRef} position={[0, 0.195, 0]} rotation={[Math.PI / 2, 0, 0]}>
        {def.effectKey === 'web' && (
          <mesh>
            <torusGeometry args={[0.49, 0.013, 8, 6]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#C62839" emissiveIntensity={0.7} transparent opacity={0.75} />
          </mesh>
        )}
        {def.effectKey === 'holo' && (
          <mesh>
            <torusGeometry args={[0.53, 0.02, 12, 36]} />
            <meshStandardMaterial color="#58C4FF" emissive="#58C4FF" emissiveIntensity={1.4} transparent opacity={0.8} />
          </mesh>
        )}
        {def.effectKey === 'golden' && (
          <mesh>
            <torusGeometry args={[0.51, 0.018, 12, 36]} />
            <meshStandardMaterial color="#EBD295" emissive="#D4AF63" emissiveIntensity={1.2} metalness={0.9} roughness={0.14} />
          </mesh>
        )}
        {def.effectKey === 'shadow' && (
          <mesh>
            <torusGeometry args={[0.5, 0.017, 8, 28]} />
            <meshStandardMaterial color="#B82132" emissive="#B82132" emissiveIntensity={0.9} transparent opacity={0.7} />
          </mesh>
        )}
        {def.effectKey === 'electric' && (
          <mesh>
            <torusGeometry args={[0.52, 0.016, 6, 12]} />
            <meshStandardMaterial color="#2D8EFF" emissive="#2D8EFF" emissiveIntensity={1.5} transparent opacity={0.88} />
          </mesh>
        )}
      </group>

      {/* Boots */}
      <mesh position={[-0.11, 0.25, 0.04]} castShadow>
        <boxGeometry args={[0.13, 0.14, 0.2]} />
        <meshStandardMaterial color={characterId === 'wonder-woman' ? '#B8333D' : def.primaryColor} metalness={metallic} roughness={rough} />
      </mesh>
      <mesh position={[0.11, 0.25, 0.04]} castShadow>
        <boxGeometry args={[0.13, 0.14, 0.2]} />
        <meshStandardMaterial color={characterId === 'wonder-woman' ? '#B8333D' : def.primaryColor} metalness={metallic} roughness={rough} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.11, 0.45, 0]} castShadow>
        <capsuleGeometry args={[0.078, 0.26, 8, 12]} />
        <meshStandardMaterial color={def.secondaryColor} roughness={rough} metalness={metallic} />
      </mesh>
      <mesh position={[0.11, 0.45, 0]} castShadow>
        <capsuleGeometry args={[0.078, 0.26, 8, 12]} />
        <meshStandardMaterial color={def.secondaryColor} roughness={rough} metalness={metallic} />
      </mesh>

      {/* Utility / Accent Belt */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.185, 0.175, 0.08, 18]} />
        <meshStandardMaterial
          color={characterId === 'batwoman' ? '#B82132' : characterId === 'spider-man' ? '#C62839' : '#D4AF63'}
          metalness={characterId === 'iron-man' || characterId === 'wonder-woman' ? 0.9 : 0.4}
          roughness={0.25}
        />
      </mesh>

      {/* Sculpted Torso */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.165, 0.46, 18]} />
        <meshStandardMaterial color={def.primaryColor} roughness={rough} metalness={metallic} />
      </mesh>

      {/* Shoulder Pauldrons */}
      <mesh position={[-0.24, 1.0, 0]} castShadow>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial
          color={characterId === 'iron-man' ? '#D4AF63' : def.primaryColor}
          metalness={metallic}
          roughness={rough}
        />
      </mesh>
      <mesh position={[0.24, 1.0, 0]} castShadow>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial
          color={characterId === 'iron-man' ? '#D4AF63' : def.primaryColor}
          metalness={metallic}
          roughness={rough}
        />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.28, 0.82, 0]} rotation={[0, 0, 0.16]} castShadow>
        <capsuleGeometry args={[0.062, 0.3, 6, 10]} />
        <meshStandardMaterial color={def.primaryColor} roughness={rough} metalness={metallic} />
      </mesh>
      <mesh position={[0.28, 0.82, 0]} rotation={[0, 0, -0.16]} castShadow>
        <capsuleGeometry args={[0.062, 0.3, 6, 10]} />
        <meshStandardMaterial color={def.primaryColor} roughness={rough} metalness={metallic} />
      </mesh>

      {/* Wonder Woman Silver/Gold Bracelets */}
      {characterId === 'wonder-woman' && (
        <>
          <mesh position={[-0.31, 0.69, 0]} rotation={[0, 0, 0.16]}>
            <cylinderGeometry args={[0.068, 0.068, 0.09, 12]} />
            <meshStandardMaterial color="#EBD295" metalness={0.95} roughness={0.14} />
          </mesh>
          <mesh position={[0.31, 0.69, 0]} rotation={[0, 0, -0.16]}>
            <cylinderGeometry args={[0.068, 0.068, 0.09, 12]} />
            <meshStandardMaterial color="#EBD295" metalness={0.95} roughness={0.14} />
          </mesh>
        </>
      )}

      {/* Chest Emblems */}
      {characterId === 'iron-man' && (
        <mesh position={[0, 0.9, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.035, 18]} />
          <meshStandardMaterial color="#A8ECFF" emissive="#58C4FF" emissiveIntensity={2.4} />
        </mesh>
      )}
      {characterId === 'wonder-woman' && (
        <mesh position={[0, 0.96, 0.195]}>
          <boxGeometry args={[0.26, 0.075, 0.04]} />
          <meshStandardMaterial color="#EBD295" metalness={0.95} roughness={0.15} />
        </mesh>
      )}
      {(characterId === 'spider-man' || characterId === 'miles-morales') && (
        <mesh position={[0, 0.89, 0.195]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color={characterId === 'miles-morales' ? '#C62839' : '#0B1220'}
            metalness={0.5}
            roughness={0.28}
          />
        </mesh>
      )}
      {characterId === 'batwoman' && (
        <mesh position={[0, 0.9, 0.195]}>
          <boxGeometry args={[0.24, 0.08, 0.04]} />
          <meshStandardMaterial color="#B82132" emissive="#8A1420" emissiveIntensity={0.55} metalness={0.65} roughness={0.25} />
        </mesh>
      )}

      {/* Cape for Batwoman */}
      {characterId === 'batwoman' && (
        <mesh position={[0, 0.72, -0.21]} rotation={[0.16, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.78, 0.045]} />
          <meshStandardMaterial color="#0F131B" roughness={0.55} metalness={0.22} />
        </mesh>
      )}

      {/* Neck & Head */}
      <mesh position={[0, 1.13, 0]}>
        <cylinderGeometry args={[0.075, 0.09, 0.12, 12]} />
        <meshStandardMaterial color={characterId === 'wonder-woman' ? '#EBC5A2' : def.primaryColor} roughness={rough} metalness={metallic} />
      </mesh>
      <mesh position={[0, 1.29, 0]} castShadow>
        <sphereGeometry args={[0.19, 26, 26]} />
        <meshStandardMaterial
          color={characterId === 'wonder-woman' ? '#EBC5A2' : def.primaryColor}
          roughness={characterId === 'iron-man' ? 0.18 : 0.34}
          metalness={characterId === 'iron-man' ? 0.9 : 0.18}
        />
      </mesh>

      {/* Eyes / Masks / Helmets */}
      {(characterId === 'spider-man' || characterId === 'miles-morales') && (
        <>
          <mesh position={[-0.075, 1.31, 0.155]} rotation={[0, -0.24, 0.24]}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#FFFFFF" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.075, 1.31, 0.155]} rotation={[0, 0.24, -0.24]}>
            <sphereGeometry args={[0.052, 14, 14]} />
            <meshStandardMaterial color="#F5EFE2" emissive="#FFFFFF" emissiveIntensity={0.45} />
          </mesh>
        </>
      )}

      {characterId === 'iron-man' && (
        <>
          <mesh position={[0, 1.28, 0.15]}>
            <boxGeometry args={[0.21, 0.2, 0.09]} />
            <meshStandardMaterial color="#D4AF63" metalness={0.94} roughness={0.16} />
          </mesh>
          <mesh position={[-0.058, 1.31, 0.2]}>
            <boxGeometry args={[0.058, 0.024, 0.022]} />
            <meshStandardMaterial color="#A8ECFF" emissive="#58C4FF" emissiveIntensity={2.4} />
          </mesh>
          <mesh position={[0.058, 1.31, 0.2]}>
            <boxGeometry args={[0.058, 0.024, 0.022]} />
            <meshStandardMaterial color="#A8ECFF" emissive="#58C4FF" emissiveIntensity={2.4} />
          </mesh>
        </>
      )}

      {characterId === 'wonder-woman' && (
        <>
          <mesh position={[0, 1.24, -0.1]} castShadow>
            <sphereGeometry args={[0.205, 20, 20]} />
            <meshStandardMaterial color="#15141A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.4, 0.085]} rotation={[0.18, 0, 0]}>
            <torusGeometry args={[0.165, 0.025, 10, 28, Math.PI]} />
            <meshStandardMaterial color="#EBD295" metalness={0.96} roughness={0.12} />
          </mesh>
        </>
      )}

      {characterId === 'batwoman' && (
        <>
          <mesh position={[-0.105, 1.5, 0]} rotation={[0, 0, 0.14]}>
            <coneGeometry args={[0.048, 0.2, 4]} />
            <meshStandardMaterial color="#161B24" roughness={0.38} metalness={0.32} />
          </mesh>
          <mesh position={[0.105, 1.5, 0]} rotation={[0, 0, -0.14]}>
            <coneGeometry args={[0.048, 0.2, 4]} />
            <meshStandardMaterial color="#161B24" roughness={0.38} metalness={0.32} />
          </mesh>
          <mesh position={[0, 1.22, -0.15]}>
            <boxGeometry args={[0.26, 0.22, 0.11]} />
            <meshStandardMaterial color="#A81F2D" roughness={0.45} />
          </mesh>
        </>
      )}
    </group>
  )
}
