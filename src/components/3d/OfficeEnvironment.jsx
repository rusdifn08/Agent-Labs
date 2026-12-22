import React, { useMemo } from 'react';
import * as THREE from 'three';
import { OFFICE_ZONES } from '../../../server/mockData.js';
import { useOfficeStore } from '../../store/useOfficeStore.js';

// Procedural High-Resolution Wood Plank Flooring Texture
function createWoodPlankTexture(baseColor = '#d6c4a8', plankColor = '#c7b294') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);

  const plankH = 64;
  for (let y = 0; y < 1024; y += plankH) {
    const offset = (y / plankH) % 2 === 0 ? 0 : 256;
    for (let x = -256; x < 1024 + 256; x += 512) {
      ctx.fillStyle = (Math.sin(x * 12 + y * 5) > 0) ? baseColor : plankColor;
      ctx.fillRect(x + offset + 2, y + 2, 508, plankH - 4);

      // Fine wood grain fibers
      ctx.fillStyle = 'rgba(0, 0, 0, 0.035)';
      ctx.fillRect(x + offset + 12, y + 14, 460, 2);
      ctx.fillRect(x + offset + 40, y + 34, 400, 2);
      ctx.fillRect(x + offset + 24, y + 50, 420, 2);
    }
    // Joint seam groove
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(0, y, 1024, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

// Procedural Terrazzo with Specular Brass Inlays
function createTerrazzoTexture(color = '#f8fafc') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1024, 1024);

  // Precision architectural tile grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i <= 1024; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
  }

  // Brass geometric inlay crosshairs at tile intersections
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  for (let x = 256; x < 1024; x += 256) {
    for (let y = 256; y < 1024; y += 256) {
      ctx.beginPath();
      ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y);
      ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12);
      ctx.stroke();
    }
  }

  // Organic Italian Marble Chips & Speckles
  const speckColors = [
    'rgba(71, 85, 105, 0.16)',
    'rgba(56, 189, 248, 0.12)',
    'rgba(203, 213, 225, 0.45)',
    'rgba(217, 119, 6, 0.08)'
  ];
  for (let s = 0; s < 400; s++) {
    ctx.fillStyle = speckColors[s % speckColors.length];
    const sx = Math.random() * 1024;
    const sy = Math.random() * 1024;
    const sr = Math.random() * 3.5 + 1;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

// Procedural Frosted Glass Manifestation Stripe Texture
function createFrostedGlassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fillRect(0, 0, 256, 512);

  // Modern corporate privacy manifestation stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(0, 220, 256, 6);
  ctx.fillRect(0, 240, 256, 18);
  ctx.fillRect(0, 270, 256, 6);
  ctx.fillRect(0, 290, 256, 32);
  ctx.fillRect(0, 334, 256, 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

// Procedural City Skyline Panoramic Backdrop Texture
function createSkylineTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Realistic daylight gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(0.35, '#38bdf8');
  grad.addColorStop(0.75, '#bae6fd');
  grad.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Subtle clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let c = 0; c < 12; c++) {
    const cx = c * 180 + 40;
    const cy = 180 + Math.sin(c * 1.5) * 60;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 140, 35, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant City Silhouettes (Layer 1)
  ctx.fillStyle = '#94a3b8';
  for (let bx = 0; bx < 2048; bx += 32) {
    const bh = Math.floor(Math.sin(bx * 0.08) * 140) + 380 + (bx % 64) * 2;
    ctx.fillRect(bx, 1024 - bh, 28, bh);
  }

  // Midground Modern Glass Highrises (Layer 2)
  ctx.fillStyle = '#64748b';
  for (let bx = 16; bx < 2048; bx += 64) {
    const bh = Math.floor(Math.cos(bx * 0.05) * 180) + 480;
    ctx.fillRect(bx, 1024 - bh, 52, bh);

    // Glowing window patterns
    ctx.fillStyle = '#f1f5f9';
    for (let wy = 1024 - bh + 30; wy < 1000; wy += 26) {
      for (let wx = bx + 8; wx < bx + 44; wx += 14) {
        ctx.fillRect(wx, wy, 8, 12);
      }
    }
    ctx.fillStyle = '#64748b';
  }

  // Foreground Iconic Towers with Architectural Stepping
  ctx.fillStyle = '#475569';
  [120, 480, 920, 1340, 1720].forEach((tx) => {
    ctx.fillRect(tx, 1024 - 700, 110, 700);
    ctx.fillRect(tx + 20, 1024 - 780, 70, 80);
    // Spire
    ctx.fillStyle = '#334155';
    ctx.fillRect(tx + 52, 1024 - 880, 6, 100);
    ctx.fillStyle = '#475569';
  });

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// Procedural Division Sign Board Texture
function createDivisionSignTexture(name, code, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.roundRect(8, 8, 496, 144, 20);
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.roundRect(8, 8, 496, 144, 20);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.fillRect(8, 8, 16, 144);

  ctx.fillStyle = color;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(code, 40, 52);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(name.toUpperCase(), 40, 104);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// ─── Memoized Division Sign Texture Cache (avoid re-creating canvases per render) ───
const divisionSignCache = new Map();
function getDivisionSignTexture(name, code, color) {
  const key = `${name}|${code}|${color}`;
  if (!divisionSignCache.has(key)) {
    divisionSignCache.set(key, createDivisionSignTexture(name, code, color));
  }
  return divisionSignCache.get(key);
}

export function OfficeEnvironment() {
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const woodTexture = useMemo(() => createWoodPlankTexture('#d8cbb5', '#cabb9e'), []);
  const terrazzoTexture = useMemo(() => createTerrazzoTexture('#f8fafc'), []);
  const darkWalnutTexture = useMemo(() => createWoodPlankTexture('#331d16', '#251410'), []);
  const skylineTexture = useMemo(() => createSkylineTexture(), []);
  const frostedGlassTexture = useMemo(() => createFrostedGlassTexture(), []);

  // Floor Materials
  const scandiWoodMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    map: woodTexture,
    roughness: 0.3,
    metalness: 0.1
  }), [woodTexture]);

  const terrazzoFloorMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    map: terrazzoTexture,
    roughness: 0.2,
    metalness: 0.15
  }), [terrazzoTexture]);

  const darkWalnutMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    map: darkWalnutTexture,
    roughness: 0.28,
    metalness: 0.2
  }), [darkWalnutTexture]);

  const serverEpoxyMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.12,
    metalness: 0.35
  }), []);

  const wallMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.65,
    metalness: 0.05
  }), []);

  const woodSlatsMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#a16207',
    roughness: 0.38
  }), []);

  const glassMaterial = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#e0f2fe',
    transparent: true,
    opacity: 0.35,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.88,
    ior: 1.5,
    map: frostedGlassTexture
  }), [frostedGlassTexture]);

  const blackFrameMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.2,
    metalness: 0.85
  }), []);

  return (
    <group name="agent-workspace-environment">
      {/* 1. Base Open-Plan Terrazzo Floor */}
      <mesh receiveShadow position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 26]} />
        <primitive object={terrazzoFloorMaterial} attach="material" />
      </mesh>

      {/* 2. Zonal Inset Floorings */}
      {/* Executive Suite (Warm Oak Wood Planks) */}
      <mesh receiveShadow position={[-11, -0.03, 7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 9]} />
        <primitive object={scandiWoodMaterial} attach="material" />
      </mesh>

      {/* Grand Boardroom (Dark Walnut Circular Inlay with Gold Accent Ring) */}
      <mesh receiveShadow position={[0, -0.02, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.2, 64]} />
        <primitive object={darkWalnutMaterial} attach="material" />
      </mesh>
      <mesh position={[0, -0.015, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.16, 4.26, 64]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Server Vault (High-Gloss Light Epoxy) */}
      <mesh receiveShadow position={[12, -0.03, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 10]} />
        <primitive object={serverEpoxyMaterial} attach="material" />
      </mesh>
      {/* Server Room Yellow Safety Border Line */}
      <mesh position={[12, -0.015, -1.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 0.18]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* Breakroom Cafe (Warm Scandi Wood) */}
      <mesh receiveShadow position={[0, -0.03, -5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 9]} />
        <primitive object={scandiWoodMaterial} attach="material" />
      </mesh>

      {/* 2b. Zone Floor Runners — light accent bands for ENG / FIN / CREAT */}
      {[
        { x: -8, z: -3.4, w: 13, accent: '#0284c7' },   // Engineering Bay (corridor)
        { x: 11.5, z: 5.4, w: 7.5, accent: '#059669' }, // Finance Wing (corridor)
        { x: 4.5, z: -3.4, w: 5, accent: '#d97706' }    // Creative Studio (corridor)
      ].map((r, i) => (
        <mesh
          key={`runner-${i}`}
          position={[r.x, -0.012, r.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[r.w, 0.35]} />
          <meshBasicMaterial color={r.accent} transparent opacity={0.18} />
        </mesh>
      ))}

      {/* 3. Architectural Suspended Ceiling & Lighting System (Rendered in Walk Mode) */}
      {isOwnerWalkMode && (
        <group position={[0, 5.85, 0]}>
          {/* Suspended Acoustic Ceiling Baffles */}
          {[-14, -10, -6, -2, 2, 6, 10, 14].map((bx, bi) => (
            <mesh key={`baffle-${bi}`} position={[bx, 0, 0]} castShadow>
              <boxGeometry args={[0.08, 0.35, 24]} />
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </mesh>
          ))}

          {/* Linear Recessed LED Light Strips along Corridors */}
          {[-8, 0, 8].map((lx, li) => (
            <group key={`led-strip-${li}`} position={[lx, 0.05, 0]}>
              <mesh>
                <boxGeometry args={[0.2, 0.04, 22]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <pointLight position={[0, -0.4, -4]} intensity={0.8} distance={8} color="#f0f9ff" />
              <pointLight position={[0, -0.4, 4]} intensity={0.8} distance={8} color="#f0f9ff" />
            </group>
          ))}

          {/* Designer Ring Drop Pendant Light over Boardroom Table */}
          <group position={[0, -1.5, 6]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.0, 2.08, 48]} />
              <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.98, 2.1, 48]} />
              <meshBasicMaterial color="#ffedd5" />
            </mesh>
            <pointLight position={[0, -0.2, 0]} intensity={1.8} distance={6} color="#ffedd5" />
          </group>

          {/* Triple Drop Pendants over Cafe Counter */}
          {[-0.6, 0.6, 1.8].map((px, pi) => (
            <group key={`pendant-cafe-${pi}`} position={[px, -1.8, -3.2]}>
              <mesh position={[0, 0.9, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 1.8, 8]} />
                <meshStandardMaterial color="#020617" />
              </mesh>
              <mesh castShadow>
                <cylinderGeometry args={[0.08, 0.18, 0.22, 24]} />
                <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
              </mesh>
              <pointLight position={[0, -0.15, 0]} intensity={1.2} distance={4} color="#fef3c7" />
            </group>
          ))}
        </group>
      )}

      {/* 4. Outer Walls & Floor-to-Ceiling Windows */}
      {/* North Panoramic Skyline Window Wall */}
      <group position={[0, 3, -13]}>
        {/* Exterior Panoramic City Backdrop */}
        <mesh position={[0, 2.5, -2.0]}>
          <planeGeometry args={[42, 14]} />
          <meshBasicMaterial map={skylineTexture} />
        </mesh>
        {/* Transparent Glass Curtain */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[36, 6]} />
          <primitive object={glassMaterial} attach="material" />
        </mesh>
        {/* Window Mullions */}
        {[-15, -10, -5, 0, 5, 10, 15].map((wx, i) => (
          <mesh key={`mullion-n-${i}`} position={[wx, 0, 0.05]} castShadow>
            <boxGeometry args={[0.15, 6, 0.2]} />
            <primitive object={blackFrameMaterial} attach="material" />
          </mesh>
        ))}
        {/* Floor Sill */}
        <mesh position={[0, -2.9, 0.1]}>
          <boxGeometry args={[36.2, 0.2, 0.4]} />
          <primitive object={blackFrameMaterial} attach="material" />
        </mesh>
      </group>

      {/* South Wall with Boardroom Feature Slat Wall & Backlighting */}
      <group position={[0, 3, 13]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[36, 6, 0.3]} />
          <primitive object={wallMaterial} attach="material" />
        </mesh>
        {/* Architectural Vertical Wood Slats */}
        {[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((sx, i) => (
          <mesh key={`slat-${i}`} position={[sx, 0, -0.18]} castShadow>
            <boxGeometry args={[0.2, 5.8, 0.06]} />
            <primitive object={woodSlatsMaterial} attach="material" />
          </mesh>
        ))}
      </group>

      {/* West Wall with Executive Suite Wall Feature & Agent Workspace Slogan */}
      <group position={[-18, 3, 0]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 6, 26]} />
          <primitive object={wallMaterial} attach="material" />
        </mesh>
        {/* Vertical Wood Slats in Executive Corner */}
        {[4, 5, 6, 7, 8, 9, 10].map((sz, i) => (
          <mesh key={`slat-w-${i}`} position={[0.18, 0, sz]} castShadow>
            <boxGeometry args={[0.06, 5.8, 0.2]} />
            <primitive object={woodSlatsMaterial} attach="material" />
          </mesh>
        ))}
      </group>

      {/* East Panoramic Windows Wall */}
      <group position={[18, 3, 0]}>
        <mesh position={[2.0, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[30, 14]} />
          <meshBasicMaterial map={skylineTexture} />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[26, 6]} />
          <primitive object={glassMaterial} attach="material" />
        </mesh>
        {[-10, -5, 0, 5, 10].map((wz, i) => (
          <mesh key={`mullion-e-${i}`} position={[-0.05, 0, wz]} castShadow>
            <boxGeometry args={[0.2, 6, 0.15]} />
            <primitive object={blackFrameMaterial} attach="material" />
          </mesh>
        ))}
      </group>

      {/* 5. Interior Glass Partitions with Privacy Stripes & Handles */}
      {/* Executive Suite Glass Partition */}
      <group position={[-5.5, 1.5, 7]}>
        <mesh castShadow>
          <boxGeometry args={[0.08, 3, 8.5]} />
          <primitive object={glassMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -1.45, 0]}>
          <boxGeometry args={[0.16, 0.1, 8.6]} />
          <primitive object={blackFrameMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[0.16, 0.1, 8.6]} />
          <primitive object={blackFrameMaterial} attach="material" />
        </mesh>
        {/* Door Frame & Handle */}
        <group position={[0.06, -0.2, -1.8]}>
          <mesh>
            <cylinderGeometry args={[0.015, 0.015, 0.6, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      </group>

      {/* Server Vault Security Glass Wall */}
      <group position={[7.5, 1.5, -6]}>
        <mesh castShadow>
          <boxGeometry args={[0.08, 3, 9.8]} />
          <primitive object={glassMaterial} attach="material" />
        </mesh>
        <mesh position={[0, -1.45, 0]}>
          <boxGeometry args={[0.16, 0.1, 9.9]} />
          <primitive object={blackFrameMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[0.16, 0.1, 9.9]} />
          <primitive object={blackFrameMaterial} attach="material" />
        </mesh>
      </group>

      {/* 6. Structural Columns with Vertical Ambient LED Strip */}
      {[
        [-5.5, 2.5],
        [-5.5, -1.0],
        [7.5, 2.5],
        [7.5, -1.0],
        [-11.5, 2.5],
        [12.5, 2.5]
      ].map(([cx, cz], i) => (
        <group key={`col-${i}`} position={[cx, 2.5, cz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.62, 5, 0.62]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          <mesh position={[0, 2.45, 0]}>
            <boxGeometry args={[0.72, 0.1, 0.72]} />
            <primitive object={blackFrameMaterial} attach="material" />
          </mesh>
          {/* Vertical Warm Accent LED */}
          <mesh position={[0.32, 0, 0]}>
            <planeGeometry args={[0.06, 4.6]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}

      {/* 7. Division Floor Decal Banners */}
      {OFFICE_ZONES.map((zone) => (
        <group key={zone.id} position={[zone.center[0], 0.005, zone.center[2] + 2.2]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[2.8, 1.2]} />
            <meshBasicMaterial
              map={getDivisionSignTexture(zone.name, zone.code, zone.accentColor)}
              transparent
              opacity={0.95}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
