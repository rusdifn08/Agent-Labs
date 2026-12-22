import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

function createBoardroomSlideTexture(slideIndex) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');

  // Background deep dark gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 576);
  bgGrad.addColorStop(0, '#090e17');
  bgGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 576);

  // Top corporate header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 1024, 70);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('AGENT WORKSPACE // EXECUTIVE BOARDROOM BRIEFING', 32, 44);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`SLIDE 0${slideIndex + 1} / 03 • LIVE SYNC`, 992, 44);
  ctx.textAlign = 'left';

  switch (slideIndex) {
    case 0: {
      // Slide 1: OKR Roadmap & Architecture
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('Enterprise AI Agent Fleet - Q4 Objectives & Key Results', 32, 130);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px sans-serif';
      ctx.fillText('Real-time autonomous collaboration across 5 corporate divisions', 32, 165);

      // 4 Progress Bars
      const okrs = [
        { label: 'Autonomous Code Review & Deployment (IT Bay)', pct: 94, color: '#0284c7' },
        { label: 'Financial Modeling & Treasury Optimization', pct: 88, color: '#10b981' },
        { label: 'Brand Campaign & High-Converting UI Delivery', pct: 91, color: '#f59e0b' },
        { label: 'OWASP ASI05 Zero-Trust Egress Sandboxing', pct: 100, color: '#ef4444' }
      ];

      okrs.forEach((item, i) => {
        const y = 220 + i * 75;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(item.label, 32, y);

        ctx.fillStyle = item.color;
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${item.pct}%`, 992, y);
        ctx.textAlign = 'left';

        // Track
        ctx.fillStyle = '#1e293b';
        ctx.roundRect(32, y + 10, 960, 18, 9);
        ctx.fill();

        // Fill
        ctx.fillStyle = item.color;
        ctx.roundRect(32, y + 10, (960 * item.pct) / 100, 18, 9);
        ctx.fill();
      });
      break;
    }

    case 1: {
      // Slide 2: Multi-Agent Mesh Topology
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('Autonomous Orchestration Topology (State Graph)', 32, 130);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px sans-serif';
      ctx.fillText('Redis Streams broadcast cluster with sub-5ms inter-agent messaging', 32, 165);

      // Draw Topology Node Graph
      const nodes = [
        { name: 'Risa Hanipah\n(CEO)', x: 180, y: 320, color: '#6366f1' },
        { name: 'Rusdi F. Nuryuda\n(CTO)', x: 380, y: 250, color: '#0284c7' },
        { name: 'Dewi Anggraini\n(Lead PM)', x: 380, y: 390, color: '#8b5cf6' },
        { name: 'Dev & Ops Team\n(5 Agents)', x: 620, y: 250, color: '#38bdf8' },
        { name: 'Finance Wing\n(3 Agents)', x: 620, y: 390, color: '#10b981' },
        { name: 'SecOps Warden\n(Aegis)', x: 860, y: 320, color: '#ef4444' }
      ];

      // Connections
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(180, 320); ctx.lineTo(380, 250);
      ctx.moveTo(180, 320); ctx.lineTo(380, 390);
      ctx.moveTo(380, 250); ctx.lineTo(620, 250);
      ctx.moveTo(380, 390); ctx.lineTo(620, 390);
      ctx.moveTo(620, 250); ctx.lineTo(860, 320);
      ctx.moveTo(620, 390); ctx.lineTo(860, 320);
      ctx.stroke();

      // Nodes
      nodes.forEach((n) => {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(n.x - 70, n.y - 35, 140, 70, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        const lines = n.name.split('\n');
        lines.forEach((l, li) => {
          ctx.fillText(l, n.x, n.y - 6 + li * 20);
        });
        ctx.textAlign = 'left';
      });
      break;
    }

    case 2:
    default: {
      // Slide 3: Live Telemetry & OpenInference Trace
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('Real-Time Inference Telemetry & Cost Efficiency', 32, 130);

      // 3 Stat Cards
      const stats = [
        { label: 'TOTAL WORKFLOW SPANS', val: '1,845,000 Tokens', sub: '+18.4% efficiency', color: '#38bdf8' },
        { label: 'AVG LATENCY', val: '320 ms', sub: 'p95: 440ms', color: '#10b981' },
        { label: 'TOTAL COST (24H)', val: '$6.84 USD', sub: 'Saved $24.10 via caching', color: '#f59e0b' }
      ];

      stats.forEach((s, idx) => {
        const x = 32 + idx * 325;
        ctx.fillStyle = '#1e293b';
        ctx.roundRect(x, 190, 305, 140, 16);
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(s.label, x + 20, 226);

        ctx.fillStyle = s.color;
        ctx.font = 'bold 28px monospace';
        ctx.fillText(s.val, x + 20, 270);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '14px sans-serif';
        ctx.fillText(s.sub, x + 20, 305);
      });

      // Bottom Banner
      ctx.fillStyle = '#064e3b';
      ctx.roundRect(32, 370, 960, 140, 16);
      ctx.fill();

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('✓ OWASP Agentic Security Shield: 100% Ingress Sanitized', 60, 425);

      ctx.fillStyle = '#a7f3d0';
      ctx.font = '16px sans-serif';
      ctx.fillText('Autonomous guardrails prevented 3 unauthorized prompt injections and 1 sandbox escape attempt.', 60, 465);
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

export function BoardroomPresentationScreen() {
  const [slideIndex, setSlideIndex] = useState(0);
  const texture = useMemo(() => createBoardroomSlideTexture(slideIndex), [slideIndex]);

  // Auto-advance slides every 9 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 3);
    }, 9000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = (e) => {
    e.stopPropagation();
    setSlideIndex((prev) => (prev + 1) % 3);
    audioSystem.playUiClick(720);
  };

  return (
    <group position={[0, 3.4, 12.8]} onClick={handleClick}>
      {/* Heavy Beveled Aluminum Wall Mount Bracket */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[5.4, 3.1, 0.12]} />
        <meshStandardMaterial color="#090d16" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Screen Bezel */}
      <mesh position={[0, 0, 0.06]}>
        <boxGeometry args={[5.25, 2.95, 0.04]} />
        <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.8} />
      </mesh>

      {/* Active Illuminated High-Res Display Surface */}
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[5.16, 2.88]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Soft Ambient Display Projection Glow */}
      <pointLight position={[0, 0, 0.8]} intensity={1.5} distance={5} color="#38bdf8" />
    </group>
  );
}
