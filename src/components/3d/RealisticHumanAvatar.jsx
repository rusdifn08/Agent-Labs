/**
 * RealisticHumanAvatar.jsx
 * Professional 3D Humanoid Avatar System with Smooth Rounded Geometry
 * Uses capsules, spheres, and cylinders for realistic body proportions
 * Distinct visual styles for CEO, CTO, and all employees
 * Full procedural animation: walking, typing, thinking, celebrating, discussing
 */
import React, { useRef, useMemo, useEffect, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';

// ─── Procedural Skin Material with Subsurface Approximation ───
function createSkinMaterial(tone = 'light') {
  const tones = {
    light: '#f5d0b0',
    medium: '#d4a574',
    tan: '#c49a6c',
    dark: '#8b6f4e',
    olive: '#d4b896'
  };
  return new THREE.MeshStandardMaterial({
    color: tones[tone] || tones.light,
    roughness: 0.55,
    metalness: 0.02
  });
}

// ─── Hair Style Component ───
function HairStyle({ style, color = '#1a1a2e', gender = 'male' }) {
  const hairColor = color;

  if (style === 'hijab') {
    // Hijab / headscarf for CEO Risa
    return (
      <group>
        {/* Hijab outer covering */}
        <mesh position={[0, 0.02, -0.02]} castShadow>
          <sphereGeometry args={[0.195, 24, 24]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.7} />
        </mesh>
        {/* Hijab drape left */}
        <mesh position={[-0.08, -0.12, 0.02]} castShadow>
          <sphereGeometry args={[0.12, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.7} />
        </mesh>
        {/* Hijab drape right */}
        <mesh position={[0.08, -0.12, 0.02]} castShadow>
          <sphereGeometry args={[0.12, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.7} />
        </mesh>
        {/* Neck covering */}
        <mesh position={[0, -0.16, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.12, 20]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.7} />
        </mesh>
      </group>
    );
  }

  if (style === 'short_professional') {
    return (
      <group>
        <mesh position={[0, 0.06, -0.02]} castShadow>
          <sphereGeometry args={[0.178, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color={hairColor} roughness={0.85} />
        </mesh>
        {/* Side burns */}
        <mesh position={[-0.15, -0.02, 0.04]} castShadow>
          <boxGeometry args={[0.03, 0.08, 0.06]} />
          <meshStandardMaterial color={hairColor} roughness={0.85} />
        </mesh>
        <mesh position={[0.15, -0.02, 0.04]} castShadow>
          <boxGeometry args={[0.03, 0.08, 0.06]} />
          <meshStandardMaterial color={hairColor} roughness={0.85} />
        </mesh>
      </group>
    );
  }

  if (style === 'slicked_back') {
    return (
      <group>
        <mesh position={[0, 0.05, -0.03]} castShadow>
          <sphereGeometry args={[0.18, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={hairColor} roughness={0.3} metalness={0.15} />
        </mesh>
      </group>
    );
  }

  if (style === 'ponytail') {
    return (
      <group>
        <mesh position={[0, 0.06, -0.02]} castShadow>
          <sphereGeometry args={[0.178, 20, 20]} />
          <meshStandardMaterial color={hairColor} roughness={0.75} />
        </mesh>
        {/* Ponytail */}
        <mesh position={[0, -0.04, -0.16]} rotation={[0.5, 0, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.03, 0.18, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.75} />
        </mesh>
      </group>
    );
  }

  if (style === 'curly') {
    return (
      <group>
        <mesh position={[0, 0.06, 0]} castShadow>
          <sphereGeometry args={[0.19, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>
        {/* Curly volume sides */}
        <mesh position={[-0.14, 0.02, 0]} castShadow>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>
        <mesh position={[0.14, 0.02, 0]} castShadow>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={hairColor} roughness={0.9} />
        </mesh>
      </group>
    );
  }

  if (style === 'bun') {
    return (
      <group>
        <mesh position={[0, 0.06, -0.02]} castShadow>
          <sphereGeometry args={[0.178, 20, 20]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>
        {/* Hair bun */}
        <mesh position={[0, 0.12, -0.12]} castShadow>
          <sphereGeometry args={[0.065, 16, 16]} />
          <meshStandardMaterial color={hairColor} roughness={0.7} />
        </mesh>
      </group>
    );
  }

  // Default short hair
  return (
    <group>
      <mesh position={[0, 0.06, -0.02]} castShadow>
        <sphereGeometry args={[0.175, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={hairColor} roughness={0.8} />
      </mesh>
    </group>
  );
}

// ─── Glasses Component ───
function Glasses({ style = 'round', color = '#0f172a' }) {
  if (style === 'round') {
    return (
      <group position={[0, 0.01, 0.155]}>
        <mesh position={[-0.052, 0, 0]}>
          <torusGeometry args={[0.032, 0.005, 8, 20]} />
          <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.052, 0, 0]}>
          <torusGeometry args={[0.032, 0.005, 8, 20]} />
          <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Bridge */}
        <mesh position={[0, 0.005, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.04, 8]} rotation={[0, 0, Math.PI / 2]} />
          <meshStandardMaterial color={color} metalness={0.9} />
        </mesh>
        {/* Temple arms */}
        <mesh position={[-0.082, 0, -0.04]} rotation={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.08, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={color} metalness={0.9} />
        </mesh>
        <mesh position={[0.082, 0, -0.04]} rotation={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.003, 0.003, 0.08, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={color} metalness={0.9} />
        </mesh>
      </group>
    );
  }
  return null;
}

// ─── Realistic Human Body ───
export function RealisticHumanBody({
  agent,
  isWalking,
  isSelected,
  isDiscussing = false,
  isSitting = false,
  isFired = false
}) {
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();
  const torsoRef = useRef();

  const config = useMemo(() => getAgentAppearance(agent), [agent.id, agent.outfit]);
  const isWorking = agent.status === 'WORKING' || isSitting;
  const isThinking = agent.status === 'THINKING';
  const isCelebrating = agent.status === 'CELEBRATING';

  // ─── Procedural Animation Frame Loop ───
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (isFired) {
      if (headRef.current) headRef.current.rotation.x = 0.35;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0.1;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0.1;
      return;
    }

    if (isWalking) {
      const walkCycle = t * 10;
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = Math.sin(walkCycle) * 0.5;
        rightLegRef.current.rotation.x = -Math.sin(walkCycle) * 0.5;
      }
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -Math.sin(walkCycle) * 0.42;
        rightArmRef.current.rotation.x = Math.sin(walkCycle) * 0.42;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(walkCycle * 0.5) * 0.06;
      }
      if (torsoRef.current) {
        torsoRef.current.rotation.z = Math.sin(walkCycle) * 0.03;
      }
    } else if (isDiscussing) {
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8);
      }
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -0.6 + Math.sin(t * 3) * 0.25;
        rightArmRef.current.rotation.x = -0.5 + Math.cos(t * 2.5) * 0.2;
        leftArmRef.current.rotation.z = 0.3 + Math.sin(t * 2) * 0.15;
        rightArmRef.current.rotation.z = -0.3 + Math.cos(t * 1.8) * 0.15;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(t * 1.5) * 0.2;
        headRef.current.rotation.x = -0.05 + Math.cos(t * 2) * 0.05;
      }
    } else if (isSitting || isWorking) {
      // Seated pose: bent knees + typing arms
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -1.15, delta * 8);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -1.15, delta * 8);
      }
      const typeSpeed = t * 12;
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -0.85 + Math.sin(typeSpeed) * 0.1;
        rightArmRef.current.rotation.x = -0.85 + Math.cos(typeSpeed) * 0.1;
        leftArmRef.current.rotation.z = 0.15;
        rightArmRef.current.rotation.z = -0.15;
      }
      if (headRef.current) {
        headRef.current.rotation.x = 0.15 + Math.sin(t * 2) * 0.04;
        headRef.current.rotation.y = 0;
        headRef.current.rotation.z = 0;
      }
      if (torsoRef.current) {
        torsoRef.current.rotation.z = 0;
      }
    } else {
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, delta * 8);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, delta * 8);
      }

      if (isThinking) {
        if (headRef.current) {
          headRef.current.rotation.z = 0.12 + Math.sin(t * 1.5) * 0.06;
          headRef.current.rotation.y = 0.15 + Math.cos(t * 1.2) * 0.05;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = -1.3;
          rightArmRef.current.rotation.z = -0.3;
        }
      } else if (isCelebrating) {
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -2.8 + Math.sin(t * 7) * 0.2;
          rightArmRef.current.rotation.x = -2.8 + Math.cos(t * 7) * 0.2;
          leftArmRef.current.rotation.z = 0.4;
          rightArmRef.current.rotation.z = -0.4;
        }
        if (headRef.current) {
          headRef.current.rotation.y = Math.sin(t * 5) * 0.15;
        }
      } else {
        if (headRef.current) {
          headRef.current.rotation.set(0, Math.sin(t * 0.5) * 0.03, 0);
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, delta * 6);
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, delta * 6);
          leftArmRef.current.rotation.z = 0.08;
          rightArmRef.current.rotation.z = -0.08;
        }
        if (torsoRef.current) {
          torsoRef.current.position.y = 0.74 + Math.sin(t * 1.5) * 0.005;
        }
      }
    }
  });

  const skinMat = useMemo(() => createSkinMaterial(config.skinTone), [config.skinTone]);

  return (
    <group>
      {/* ── TORSO (Smooth Capsule Shape) ── */}
      <group ref={torsoRef} position={[0, 0.74, 0]}>
        {/* Upper body - rounded */}
        <mesh castShadow>
          <capsuleGeometry args={[0.14, 0.22, 8, 16]} />
          <meshStandardMaterial
            color={config.jacketColor}
            roughness={config.jacketRoughness || 0.4}
            metalness={config.jacketMetalness || 0.05}
            emissive={isSelected ? config.jacketColor : '#000000'}
            emissiveIntensity={isSelected ? 0.15 : 0}
          />
        </mesh>

        {/* Collar / Neckline */}
        <mesh position={[0, 0.2, 0.06]} castShadow>
          <sphereGeometry args={[0.06, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={config.shirtColor || '#ffffff'} roughness={0.5} />
        </mesh>

        {/* Tie for suited agents */}
        {config.hasTie && (
          <group position={[0, 0.06, 0.145]}>
            {/* Tie knot */}
            <mesh>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial color={config.tieColor} roughness={0.3} />
            </mesh>
            {/* Tie body */}
            <mesh position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.022, 0.012, 0.22, 6]} />
              <meshStandardMaterial color={config.tieColor} roughness={0.3} />
            </mesh>
          </group>
        )}

        {/* ID Badge on lanyard */}
        <group position={[0.1, -0.05, 0.145]}>
          {/* Lanyard */}
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.24, 6]} />
            <meshStandardMaterial color={agent.color || '#0284c7'} />
          </mesh>
          {/* Badge card */}
          <mesh castShadow>
            <boxGeometry args={[0.055, 0.075, 0.005]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          {/* Photo placeholder */}
          <mesh position={[0, 0.01, 0.003]}>
            <planeGeometry args={[0.04, 0.04]} />
            <meshBasicMaterial color={agent.color || '#38bdf8'} />
          </mesh>
        </group>
      </group>

      {/* ── HIPS / BELT ── */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.04, 6, 12]} />
        <meshStandardMaterial color={config.beltColor || '#0a0a0a'} roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Belt buckle */}
      <mesh position={[0, 0.52, 0.12]}>
        <boxGeometry args={[0.04, 0.03, 0.008]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* ── HEAD ── */}
      <group ref={headRef} position={[0, 1.12, 0]}>
        {/* Face - smooth sphere */}
        <mesh castShadow>
          <sphereGeometry args={[0.155, 28, 28]} />
          <primitive object={skinMat} attach="material" />
        </mesh>

        {/* Ears */}
        <mesh position={[-0.155, -0.02, 0]} castShadow>
          <sphereGeometry args={[0.028, 10, 10]} />
          <primitive object={skinMat} attach="material" />
        </mesh>
        <mesh position={[0.155, -0.02, 0]} castShadow>
          <sphereGeometry args={[0.028, 10, 10]} />
          <primitive object={skinMat} attach="material" />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.048, 0.015, 0.14]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} />
        </mesh>
        <mesh position={[0.048, 0.015, 0.14]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} />
        </mesh>
        {/* Pupils */}
        <mesh position={[-0.048, 0.015, 0.16]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.2} />
        </mesh>
        <mesh position={[0.048, 0.015, 0.16]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.2} />
        </mesh>

        {/* Nose */}
        <mesh position={[0, -0.015, 0.155]} castShadow>
          <sphereGeometry args={[0.018, 10, 10]} />
          <primitive object={skinMat} attach="material" />
        </mesh>

        {/* Mouth */}
        <mesh position={[0, -0.055, 0.14]}>
          <cylinderGeometry args={[0.025, 0.025, 0.005, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#c47a7a" roughness={0.5} />
        </mesh>

        {/* Eyebrows */}
        <mesh position={[-0.048, 0.045, 0.145]}>
          <boxGeometry args={[0.04, 0.006, 0.008]} />
          <meshStandardMaterial color={config.hairColor || '#1a1a2e'} roughness={0.8} />
        </mesh>
        <mesh position={[0.048, 0.045, 0.145]}>
          <boxGeometry args={[0.04, 0.006, 0.008]} />
          <meshStandardMaterial color={config.hairColor || '#1a1a2e'} roughness={0.8} />
        </mesh>

        {/* Hair */}
        <HairStyle style={config.hairStyle} color={config.hairColor} gender={config.gender} />

        {/* Glasses if applicable */}
        {config.hasGlasses && <Glasses style={config.glassesStyle} color={config.glassesColor} />}
      </group>

      {/* ── NECK ── */}
      <mesh position={[0, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.1, 16]} />
        <primitive object={skinMat} attach="material" />
      </mesh>

      {/* ── LEFT ARM ── */}
      <group ref={leftArmRef} position={[-0.2, 0.92, 0]}>
        {/* Shoulder */}
        <mesh castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        {/* Upper arm */}
        <mesh position={[0, -0.13, 0]} castShadow>
          <capsuleGeometry args={[0.04, 0.14, 6, 12]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        {/* Elbow */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        {/* Forearm */}
        <mesh position={[0, -0.32, 0]} castShadow>
          <capsuleGeometry args={[0.032, 0.1, 6, 12]} />
          <meshStandardMaterial color={config.sleeveColor || config.jacketColor} roughness={0.4} />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -0.4, 0]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <primitive object={skinMat} attach="material" />
        </mesh>
      </group>

      {/* ── RIGHT ARM ── */}
      <group ref={rightArmRef} position={[0.2, 0.92, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.13, 0]} castShadow>
          <capsuleGeometry args={[0.04, 0.14, 6, 12]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.22, 0]} castShadow>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color={config.jacketColor} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.32, 0]} castShadow>
          <capsuleGeometry args={[0.032, 0.1, 6, 12]} />
          <meshStandardMaterial color={config.sleeveColor || config.jacketColor} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.4, 0]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <primitive object={skinMat} attach="material" />
        </mesh>
      </group>

      {/* ── LEFT LEG ── */}
      <group ref={leftLegRef} position={[-0.08, 0.48, 0]}>
        {/* Thigh */}
        <mesh position={[0, -0.12, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.14, 6, 12]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        {/* Knee joint */}
        <mesh position={[0, -0.24, 0]} castShadow>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        {/* Calf */}
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.038, 0.12, 6, 12]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        {/* Shoe */}
        <mesh position={[0, -0.44, 0.03]} castShadow>
          <capsuleGeometry args={[0.04, 0.06, 6, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={config.shoeColor || '#0a0a0a'} roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* ── RIGHT LEG ── */}
      <group ref={rightLegRef} position={[0.08, 0.48, 0]}>
        <mesh position={[0, -0.12, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.14, 6, 12]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.24, 0]} castShadow>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.038, 0.12, 6, 12]} />
          <meshStandardMaterial color={config.pantsColor} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.44, 0.03]} castShadow>
          <capsuleGeometry args={[0.04, 0.06, 6, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={config.shoeColor || '#0a0a0a'} roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* ── Fired visual: Red X overlay ── */}
      {isFired && (
        <group position={[0, 0.7, 0.2]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.5, 0.05, 0.01]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.5, 0.05, 0.01]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ─── Agent Appearance Configuration per ID ───
function getAgentAppearance(agent) {
  const appearances = {
    'agent-ceo': {
      skinTone: 'medium',
      hairStyle: 'hijab',
      hairColor: '#1e1b4b',
      gender: 'female',
      jacketColor: '#1e1b4b', // Deep navy blazer
      jacketRoughness: 0.3,
      jacketMetalness: 0.1,
      shirtColor: '#f8fafc',
      pantsColor: '#0f172a',
      hasTie: false,
      tieColor: '#dc2626',
      hasGlasses: false,
      shoeColor: '#1a1a2e',
      beltColor: '#1e1b4b',
      sleeveColor: '#1e1b4b'
    },
    'agent-cto': {
      skinTone: 'medium',
      hairStyle: 'short_professional',
      hairColor: '#0f0f1a',
      gender: 'male',
      jacketColor: '#1e293b', // Tech blazer dark
      jacketRoughness: 0.35,
      jacketMetalness: 0.08,
      shirtColor: '#e2e8f0',
      pantsColor: '#0f172a',
      hasTie: false,
      hasGlasses: true,
      glassesStyle: 'round',
      glassesColor: '#0f172a',
      shoeColor: '#1a1a2e',
      beltColor: '#0a0a0a'
    },
    'agent-pm': {
      skinTone: 'light',
      hairStyle: 'ponytail',
      hairColor: '#1a1a2e',
      gender: 'female',
      jacketColor: '#6366f1',
      shirtColor: '#f8fafc',
      pantsColor: '#1e1b4b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#0a0a0a'
    },
    'agent-fe': {
      skinTone: 'tan',
      hairStyle: 'curly',
      hairColor: '#292524',
      gender: 'male',
      jacketColor: '#0284c7', // Blue hoodie
      shirtColor: '#0ea5e9',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#334155'
    },
    'agent-be': {
      skinTone: 'tan',
      hairStyle: 'short_professional',
      hairColor: '#0f0f1a',
      gender: 'male',
      jacketColor: '#1e293b',
      shirtColor: '#f8fafc',
      pantsColor: '#0f172a',
      hasTie: false,
      hasGlasses: true,
      glassesStyle: 'round',
      glassesColor: '#334155',
      shoeColor: '#0a0a0a'
    },
    'agent-devops': {
      skinTone: 'light',
      hairStyle: 'slicked_back',
      hairColor: '#92400e',
      gender: 'male',
      jacketColor: '#0891b2',
      shirtColor: '#f0f9ff',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#334155'
    },
    'agent-qa': {
      skinTone: 'light',
      hairStyle: 'bun',
      hairColor: '#78350f',
      gender: 'female',
      jacketColor: '#059669',
      shirtColor: '#f0fdf4',
      pantsColor: '#0f172a',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#0a0a0a'
    },
    'agent-sec': {
      skinTone: 'dark',
      hairStyle: 'short_professional',
      hairColor: '#0f0f0f',
      gender: 'male',
      jacketColor: '#0f0f0f', // Tactical black
      jacketRoughness: 0.6,
      shirtColor: '#1e293b',
      pantsColor: '#0a0a0a',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#0a0a0a'
    },
    'agent-uiux': {
      skinTone: 'light',
      hairStyle: 'ponytail',
      hairColor: '#0f0f1a',
      gender: 'female',
      jacketColor: '#d97706',
      shirtColor: '#fffbeb',
      pantsColor: '#292524',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#1a1a2e'
    },
    'agent-copy': {
      skinTone: 'light',
      hairStyle: 'curly',
      hairColor: '#78350f',
      gender: 'male',
      jacketColor: '#b45309',
      shirtColor: '#fef3c7',
      pantsColor: '#292524',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#1c1917'
    },
    'agent-growth': {
      skinTone: 'tan',
      hairStyle: 'short_professional',
      hairColor: '#1c1917',
      gender: 'male',
      jacketColor: '#f59e0b',
      shirtColor: '#fef3c7',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#0a0a0a'
    },
    'agent-biz': {
      skinTone: 'light',
      hairStyle: 'bun',
      hairColor: '#1a1a2e',
      gender: 'female',
      jacketColor: '#fef3c7', // Cream blazer
      jacketRoughness: 0.35,
      shirtColor: '#f8fafc',
      pantsColor: '#0f172a',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#1a1a2e'
    },
    'agent-acc': {
      skinTone: 'light',
      hairStyle: 'slicked_back',
      hairColor: '#57534e',
      gender: 'male',
      jacketColor: '#1e3a5f', // Navy formal
      jacketRoughness: 0.3,
      shirtColor: '#f8fafc',
      pantsColor: '#0f172a',
      hasTie: true,
      tieColor: '#0f766e',
      hasGlasses: true,
      glassesStyle: 'round',
      glassesColor: '#78716c',
      shoeColor: '#0a0a0a'
    },
    'agent-fin': {
      skinTone: 'light',
      hairStyle: 'ponytail',
      hairColor: '#854d0e',
      gender: 'female',
      jacketColor: '#334155',
      shirtColor: '#f8fafc',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#1a1a2e'
    },
    'agent-hr': {
      skinTone: 'light',
      hairStyle: 'curly',
      hairColor: '#92400e',
      gender: 'female',
      jacketColor: '#0d9488',
      shirtColor: '#f0fdfa',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: false,
      shoeColor: '#0a0a0a'
    },
    'agent-ai': {
      skinTone: 'light',
      hairStyle: 'bun',
      hairColor: '#44403c',
      gender: 'female',
      jacketColor: '#f8fafc', // Lab coat white
      jacketRoughness: 0.25,
      shirtColor: '#e0e7ff',
      pantsColor: '#1e293b',
      hasTie: false,
      hasGlasses: true,
      glassesStyle: 'round',
      glassesColor: '#7c3aed',
      shoeColor: '#0a0a0a'
    }
  };

  const base = appearances[agent.id] || {
    skinTone: 'light',
    hairStyle: 'short_professional',
    hairColor: '#1a1a2e',
    gender: 'male',
    jacketColor: agent.color || '#334155',
    shirtColor: '#f8fafc',
    pantsColor: '#1e293b',
    hasTie: false,
    hasGlasses: false,
    shoeColor: '#0a0a0a'
  };

  // Align mockData outfit keys with visual accents
  const outfit = agent.outfit;
  if (!outfit) return base;

  const outfitAccents = {
    charcoal_suit: { jacketColor: '#1e293b', pantsColor: '#0f172a', hasTie: true, tieColor: '#dc2626', jacketRoughness: 0.3 },
    blazer_tech: { jacketColor: '#1e293b', shirtColor: '#e2e8f0', pantsColor: '#0f172a' },
    modern_casual: { jacketColor: '#6366f1', pantsColor: '#1e1b4b' },
    hoodie_blue: { jacketColor: '#0284c7', pantsColor: '#1e293b', shirtColor: '#0ea5e9' },
    tech_vest: { jacketColor: '#1e293b', shirtColor: '#f8fafc' },
    casual_plaid: { jacketColor: '#0891b2', pantsColor: '#1e293b' },
    tactical_black: { jacketColor: '#0f0f0f', pantsColor: '#0a0a0a', jacketRoughness: 0.6 },
    tech_emerald: { jacketColor: '#059669', pantsColor: '#0f172a' },
    cream_blazer: { jacketColor: '#fef3c7', pantsColor: '#0f172a', jacketRoughness: 0.35 },
    formal_navy: { jacketColor: '#1e3a5f', pantsColor: '#0f172a', hasTie: true, tieColor: '#0f766e' },
    smart_grey: { jacketColor: '#334155', pantsColor: '#1e293b' },
    designer_chic: { jacketColor: '#d97706', pantsColor: '#292524' },
    urban_amber: { jacketColor: '#b45309', pantsColor: '#292524' },
    smart_casual_gold: { jacketColor: '#f59e0b', pantsColor: '#1e293b' },
    warm_teal: { jacketColor: '#0d9488', pantsColor: '#1e293b' },
    scholarly_lab: { jacketColor: '#f8fafc', pantsColor: '#1e293b', jacketRoughness: 0.25 }
  };

  return { ...base, ...(outfitAccents[outfit] || {}) };
}

/** Owner walk-mode avatar config (third-person) */
export const OWNER_AGENT_STUB = {
  id: 'owner-player',
  name: 'Owner',
  role: 'Workspace Owner',
  outfit: 'charcoal_suit',
  color: '#0284c7',
  status: 'IDLE'
};
