/**
 * ExecutiveOfficeRooms.jsx
 * Glass-walled private offices for CEO and CTO with name plates,
 * complete desks, computers, personal items, and realistic furnishings
 */
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ─── Glass Door Name Plate Texture Generator ───
function createNamePlateTexture(name, title, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Frosted glass background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.roundRect(16, 16, 992, 224, 16);
  ctx.fill();

  // Accent stripe left
  ctx.fillStyle = accentColor;
  ctx.fillRect(16, 16, 8, 224);

  // Accent line bottom
  ctx.fillStyle = accentColor;
  ctx.fillRect(40, 200, 944, 3);

  // Name text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(name, 48, 100);

  // Full title text - DO NOT ABBREVIATE
  ctx.fillStyle = '#94a3b8';
  ctx.font = '28px sans-serif';
  ctx.fillText(title, 48, 170);

  // Small icon
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(968, 40, 12, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

// ─── Executive Monitor Screen Texture ───
function createExecutiveScreenTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  if (type === 'ceo_dashboard') {
    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 640, 36);
    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('AGENT WORKSPACE // CEO EXECUTIVE DASHBOARD', 16, 24);

    // Revenue chart
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 280);
    const points = [280, 260, 240, 220, 200, 180, 160, 140, 120, 100, 85, 70];
    points.forEach((y, i) => {
      ctx.lineTo(40 + i * 50, y);
    });
    ctx.stroke();

    // KPI cards
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(420, 60, 200, 70, 8);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('$4.2M ARR', 440, 100);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.fillText('Annual Recurring Revenue', 440, 120);

    ctx.fillStyle = '#1e293b';
    ctx.roundRect(420, 145, 200, 70, 8);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('16 Agents', 440, 185);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.fillText('Active AI Workforce', 440, 205);

    ctx.fillStyle = '#1e293b';
    ctx.roundRect(420, 230, 200, 70, 8);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('94.2%', 440, 270);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.fillText('Team Satisfaction Score', 440, 290);
  } else if (type === 'cto_architecture') {
    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 640, 36);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('AGENT WORKSPACE // CTO SYSTEM ARCHITECTURE', 16, 24);

    // System architecture nodes
    const nodes = [
      { x: 120, y: 120, label: 'API Gateway', color: '#38bdf8' },
      { x: 320, y: 80, label: 'LangGraph', color: '#a855f7' },
      { x: 520, y: 120, label: 'Vector DB', color: '#10b981' },
      { x: 120, y: 240, label: 'Redis Pub/Sub', color: '#ef4444' },
      { x: 320, y: 200, label: 'Agent Pool', color: '#f59e0b' },
      { x: 520, y: 240, label: 'GPU Cluster', color: '#6366f1' }
    ];

    // Draw connections
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [1, 4], [2, 5]].forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    });

    // Draw nodes
    nodes.forEach(n => {
      ctx.fillStyle = n.color + '33';
      ctx.beginPath();
      ctx.arc(n.x, n.y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 48);
    });
    ctx.textAlign = 'left';

    // Status bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 320, 640, 40);
    ctx.fillStyle = '#10b981';
    ctx.font = '12px monospace';
    ctx.fillText('● ALL SYSTEMS NOMINAL  |  LATENCY: 18ms  |  UPTIME: 99.97%  |  PODS: 24/24 HEALTHY', 16, 344);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

