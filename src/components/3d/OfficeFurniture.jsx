import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORKSTATIONS, BOARDROOM_SEATS } from '../../../server/mockData.js';

// Procedural Screen Texture Generator for Diverse Corporate Roles
function createRoleScreenTexture(roleType) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  switch (roleType) {
    case 'finance_excel': {
      // Excel Spreadsheet with Green Header
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#107c41'; // Excel Green Header
      ctx.fillRect(0, 0, 512, 32);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('Corporate_Q4_Financial_Model.xlsx - Balance Sheet', 16, 20);

      // Grid Lines & Cells
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      for (let y = 32; y < 256; y += 22) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
      }
      for (let x = 60; x < 512; x += 90) {
        ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 256); ctx.stroke();
      }
      // Cell Values
      ctx.fillStyle = '#0f172a';
      ctx.font = '10px monospace';
      const sampleData = ['$1,450,200', '$920,400', '+28.4%', '$3,180,000', '$420,000', '94.2%', '$840,150', '$120,000'];
      let idx = 0;
      for (let r = 48; r < 240; r += 22) {
        for (let c = 75; c < 480; c += 90) {
          ctx.fillText(sampleData[idx % sampleData.length], c, r);
          idx++;
        }
      }
      break;
    }

    case 'finance_candlestick': {
      // Bloomberg Candlestick Stock / Market Chart
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 512, 26);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('MARKET WATCH // AGENTIC INDEX (AIX) +4.82%  |  VOLUME: $4.2B', 14, 18);

      // Candlestick Bars
      for (let x = 24; x < 490; x += 16) {
        const isGreen = Math.sin(x * 0.15) > -0.2;
        const barColor = isGreen ? '#10b981' : '#ef4444';
        const top = 60 + Math.abs(Math.sin(x * 0.08)) * 110;
        const h = 20 + Math.abs(Math.cos(x * 0.12)) * 50;

        ctx.fillStyle = barColor;
        ctx.fillRect(x + 4, top - 10, 2, h + 20); // Wick
        ctx.fillRect(x, top, 10, h); // Body
      }
      break;
    }

    case 'uiux_figma': {
      // Figma Design Interface
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#2c2c2c';
      ctx.fillRect(0, 0, 512, 30);
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('❖ Mobile App Design System / v2.4 (Component Library)', 16, 20);

      // Canvas Artboard
      ctx.fillStyle = '#ffffff';
      ctx.roundRect(80, 50, 140, 180, 16);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.roundRect(96, 68, 108, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.roundRect(96, 110, 108, 12, 4);
      ctx.roundRect(96, 128, 108, 12, 4);
      ctx.roundRect(96, 146, 70, 12, 4);
      ctx.fillStyle = '#ec4899';
      ctx.roundRect(96, 175, 108, 32, 10);
      ctx.fill();

      // Second Artboard (Tablet)
      ctx.fillStyle = '#ffffff';
      ctx.roundRect(260, 50, 180, 180, 16);
      ctx.fill();
      ctx.fillStyle = '#6366f1';
      ctx.roundRect(280, 70, 140, 45, 8);
      ctx.fill();
      ctx.fillStyle = '#f1f5f9';
      ctx.roundRect(280, 130, 65, 80, 6);
      ctx.roundRect(355, 130, 65, 80, 6);
      ctx.fill();
      break;
    }

    case 'security_radar': {
      // Threat Radar & IDS Terminal
      ctx.fillStyle = '#150608';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#3f0c10';
      ctx.fillRect(0, 0, 512, 28);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('⚠ SECOPS WARDEN // FIREWALL ACTIVE - ZERO TRUST INGRESS', 16, 19);

      // Radar Screen
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(140, 140, 80, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(140, 140, 50, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(140, 140, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60, 140); ctx.lineTo(220, 140); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(140, 60); ctx.lineTo(140, 220); ctx.stroke();

      // Threat Log Lines
      ctx.fillStyle = '#fca5a5';
      ctx.font = '10px monospace';
      ctx.fillText('08:42:01 BLOCK ASI01 Prompt Injection (IP: 198.51.100.24)', 240, 70);
      ctx.fillText('08:42:15 BLOCK Egress To Unauthorized Port 9092', 240, 95);
      ctx.fillText('08:43:00 VERIFY Inter-Agent HMAC Token: PASSED', 240, 120);
      ctx.fillText('08:43:45 SCAN Vault Racks 1-4: NO TAMPER DETECTED', 240, 145);
      ctx.fillText('08:44:10 ISOLATE Sandbox Container #89 (Memory Limit)', 240, 170);
      break;
    }

    case 'ai_neural_net': {
      // PyTorch Neural Network & GPU VRAM Monitoring
      ctx.fillStyle = '#0b0b1a';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 512, 28);
      ctx.fillStyle = '#a855f7';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('SYNAPSE AI LAB // LLM COMPUTE SHADERS & VRAM METRICS', 16, 19);

      // Loss Curve
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(30, 210);
      ctx.bezierCurveTo(80, 200, 140, 100, 240, 75);
      ctx.stroke();

      // GPU Cluster Gauges
      ctx.fillStyle = '#38bdf8';
      ctx.font = '11px monospace';
      ctx.fillText('GPU 0: H100 SXM5 | 98% UTIL | 78.4 GB / 80 GB', 270, 75);
      ctx.fillText('GPU 1: H100 SXM5 | 94% UTIL | 76.1 GB / 80 GB', 270, 110);
      ctx.fillText('GPU 2: H100 SXM5 | 99% UTIL | 79.2 GB / 80 GB', 270, 145);
      ctx.fillText('GPU 3: H100 SXM5 | 92% UTIL | 74.8 GB / 80 GB', 270, 180);

      // Status Bars
      ctx.fillStyle = '#10b981';
      ctx.fillRect(270, 85, 200, 8);
      ctx.fillRect(270, 120, 190, 8);
      ctx.fillRect(270, 155, 210, 8);
      ctx.fillRect(270, 190, 185, 8);
      break;
    }

    case 'scrum_kanban': {
      // Agile Scrum Kanban Sprint Board
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 512, 28);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('Agile Sprint 42 // Engineering Backlog & Deliverables', 16, 19);

      const cols = ['TO DO (4)', 'IN PROGRESS (6)', 'REVIEW (3)', 'DONE (18)'];
      for (let c = 0; c < 4; c++) {
        const cx = 16 + c * 122;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cx, 38, 114, 204);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(cols[c], cx + 8, 54);

        const cardColors = ['#fef08a', '#bae6fd', '#bbf7d0', '#fed7aa'];
        for (let k = 0; k < 3; k++) {
          ctx.fillStyle = cardColors[(c + k) % cardColors.length];
          ctx.roundRect(cx + 6, 64 + k * 44, 102, 36, 4);
          ctx.fill();
        }
      }
      break;
    }

    case 'dev_code':
    default: {
      // Modern IDE with Syntax Highlighting
      ctx.fillStyle = '#090e17';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = '#131e38';
      ctx.fillRect(0, 0, 512, 28);

      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(14, 14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(28, 14, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(42, 14, 5, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px monospace';
      ctx.fillText('agent_orchestrator.ts', 65, 18);

      const colors = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#a78bfa', '#fbbf24'];
      let y = 50;
      for (let line = 1; line <= 10; line++) {
        ctx.fillStyle = '#475569';
        ctx.font = '11px monospace';
        ctx.fillText(line.toString().padStart(2, ' '), 8, y);

        let x = 36;
        const tokens = Math.floor(Math.random() * 4) + 2;
        for (let t = 0; t < tokens; t++) {
          const w = Math.floor(Math.random() * 55) + 22;
          ctx.fillStyle = colors[(line + t) % colors.length];
          ctx.fillRect(x, y - 8, w, 7);
          x += w + 8;
        }
        y += 19;
      }
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

// Workstation Desk Component with Customized Gear per Role
function WorkstationDesk({ ws }) {
  const { id, position, rotation, zoneId } = ws;

  // Determine Screen Theme by Agent / Desk Type
  const screenType1 = useMemo(() => {
    if (id === 'desk-ceo') return 'finance_candlestick';
    if (id === 'desk-cto') return 'dev_code';
    if (id === 'desk-pm') return 'scrum_kanban';
    if (id === 'desk-sec') return 'security_radar';
    if (id === 'desk-uiux') return 'uiux_figma';
    if (id === 'desk-copy') return 'scrum_kanban';
    if (id === 'desk-growth') return 'finance_candlestick';
    if (id === 'desk-biz') return 'finance_candlestick';
    if (id === 'desk-acc') return 'finance_excel';
    if (id === 'desk-fin') return 'finance_candlestick';
    if (id === 'desk-ai') return 'ai_neural_net';
    return 'dev_code';
  }, [id]);

  const screenType2 = useMemo(() => {
    if (id === 'desk-acc' || id === 'desk-biz') return 'finance_excel';
    if (id === 'desk-sec') return 'security_radar';
    if (id === 'desk-ai') return 'dev_code';
    return 'dev_code';
  }, [id]);

  const screenTex1 = useMemo(() => createRoleScreenTexture(screenType1), [screenType1]);
  const screenTex2 = useMemo(() => createRoleScreenTexture(screenType2), [screenType2]);

  // Executive Mahogany Desk for CEO, Light Scandinavian for others
  const isCeo = id === 'desk-ceo';
  const deskTopColor = isCeo ? '#2d1810' : '#f8fafc';
  const legColor = isCeo ? '#d97706' : '#334155';

  return (
    <group position={position} rotation={[0, rotation, 0]} name={`desk-${id}`}>
      {/* Table Top with Beveled Chamfer */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.85, 0.055, 0.96]} />
        <meshStandardMaterial
          color={deskTopColor}
          roughness={isCeo ? 0.25 : 0.3}
          metalness={isCeo ? 0.2 : 0.05}
        />
      </mesh>
      {/* Front Edge Trim */}
      <mesh position={[0, 0.72, 0.48]}>
        <boxGeometry args={[1.86, 0.05, 0.02]} />
        <meshStandardMaterial color={isCeo ? '#92400e' : '#0f172a'} roughness={0.3} />
      </mesh>

      {/* Acoustic Privacy Desktop Divider Screen */}
      <mesh position={[0, 0.95, -0.47]} castShadow>
        <boxGeometry args={[1.82, 0.42, 0.035]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>

      {/* Modern Angled Metal Desk Legs */}
      {[
        [-0.82, 0.36, -0.4],
        [0.82, 0.36, -0.4],
        [-0.82, 0.36, 0.4],
        [0.82, 0.36, 0.4]
      ].map(([lx, ly, lz], i) => (
        <mesh key={`desk-leg-${i}`} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.72, 16]} />
          <meshStandardMaterial color={legColor} metalness={0.85} roughness={0.2} />
        </mesh>
      ))}

      {/* Monitor 1 (Main Curved Bezel-less Screen) */}
      <group position={[-0.42, 0.75, -0.12]} rotation={[0, 0.14, 0]}>
        {/* Stand Base */}
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.018, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        {/* Stand Arm */}
        <mesh position={[0, 0.22, -0.04]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 0.42, 0.03]} />
          <meshStandardMaterial color="#334155" metalness={0.9} />
        </mesh>
        {/* Frame */}
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.88, 0.52, 0.035]} />
          <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.8} />
        </mesh>
        {/* Illuminated Screen Surface */}
        <mesh position={[0, 0.36, 0.02]}>
          <planeGeometry args={[0.84, 0.48]} />
          <meshBasicMaterial map={screenTex1} />
        </mesh>
      </group>

      {/* Monitor 2 (Secondary Vertical or Angled Screen) */}
      <group position={[0.46, 0.75, -0.06]} rotation={[0, -0.28, 0]}>
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.018, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.22, -0.04]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 0.42, 0.03]} />
          <meshStandardMaterial color="#334155" metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.88, 0.52, 0.035]} />
          <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.36, 0.02]}>
          <planeGeometry args={[0.84, 0.48]} />
          <meshBasicMaterial map={screenTex2} />
        </mesh>
      </group>

      {/* Desk Accessories */}
      {/* Mechanical Keyboard with RGB Underglow */}
      <mesh position={[0, 0.755, 0.24]} castShadow>
        <boxGeometry args={[0.46, 0.016, 0.16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      {/* Mouse & Pad */}
      <mesh position={[0.34, 0.752, 0.24]}>
        <boxGeometry args={[0.18, 0.005, 0.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      <mesh position={[0.34, 0.765, 0.24]} castShadow>
        <boxGeometry args={[0.06, 0.02, 0.1]} />
        <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Mini Desk Succulent Plant in Ceramic Cube */}
      <group position={[0.74, 0.75, 0.28]}>
        <mesh position={[0, 0.035, 0]} castShadow>
          <boxGeometry args={[0.08, 0.07, 0.08]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshStandardMaterial color="#16a34a" roughness={0.6} />
        </mesh>
      </group>

      {/* Smartphone on Angled Wireless Charging Stand */}
      <group position={[-0.72, 0.75, 0.05]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.04, 0]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.15, 0.01]} />
          <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.9} />
        </mesh>
      </group>

      {/* Specialized Role Props */}
      {isCeo && (
        <>
          {/* Executive Gold Lamp */}
          <group position={[-0.72, 0.75, -0.2]}>
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.09, 0.03, 16]} />
              <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 0.4, 16]} />
              <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0.08, 0.38, 0]} rotation={[0, 0, -0.4]} castShadow>
              <cylinderGeometry args={[0.07, 0.12, 0.12, 16]} />
              <meshStandardMaterial color="#b45309" metalness={0.8} />
            </mesh>
          </group>
          {/* Executive Award Plaque */}
          <mesh position={[-0.74, 0.82, 0.2]} rotation={[0, 0.4, 0]}>
            <boxGeometry args={[0.16, 0.14, 0.03]} />
            <meshStandardMaterial color="#fef3c7" metalness={0.8} roughness={0.2} />
          </mesh>
        </>
      )}

      {/* PC Tower with RGB Fans for Backend, DevOps, AI */}
      {['desk-be', 'desk-devops', 'desk-ai'].includes(id) && (
        <group position={[0.78, 0.35, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.48, 0.52]} />
            <meshStandardMaterial color="#090d16" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.265]}>
            <circleGeometry args={[0.07, 16]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      )}

      {/* Wacom Cintiq Graphics Tablet for UI/UX Designer */}
      {id === 'desk-uiux' && (
        <mesh position={[-0.05, 0.76, 0.05]} rotation={[-0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.34, 0.02, 0.24]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.2} metalness={0.6} />
        </mesh>
      )}

      {/* Red Warning Beacon for Security Warden */}
      {id === 'desk-sec' && (
        <group position={[-0.72, 0.75, -0.15]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 0.06, 16]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      )}

      {/* Ceramic Coffee Mug */}
      <group position={[-0.74, 0.75, 0.28]}>
        <mesh position={[0, 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.038, 0.1, 16]} />
          <meshStandardMaterial color={isCeo ? '#d97706' : '#0284c7'} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

