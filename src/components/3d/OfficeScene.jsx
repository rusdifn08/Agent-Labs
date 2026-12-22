import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { OfficeEnvironment } from './OfficeEnvironment.jsx';
import { OfficeFurniture } from './OfficeFurniture.jsx';
import { AgentAvatar } from './AgentAvatar.jsx';
import { PathVisualizer } from './PathVisualizer.jsx';
import { CameraController } from './CameraController.jsx';
import { OwnerWalkController, OwnerWalkHUD } from './OwnerWalkController.jsx';
import { BoardroomPresentationScreen } from './BoardroomPresentationScreen.jsx';
import { ServerTerminalDisplay } from './ServerTerminalDisplay.jsx';
import { AgentBehaviorSystem } from './AgentBehaviorSystem.jsx';
import { MeetingRoom } from './MeetingRoom.jsx';
import { CeoOfficeRoom, CtoOfficeRoom } from './ExecutiveOfficeRooms.jsx';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function OfficeScene() {
  const agents = useOfficeStore((state) => state.agents);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        shadows
        camera={{ position: [0, 19, 17], fov: 42 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15
        }}
        onPointerDown={(e) => {
          if (e.target.tagName === 'CANVAS' && !isOwnerWalkMode) {
            selectAgent(null);
          }
        }}
      >
        {/* Architectural Daylight Sky & Atmosphere */}
        <color attach="background" args={['#e0f2fe']} />
        <fog attach="fog" args={['#f0f9ff', 48, 100]} />

        {/* Studio-Grade Architectural Ambient & Sunlight Lighting */}
        <ambientLight intensity={1.25} color="#ffffff" />
        <hemisphereLight args={['#bae6fd', '#f8fafc', 0.95]} />

        {/* Primary Natural Sunlight Caster */}
        <directionalLight
          position={[16, 30, 18]}
          intensity={2.8}
          color="#fffbeb"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={85}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={22}
          shadow-camera-bottom={-22}
          shadow-bias={-0.0001}
        />

        {/* Secondary Sky Reflection Fill Light */}
        <directionalLight position={[-16, 22, -16]} intensity={0.95} color="#bae6fd" />

        {/* Zonal Accent Lights — soft corporate palette */}
        <pointLight position={[0, 3.2, 6.0]} intensity={1.8} distance={9} color="#ffedd5" />
        <pointLight position={[12, 3.0, -6.5]} intensity={0.9} distance={7} color="#fecaca" />
        <pointLight position={[-8, 3.0, -5.5]} intensity={1.4} distance={8} color="#e0f2fe" />
        <pointLight position={[11.5, 3.0, 7.0]} intensity={1.4} distance={8} color="#d1fae5" />
        <pointLight position={[5.5, 3.0, -5.0]} intensity={1.4} distance={8} color="#fef3c7" />

        <OfficeEnvironment />

        <CeoOfficeRoom />
        <CtoOfficeRoom />
        <MeetingRoom />

        <BoardroomPresentationScreen />
        <ServerTerminalDisplay />
        <OfficeFurniture />

        <Suspense fallback={null}>
          {agents.map((agent) => (
            <AgentAvatar key={agent.id} agent={agent} />
          ))}
        </Suspense>

        <AgentBehaviorSystem />

        {/* A* NavMesh Corridor Laser Path Trails */}
        <PathVisualizer />

        {/* Owner Walk Mode Game Controller (WASD + Mouse 3D FPS / TPS Exploration) */}
        <OwnerWalkController />

        {/* Camera Preset Lerping & Smooth OrbitControls */}
        <CameraController />
      </Canvas>

      {/* On-screen Game HUD Overlay during Owner Walk Mode */}
      <OwnerWalkHUD />
    </div>
  );
}