// ─── Executive Office Desk (Premium) ───
function ExecutiveDesk({ position, rotation, type = 'ceo', screenTexture }) {
  const isCeo = type === 'ceo';
  const deskColor = isCeo ? '#2d1810' : '#1e293b';
  const accentColor = isCeo ? '#d97706' : '#38bdf8';

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* L-shaped desk top */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.06, 1.0]} />
        <meshStandardMaterial color={deskColor} roughness={0.25} metalness={0.15} />
      </mesh>
      {/* Desk front lip */}
      <mesh position={[0, 0.74, 0.51]}>
        <boxGeometry args={[2.22, 0.055, 0.02]} />
        <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.15} />
      </mesh>

      {/* Side extension */}
      <mesh position={[-1.1, 0.74, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.06, 0.8]} />
        <meshStandardMaterial color={deskColor} roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Desk legs - angled steel */}
      {[[-0.95, 0.37, -0.4], [0.95, 0.37, -0.4], [-0.95, 0.37, 0.4], [0.95, 0.37, 0.4]].map(([lx, ly, lz], i) => (
        <mesh key={`leg-${i}`} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.74, 12]} />
          <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.15} />
        </mesh>
      ))}

      {/* Cable management box */}
      <mesh position={[0, 0.68, -0.35]} castShadow>
        <boxGeometry args={[0.8, 0.06, 0.25]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>

      {/* ─── ULTRAWIDE MONITOR ─── */}
      <group position={[-0.2, 0.77, -0.2]} rotation={[0, 0.08, 0]}>
        {/* Monitor stand base */}
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.015, 24]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Stand arm */}
        <mesh position={[0, 0.24, -0.04]} castShadow>
          <boxGeometry args={[0.04, 0.46, 0.03]} />
          <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Monitor bezel */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[1.1, 0.6, 0.025]} />
          <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.85} />
        </mesh>
        {/* Screen */}
        <mesh position={[0, 0.4, 0.014]}>
          <planeGeometry args={[1.06, 0.56]} />
          <meshBasicMaterial map={screenTexture} />
        </mesh>
        {/* Webcam */}
        <mesh position={[0, 0.71, 0]}>
          <sphereGeometry args={[0.012, 10, 10]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0.71, 0.006]}>
          <circleGeometry args={[0.006, 10]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>

      {/* ─── SECOND MONITOR ─── */}
      <group position={[0.65, 0.77, -0.12]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 0.015, 24]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.22, -0.03]} castShadow>
          <boxGeometry args={[0.035, 0.42, 0.025]} />
          <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[0.72, 0.48, 0.025]} />
          <meshStandardMaterial color="#020617" roughness={0.15} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.38, 0.014]}>
          <planeGeometry args={[0.68, 0.44]} />
          <meshBasicMaterial map={screenTexture} />
        </mesh>
      </group>

      {/* ─── KEYBOARD ─── */}
      <mesh position={[0.1, 0.775, 0.22]} castShadow>
        <boxGeometry args={[0.42, 0.012, 0.14]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Keyboard RGB strip */}
      <mesh position={[0.1, 0.782, 0.15]}>
        <boxGeometry args={[0.4, 0.003, 0.005]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>

      {/* ─── MOUSE + PAD ─── */}
      <mesh position={[0.52, 0.775, 0.22]}>
        <boxGeometry args={[0.22, 0.004, 0.24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      <mesh position={[0.52, 0.788, 0.22]} castShadow>
        <capsuleGeometry args={[0.02, 0.04, 6, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* ─── DESK LAMP ─── */}
      <group position={[-0.85, 0.77, 0.2]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.02, 16]} />
          <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.38, 12]} />
          <meshStandardMaterial color={accentColor} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.06, 0.36, 0]} rotation={[0, 0, -0.4]} castShadow>
          <coneGeometry args={[0.06, 0.1, 16, 1, true]} />
          <meshStandardMaterial color={accentColor} metalness={0.8} roughness={0.15} />
        </mesh>
        <pointLight position={[0.08, 0.32, 0]} intensity={0.5} distance={2} color="#fef3c7" />
      </group>

      {/* ─── PHONE ─── */}
      <mesh position={[-0.85, 0.775, -0.1]} rotation={[-0.3, 0.2, 0]} castShadow>
        <boxGeometry args={[0.07, 0.14, 0.008]} />
        <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* ─── COFFEE MUG ─── */}
      <group position={[0.85, 0.77, 0.3]}>
        <mesh position={[0, 0.045, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.032, 0.09, 16]} />
          <meshStandardMaterial color={isCeo ? '#6366f1' : '#0284c7'} roughness={0.25} />
        </mesh>
        {/* Handle */}
        <mesh position={[0.038, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.018, 0.005, 8, 12, Math.PI]} />
          <meshStandardMaterial color={isCeo ? '#6366f1' : '#0284c7'} roughness={0.25} />
        </mesh>
      </group>

      {/* ─── PEN HOLDER ─── */}
      <group position={[-0.6, 0.77, 0.3]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.028, 0.08, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        {/* Pens */}
        <mesh position={[-0.01, 0.1, 0]} rotation={[0.05, 0, 0.1]}>
          <cylinderGeometry args={[0.004, 0.004, 0.12, 8]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.01, 0.1, 0]} rotation={[-0.05, 0, -0.08]}>
          <cylinderGeometry args={[0.004, 0.004, 0.12, 8]} />
          <meshStandardMaterial color={accentColor} />
        </mesh>
      </group>

      {/* ─── NOTEPAD ─── */}
      <mesh position={[-1.1, 0.775, -0.5]} castShadow>
        <boxGeometry args={[0.18, 0.015, 0.24]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.6} />
      </mesh>

      {/* Executive chair */}
      <group position={[0, 0, 0.7]}>
        {/* 5-star base */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.025, 5]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Gas lift */}
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.32, 12]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Seat cushion */}
        <mesh position={[0, 0.44, 0]} castShadow>
          <boxGeometry args={[0.55, 0.1, 0.52]} />
          <meshStandardMaterial color={isCeo ? '#1e1b4b' : '#0f172a'} roughness={0.65} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 0.85, -0.24]} rotation={[-0.06, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.72, 0.05]} />
          <meshStandardMaterial color={isCeo ? '#1e1b4b' : '#0f172a'} roughness={0.5} />
        </mesh>
        {/* Headrest */}
        <mesh position={[0, 1.25, -0.28]} castShadow>
          <boxGeometry args={[0.28, 0.14, 0.06]} />
          <meshStandardMaterial color={isCeo ? '#0f0930' : '#020617'} roughness={0.45} />
        </mesh>
        {/* Armrests */}
        <mesh position={[-0.3, 0.62, 0]} castShadow>
          <boxGeometry args={[0.05, 0.26, 0.28]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0.3, 0.62, 0]} castShadow>
          <boxGeometry args={[0.05, 0.26, 0.28]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

// ─── Glass Wall Panel with Frame ───
function GlassWall({ position, rotation = [0, 0, 0], width = 4, height = 3.2 }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Glass panel */}
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.04]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.08}
          transmission={0.9}
          ior={1.5}
        />
      </mesh>
      {/* Top frame */}
      <mesh position={[0, height / 2 + 0.03, 0]}>
        <boxGeometry args={[width + 0.08, 0.06, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>
      {/* Bottom frame */}
      <mesh position={[0, -height / 2 - 0.03, 0]}>
        <boxGeometry args={[width + 0.08, 0.06, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>
      {/* Privacy frost stripe */}
      <mesh position={[0, 0.3, 0.025]}>
        <planeGeometry args={[width - 0.1, 0.15]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.4} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.08, 0.025]}>
        <planeGeometry args={[width - 0.1, 0.4]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.25} roughness={0.1} />
      </mesh>
    </group>
  );
}

