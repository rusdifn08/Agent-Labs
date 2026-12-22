/**
 * MeetingRoom.jsx
 * Professional glass-enclosed meeting room with conference table,
 * multiple chairs, TV screen, whiteboard, and interactive elements
 */
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ─── Meeting Room TV Screen Texture ───
function createMeetingScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 0, 640, 360);

  // Header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 640, 40);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('📊 AGENT WORKSPACE — TEAM STANDUP', 20, 28);

  // Agenda items
  const items = [
    { text: '✅ Sprint Review — All deliverables on track', y: 75 },
    { text: '🔧 Architecture Audit — CTO review complete', y: 110 },
    { text: '📈 Q4 Revenue Target — 142% pacing', y: 145 },
    { text: '🛡️ Security Scan — Zero vulnerabilities', y: 180 },
    { text: '🎨 Design System v2.4 — Ready for deploy', y: 215 },
    { text: '🤖 AI Research — WebGPU compute verified', y: 250 }
  ];

  items.forEach(item => {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '14px sans-serif';
    ctx.fillText(item.text, 40, item.y);
  });

  // Footer
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 290, 640, 70);
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('NEXT: All-hands Boardroom Session  |  ATTENDEES: 16/16', 20, 330);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

// ─── Conference Chair (lighter version) ───
function ConferenceChair({ position, rotation }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Base */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.025, 5]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Lift */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.28, 12]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[0.42, 0.06, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.7, -0.18]} rotation={[-0.06, 0, 0]} castShadow>
        <boxGeometry args={[0.38, 0.55, 0.035]} />
        <meshStandardMaterial color="#0f172a" roughness={0.45} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-0.22, 0.52, 0]} castShadow>
        <boxGeometry args={[0.04, 0.18, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0.22, 0.52, 0]} castShadow>
        <boxGeometry args={[0.04, 0.18, 0.22]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function MeetingRoom() {
  const holoRef = useRef();
  const screenTex = useMemo(() => createMeetingScreenTexture(), []);

  useFrame((state) => {
    if (holoRef.current) {
      holoRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group position={[-2, 0, -8]} name="meeting-room">
      {/* ── Glass Walls ── */}
      {/* Front wall */}
      <group position={[0, 1.6, 2.5]}>
        <mesh>
          <boxGeometry args={[6, 3.2, 0.04]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent opacity={0.2}
            roughness={0.05} metalness={0.08}
            transmission={0.9} ior={1.5}
          />
        </mesh>
        {/* Frame */}
        <mesh position={[0, 1.63, 0]}>
          <boxGeometry args={[6.08, 0.06, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0, -1.57, 0]}>
          <boxGeometry args={[6.08, 0.06, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Left wall */}
      <group position={[-3, 1.6, 0]}>
        <mesh>
          <boxGeometry args={[0.04, 3.2, 5]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent opacity={0.2}
            roughness={0.05} metalness={0.08}
            transmission={0.9} ior={1.5}
          />
        </mesh>
      </group>

      {/* Back wall (solid) */}
      <mesh position={[0, 1.6, -2.5]} castShadow>
        <boxGeometry args={[6, 3.2, 0.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
      </mesh>

      {/* Right wall (partial glass) */}
      <group position={[3, 1.6, 0]}>
        <mesh>
          <boxGeometry args={[0.04, 3.2, 5]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            transparent opacity={0.2}
            roughness={0.05} metalness={0.08}
            transmission={0.9} ior={1.5}
          />
        </mesh>
      </group>

      {/* Meeting Room Door (glass with sign) */}
      <group position={[1.5, 1.4, 2.5]}>
        <mesh>
          <boxGeometry args={[1.1, 2.8, 0.04]} />
          <meshPhysicalMaterial
            color="#e0f2fe" transparent opacity={0.15}
            roughness={0.05} metalness={0.1} transmission={0.92} ior={1.5}
          />
        </mesh>
        {/* Door frame */}
        <mesh position={[-0.58, 0, 0]}>
          <boxGeometry args={[0.06, 2.85, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0.58, 0, 0]}>
          <boxGeometry args={[0.06, 2.85, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
        </mesh>
        {/* Door handle */}
        <mesh position={[0.4, 0, 0.04]}>
          <cylinderGeometry args={[0.012, 0.012, 0.2, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
        </mesh>
        {/* "MEETING ROOM" sign */}
        <mesh position={[0, 0.8, 0.025]}>
          <planeGeometry args={[0.8, 0.18]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
      </group>

      {/* ── Floor ── */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.25} metalness={0.2} />
      </mesh>

      {/* ── Conference Table ── */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.07, 1.4]} />
        <meshStandardMaterial color="#292524" roughness={0.3} metalness={0.12} />
      </mesh>
      {/* Table edge trim */}
      <mesh position={[0, 0.74, 0.71]}>
        <boxGeometry args={[3.62, 0.065, 0.02]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.74, -0.71]}>
        <boxGeometry args={[3.62, 0.065, 0.02]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.1} />
      </mesh>
      {/* Table legs */}
      {[[-1.6, 0.37, -0.55], [1.6, 0.37, -0.55], [-1.6, 0.37, 0.55], [1.6, 0.37, 0.55]].map(([x, y, z], i) => (
        <mesh key={`tleg-${i}`} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.74, 12]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.15} />
        </mesh>
      ))}

      {/* ── Holographic Center Projector ── */}
      <mesh position={[0, 0.79, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.45, 32]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.1} metalness={0.8} />
      </mesh>
      <group ref={holoRef} position={[0, 0.82, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.35, 32]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.42, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* ── Conference Chairs (8 seats) ── */}
      {/* Left side */}
      <ConferenceChair position={[-1.2, 0, -1.0]} rotation={0} />
      <ConferenceChair position={[0, 0, -1.0]} rotation={0} />
      <ConferenceChair position={[1.2, 0, -1.0]} rotation={0} />
      {/* Right side */}
      <ConferenceChair position={[-1.2, 0, 1.0]} rotation={Math.PI} />
      <ConferenceChair position={[0, 0, 1.0]} rotation={Math.PI} />
      <ConferenceChair position={[1.2, 0, 1.0]} rotation={Math.PI} />
      {/* Heads */}
      <ConferenceChair position={[-2.0, 0, 0]} rotation={Math.PI / 2} />
      <ConferenceChair position={[2.0, 0, 0]} rotation={-Math.PI / 2} />

      {/* ── Wall-mounted TV ── */}
      <group position={[0, 2.0, -2.35]}>
        {/* TV bezel */}
        <mesh castShadow>
          <boxGeometry args={[2.4, 1.35, 0.06]} />
          <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.85} />
        </mesh>
        {/* Screen */}
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[2.3, 1.25]} />
          <meshBasicMaterial map={screenTex} />
        </mesh>
        {/* Mounting bracket */}
        <mesh position={[0, 0, -0.08]}>
          <boxGeometry args={[0.6, 0.3, 0.1]} />
          <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* ── Whiteboard on left wall ── */}
      <group position={[-2.92, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.2, 1.2, 0.04]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.15} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[2.25, 1.25, 0.02]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.15} />
        </mesh>
        {/* Marker tray */}
        <mesh position={[0, -0.62, 0.06]}>
          <boxGeometry args={[0.6, 0.04, 0.08]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
      </group>

      {/* ── Water bottles on table ── */}
      {[-1.0, -0.3, 0.4, 1.1].map((x, i) => (
        <group key={`water-${i}`} position={[x, 0.78, 0.45 * (i % 2 === 0 ? 1 : -1)]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.12, 12]} />
            <meshPhysicalMaterial color="#bfdbfe" transparent opacity={0.7} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.065, 0]}>
            <cylinderGeometry args={[0.012, 0.018, 0.02, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* ── Ceiling lights ── */}
      <group position={[0, 3.1, 0]}>
        <mesh>
          <boxGeometry args={[2.4, 0.04, 0.3]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <pointLight position={[0, -0.3, 0]} intensity={1.5} distance={5} color="#f8fafc" />
      </group>

      {/* ── Room Label (floor decal) ── */}
      <mesh position={[1.5, 0.006, 2.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 0.3]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.3} />
      </mesh>
    </group>
  );
}