// Ergonomic Swivel Mesh Office Chair with casters
function OfficeChair({ position, rotation, isExecutive = false }) {
  const cushionColor = isExecutive ? '#1e1b4b' : '#1e293b';
  const backColor = isExecutive ? '#0f172a' : '#090d16';
  const casterAngles = [0, (2 * Math.PI) / 5, (4 * Math.PI) / 5, (6 * Math.PI) / 5, (8 * Math.PI) / 5];

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.03, 5]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
      </mesh>
      {casterAngles.map((angle, i) => (
        <mesh
          key={`caster-${i}`}
          position={[Math.cos(angle) * 0.26, 0.04, Math.sin(angle) * 0.26]}
          rotation={[0, angle, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.035, 0.035, 0.04, 12]} />
          <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.032, 0.032, 0.3, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.52, 0.08, 0.48]} />
        <meshStandardMaterial color={cushionColor} roughness={0.7} />
      </mesh>
      {/* Slightly curved backrest (two angled planes) */}
      <mesh position={[0, 0.78, -0.2]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.46, 0.55, 0.035]} />
        <meshStandardMaterial color={backColor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.05, -0.26]} rotation={[-0.28, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.22, 0.03]} />
        <meshStandardMaterial color={backColor} roughness={0.45} />
      </mesh>
      {isExecutive && (
        <mesh position={[0, 1.22, -0.28]} castShadow>
          <boxGeometry args={[0.26, 0.12, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
      )}
      <mesh position={[-0.27, 0.6, 0.02]} castShadow>
        <boxGeometry args={[0.05, 0.24, 0.26]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>
      <mesh position={[0.27, 0.6, 0.02]} castShadow>
        <boxGeometry args={[0.05, 0.24, 0.26]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>
    </group>
  );
}

// Server Vault Racks with Blinking Activity LEDs
function ServerVaultRacks() {
  const ledRef = useRef();

  useFrame((state) => {
    if (ledRef.current) {
      const t = state.clock.elapsedTime * 6;
      let i = 0;
      ledRef.current.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.opacity = 0.35 + Math.sin(t + i * 0.7) * 0.65;
          i++;
        }
      });
    }
  });

  const rackPositions = [
    [14.5, 1.4, -4.5],
    [14.5, 1.4, -6.0],
    [14.5, 1.4, -7.5],
    [14.5, 1.4, -9.0]
  ];

  return (
    <group name="server-vault-racks">
      {rackPositions.map(([rx, ry, rz], index) => (
        <group key={`rack-${index}`} position={[rx, ry, rz]}>
          {/* Main 42U Server Cabinet */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.05, 2.7, 0.88]} />
            <meshStandardMaterial color="#090d16" metalness={0.85} roughness={0.25} />
          </mesh>

          {/* Front Glass Door */}
          <mesh position={[-0.54, 0, 0]}>
            <planeGeometry args={[0.82, 2.5]} />
            <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.25} roughness={0.1} />
          </mesh>

          {/* Server Unit Blades */}
          {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((offsetY, bi) => (
            <mesh key={`blade-${bi}`} position={[-0.52, offsetY, 0]}>
              <boxGeometry args={[0.04, 0.22, 0.78]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Blinking LEDs */}
      <group ref={ledRef}>
        {rackPositions.map(([rx, ry, rz], idx) => (
          <group key={`leds-${idx}`} position={[rx - 0.54, ry, rz]}>
            {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((offsetY, ledIdx) => (
              <mesh key={`led-${ledIdx}`} position={[0, offsetY, 0.25]}>
                <planeGeometry args={[0.04, 0.04]} />
                <meshBasicMaterial
                  color={ledIdx % 3 === 0 ? '#ef4444' : (ledIdx % 2 === 0 ? '#38bdf8' : '#10b981')}
                  transparent
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

// Potted Modern Office Plant with leaf cards
function PottedPlant({ position }) {
  const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5];
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.7, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 24]} />
        <meshStandardMaterial color="#271c19" roughness={0.9} />
      </mesh>
      {leafAngles.map((a, i) => (
        <mesh
          key={`leaf-${i}`}
          position={[Math.cos(a) * 0.18, 1.05 + (i % 3) * 0.12, Math.sin(a) * 0.18]}
          rotation={[0.4, a, 0.35]}
          castShadow
        >
          <planeGeometry args={[0.28, 0.42]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#15803d' : '#166534'} side={2} roughness={0.85} />
        </mesh>
      ))}
      {/* Lush Green Foliage */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <sphereGeometry args={[0.36, 16, 16]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[-0.16, 1.15, 0.1]} castShadow>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshStandardMaterial color="#16a34a" roughness={0.6} />
      </mesh>
      <mesh position={[0.16, 1.2, -0.1]} castShadow>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#22c55e" roughness={0.6} />
      </mesh>
    </group>
  );
}

// Breakout Lounge & Cafe Kitchen
function BreakoutLoungeAndCafe() {
  return (
    <group position={[0, 0, -5]} name="breakout-lounge-cafe">
      {/* Modern Sectional Lounge Sofa */}
      <group position={[-0.8, 0.35, 1.5]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[2.4, 0.35, 0.9]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.35, -0.38]} castShadow>
          <boxGeometry args={[2.4, 0.55, 0.24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
      </group>

      {/* Coffee Table */}
      <mesh position={[-0.8, 0.24, 2.6]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.05, 32]} />
        <meshStandardMaterial color="#78350f" roughness={0.3} />
      </mesh>
      <mesh position={[-0.8, 0.12, 2.6]}>
        <cylinderGeometry args={[0.06, 0.06, 0.24, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* Cafe Kitchen Counter with Espresso Machine */}
      <group position={[1.5, 0, 1.8]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.9, 0.7]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} />
        </mesh>
        {/* Quartz Countertop */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <boxGeometry args={[1.65, 0.05, 0.75]} />
          <meshStandardMaterial color="#334155" roughness={0.1} />
        </mesh>

        {/* Espresso Coffee Machine */}
        <group position={[-0.4, 0.95, 0]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.32, 0.36, 0.35]} />
            <meshStandardMaterial color="#020617" metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.34, 0.12]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Water Dispenser with Blue Jug */}
      <group position={[2.5, 0, 1.8]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.35, 0.9, 0.35]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.08, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.36, 20]} />
          <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.65} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

// Grand Executive Boardroom Table with Holographic Centerpiece
function GrandBoardroomTable() {
  const holoRingRef = useRef();

  useFrame((state) => {
    if (holoRingRef.current) {
      holoRingRef.current.rotation.y = state.clock.elapsedTime * 0.4;
    }
  });

  return (
    <group position={[0, 0, 6]} name="grand-boardroom">
      {/* Large Walnut Elliptical Conference Table */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.8, 2.8, 0.08, 48]} scale={[1.35, 1, 0.75]} />
        <meshStandardMaterial color="#292524" roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Aluminum Perimeter Trim */}
      <mesh position={[0, 0.74, 0]} scale={[1.37, 1, 0.77]}>
        <cylinderGeometry args={[2.82, 2.82, 0.075, 48, 1, true]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Dual Heavy Base Pillars */}
      <mesh position={[-1.2, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.45, 0.7, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[1.2, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.45, 0.7, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Center Holographic Projector Base */}
      <mesh position={[0, 0.79, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.75, 36]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.1} metalness={0.8} />
      </mesh>

      {/* Rotating Holographic Company Status Rings */}
      <group ref={holoRingRef} position={[0, 0.84, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.48, 0.54, 36]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.66, 36]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 10 Executive Conference Chairs */}
      {BOARDROOM_SEATS.map((seat) => (
        <OfficeChair key={seat.id} position={seat.position} rotation={seat.rotation} isExecutive={true} />
      ))}
    </group>
  );
}

export function OfficeFurniture() {
  return (
    <group name="office-furniture">
      {/* 16 Tailored Workstations across 5 Divisions
          (CEO/CTO desks live inside their private glass offices — see ExecutiveOfficeRooms.jsx) */}
      {WORKSTATIONS.filter((ws) => !ws.inPrivateOffice).map((ws) => (
        <React.Fragment key={ws.id}>
          <WorkstationDesk ws={ws} />
          <OfficeChair
            position={ws.chairPosition}
            rotation={ws.rotation}
            isExecutive={ws.id === 'desk-ceo'}
          />
        </React.Fragment>
      ))}

      {/* Grand Boardroom Conference Setup */}
      <GrandBoardroomTable />

      {/* Server Vault Cabinets */}
      <ServerVaultRacks />

      {/* Breakout Lounge & Kitchen Cafe */}
      <BreakoutLoungeAndCafe />

      {/* Potted Architectural Greenery */}
      <PottedPlant position={[-15.5, 0, -10.5]} />
      <PottedPlant position={[-15.5, 0, 10.5]} />
      <PottedPlant position={[15.5, 0, 10.5]} />
      <PottedPlant position={[-5.5, 0, 1.8]} />
      <PottedPlant position={[5.5, 0, 1.8]} />
      <PottedPlant position={[-1.5, 0, -1.5]} />
      <PottedPlant position={[1.5, 0, -1.5]} />
      <PottedPlant position={[10.5, 0, -2.5]} />
    </group>
  );
}