// ─── Glass Door with Name Plate ───
function GlassDoor({ position, rotation = [0, 0, 0], name, title, accentColor }) {
  const namePlateTexture = useMemo(
    () => createNamePlateTexture(name, title, accentColor),
    [name, title, accentColor]
  );

  return (
    <group position={position} rotation={rotation}>
      {/* Door glass panel */}
      <mesh castShadow>
        <boxGeometry args={[1.05, 2.8, 0.04]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.18}
          roughness={0.05}
          metalness={0.1}
          transmission={0.92}
          ior={1.5}
        />
      </mesh>

      {/* Door frame */}
      <mesh position={[-0.54, 0, 0]}>
        <boxGeometry args={[0.06, 2.85, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0.54, 0, 0]}>
        <boxGeometry args={[0.06, 2.85, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.43, 0]}>
        <boxGeometry args={[1.14, 0.06, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.15} />
      </mesh>

      {/* Door handle */}
      <group position={[0.38, 0, 0.04]}>
        <mesh>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
        </mesh>
        {/* Handle mounting plates */}
        <mesh position={[0, 0.1, -0.02]}>
          <boxGeometry args={[0.04, 0.04, 0.02]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh position={[0, -0.1, -0.02]}>
          <boxGeometry args={[0.04, 0.04, 0.02]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.08} />
        </mesh>
      </group>

      {/* ─── NAME PLATE on glass door ─── (DO NOT ABBREVIATE) */}
      <mesh position={[0, 0.6, 0.025]}>
        <planeGeometry args={[0.9, 0.22]} />
        <meshBasicMaterial map={namePlateTexture} transparent />
      </mesh>
    </group>
  );
}

// ─── Bookshelf Component ───
function Bookshelf({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Shelf frame */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[1.2, 2.0, 0.35]} />
        <meshStandardMaterial color="#292524" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Shelves */}
      {[0.3, 0.7, 1.1, 1.5].map((y, i) => (
        <mesh key={`shelf-${i}`} position={[0, y, 0.02]}>
          <boxGeometry args={[1.1, 0.03, 0.32]} />
          <meshStandardMaterial color="#1c1917" roughness={0.5} />
        </mesh>
      ))}
      {/* Books (varied colors) */}
      {[
        [-0.4, 0.48, '#dc2626'], [-0.3, 0.48, '#1e40af'], [-0.2, 0.48, '#065f46'],
        [-0.1, 0.48, '#92400e'], [0, 0.48, '#4c1d95'], [0.1, 0.48, '#9f1239'],
        [-0.35, 0.88, '#0369a1'], [-0.2, 0.88, '#b91c1c'], [-0.05, 0.88, '#1e3a5f'],
        [0.15, 0.88, '#7c2d12'], [0.3, 0.88, '#581c87'],
        [-0.3, 1.28, '#0f766e'], [-0.15, 1.28, '#9a3412'], [0.05, 1.28, '#1e1b4b'],
        [0.2, 1.28, '#78350f']
      ].map(([bx, by, bc], i) => (
        <mesh key={`book-${i}`} position={[bx, by, 0.04]} castShadow>
          <boxGeometry args={[0.06 + Math.random() * 0.03, 0.16 + Math.random() * 0.06, 0.22]} />
          <meshStandardMaterial color={bc} roughness={0.6} />
        </mesh>
      ))}
      {/* Award trophy */}
      <mesh position={[0.35, 1.68, 0.04]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 0.06, 12]} />
        <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0.35, 1.74, 0.04]} castShadow>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// ─── Potted Floor Plant ───
