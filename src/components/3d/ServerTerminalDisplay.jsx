import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

function createServerTerminalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, 512, 384);

  // Header
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(0, 0, 512, 36);
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('VAULT-OPS // SECOPS WARDEN GATEWAY v2.8', 16, 23);

  // Status badges
  ctx.fillStyle = '#10b981';
  ctx.font = '11px monospace';
  ctx.fillText('STATUS: ONLINE', 390, 23);

  // Terminal Log Lines
  const logs = [
    'root@aegis-warden:~# systemctl status owasp-agentic-firewall',
    '● owasp-agentic-firewall.service - OWASP Agentic Ingress Guard',
    '   Active: active (running) since Fri 2026-10-03 08:00:00 UTC',
    '   Tasks: 42 (limit: 4915)',
    '   Memory: 184.2M (limit: 512.0M)',
    '   CPU: 2.1%',
    '',
    '[SEC] 18:50:53 BLOCK egress 185.220.101.4 (Threat ASI05)',
    '[SEC] 18:50:54 ISOLATE container #89 (Memory Spike 94%)',
    '[SEC] 18:50:55 VERIFY HMAC signature on agent-cto: PASSED',
    '[SEC] 18:50:56 AUDIT all 16 agent execution contexts: 0 BREACH',
    '[SEC] 18:50:58 SYNC vault cluster state with Redis Streams OK'
  ];

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '11px monospace';
  logs.forEach((line, i) => {
    if (line.includes('BLOCK')) ctx.fillStyle = '#f87171';
    else if (line.includes('active (running)')) ctx.fillStyle = '#4ade80';
    else if (line.includes('root@')) ctx.fillStyle = '#38bdf8';
    else ctx.fillStyle = '#94a3b8';

    ctx.fillText(line, 16, 68 + i * 22);
  });

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function ServerTerminalDisplay() {
  const setSecurityOpen = useOfficeStore((state) => state.setSecurityOpen);
  const texture = useMemo(() => createServerTerminalTexture(), []);

  return (
    <group
      position={[8.8, 1.35, -4.5]}
      rotation={[0, Math.PI / 2, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setSecurityOpen(true);
        audioSystem.playUiClick(750);
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      {/* Console Desk Stand */}
      <mesh castShadow receiveShadow position={[0, -0.45, 0]}>
        <boxGeometry args={[1.2, 0.9, 0.6]} />
        <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Monitor Stand */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.3, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.9} />
      </mesh>

      {/* Terminal Screen Frame */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[1.0, 0.68, 0.05]} />
        <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* Illuminated Screen */}
      <mesh position={[0, 0.38, 0.03]}>
        <planeGeometry args={[0.96, 0.64]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Red/Amber Security Beacon atop Console */}
      <group position={[0.42, 0.08, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.08, 16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <pointLight position={[0, 0.12, 0]} intensity={1.2} distance={3} color="#ef4444" />
      </group>
    </group>
  );
}