function FloorPlant({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.14, 0.6, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.03, 20]} />
        <meshStandardMaterial color="#1c1917" roughness={0.9} />
      </mesh>
      {/* Foliage */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#15803d" roughness={0.65} />
      </mesh>
      <mesh position={[-0.12, 1.0, 0.08]} castShadow>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.65} />
      </mesh>
      <mesh position={[0.1, 1.05, -0.06]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#22c55e" roughness={0.65} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════
// ─── MAIN: CEO OFFICE ROOM ───
// ═══════════════════════════════════════════════════
export function CeoOfficeRoom() {
  const ceoScreenTex = useMemo(() => createExecutiveScreenTexture('ceo_dashboard'), []);

  return (
    <group position={[-14, 0, 8.5]} name="ceo-office-room">
      {/* ── Glass Walls ── */}
      {/* Front glass wall (facing the open floor) */}
      <GlassWall position={[2.5, 1.6, -2]} rotation={[0, 0, 0]} width={5} height={3.2} />

      {/* Side glass wall (right side) */}
      <GlassWall position={[5, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} width={4} height={3.2} />

      {/* ── Glass Door with Full Name & Title ── */}
      <GlassDoor
        position={[0.5, 1.4, -2]}
        rotation={[0, 0, 0]}
        name="Risa Hanipah A.md.AK"
        title="Chief Executive Officer"
        accentColor="#6366f1"
      />

      {/* ── Room interior floor overlay ── */}
      <mesh position={[2.5, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 4]} />
        <meshStandardMaterial color="#2d1810" roughness={0.3} metalness={0.15} />
      </mesh>

      {/* ── CEO Executive Desk ── */}
      <ExecutiveDesk position={[2.5, 0, 0.5]} rotation={0} type="ceo" screenTexture={ceoScreenTex} />

      {/* ── Bookshelf ── */}
      <Bookshelf position={[0.5, 0, 1.5]} rotation={Math.PI / 2} />

      {/* ── Floor Plant ── */}
      <FloorPlant position={[4.5, 0, 1.5]} />

      {/* ── Wall Art / Company Logo Frame ── */}
      <mesh position={[2.5, 2.2, 1.95]} castShadow>
        <boxGeometry args={[1.4, 0.8, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} />
      </mesh>
      <mesh position={[2.5, 2.2, 1.98]}>
        <planeGeometry args={[1.3, 0.7]} />
        <meshStandardMaterial color="#6366f1" roughness={0.5} />
      </mesh>

      {/* Room accent lighting */}
      <pointLight position={[2.5, 3, 0]} intensity={1.2} distance={6} color="#fef3c7" />
      <pointLight position={[1, 2, 1.5]} intensity={0.6} distance={4} color="#6366f1" />
    </group>
  );
}

// ═══════════════════════════════════════════════════
// ─── MAIN: CTO OFFICE ROOM ───
// ═══════════════════════════════════════════════════
export function CtoOfficeRoom() {
  const ctoScreenTex = useMemo(() => createExecutiveScreenTexture('cto_architecture'), []);

  return (
    <group position={[-14, 0, 3.5]} name="cto-office-room">
      {/* ── Glass Walls ── */}
      <GlassWall position={[2.5, 1.6, 2]} rotation={[0, 0, 0]} width={5} height={3.2} />
      <GlassWall position={[5, 1.6, 0]} rotation={[0, Math.PI / 2, 0]} width={4} height={3.2} />

      {/* ── Glass Door with Full Name & Title ── */}
      <GlassDoor
        position={[0.5, 1.4, 2]}
        rotation={[0, Math.PI, 0]}
        name="Rusdi Fadli Nuryuda"
        title="Chief Technology Officer"
        accentColor="#0284c7"
      />

      {/* ── Room floor ── */}
      <mesh position={[2.5, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.25} />
      </mesh>

      {/* ── CTO Executive Desk ── */}
      <ExecutiveDesk position={[2.5, 0, -0.5]} rotation={Math.PI} type="cto" screenTexture={ctoScreenTex} />

      {/* ── Whiteboard ── */}
      <group position={[0.3, 1.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.04, 1.2, 1.8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.15} />
        </mesh>
        {/* Frame */}
        <mesh position={[0.02, 0, 0]}>
          <boxGeometry args={[0.02, 1.25, 1.85]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.15} />
        </mesh>
        {/* Marker tray */}
        <mesh position={[0.06, -0.62, 0]}>
          <boxGeometry args={[0.08, 0.04, 0.5]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
      </group>

      {/* ── Server mini-rack ── */}
      <group position={[4.5, 0.5, -1]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 1.0, 0.4]} />
          <meshStandardMaterial color="#090d16" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Blinking LEDs */}
        {[0.3, 0.15, 0, -0.15, -0.3].map((y, i) => (
          <mesh key={`mini-led-${i}`} position={[-0.26, y, 0.12]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#10b981' : '#38bdf8'} />
          </mesh>
        ))}
      </group>

      {/* ── Floor Plant ── */}
      <FloorPlant position={[4.5, 0, 1.2]} />

      {/* Room lighting */}
      <pointLight position={[2.5, 3, 0]} intensity={1.2} distance={6} color="#f0f9ff" />
      <pointLight position={[1, 2, -1]} intensity={0.6} distance={4} color="#0284c7" />
    </group>
  );
}
