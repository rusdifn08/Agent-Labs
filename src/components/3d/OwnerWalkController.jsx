import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';
import { RealisticHumanBody, OWNER_AGENT_STUB } from './RealisticHumanAvatar.jsx';

export function OwnerWalkController() {
  const { camera } = useThree();
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const toggleOwnerWalkMode = useOfficeStore((state) => state.toggleOwnerWalkMode);
  const isThirdPerson = useOfficeStore((state) => state.isThirdPerson);
  const toggleThirdPerson = useOfficeStore((state) => state.toggleThirdPerson);
  const agents = useOfficeStore((state) => state.agents);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const setInteractTarget = useOfficeStore((state) => state.setInteractTarget);
  const setSecurityOpen = useOfficeStore((state) => state.setSecurityOpen);

  // Position, Velocity and Orientation
  const playerPos = useRef(new THREE.Vector3(0, 1.68, 6.5));
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const yaw = useRef(0);
  const pitch = useRef(0);

  // Physics state
  const isGrounded = useRef(true);
  const verticalVelocity = useRef(0);
  const isCrouching = useRef(false);
  const headBobCycle = useRef(0);

  // Input Keys State
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
    crouch: false
  });

  // Pointer Lock & Mouse Drag State
  const isPointerLocked = useRef(false);
  const isMouseDown = useRef(false);
  const prevMouse = useRef({ x: 0, y: 0 });

  // Handle Keyboard Down
  const handleKeyDown = useCallback((e) => {
    if (!isOwnerWalkMode) return;
    if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        keys.current.forward = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        keys.current.backward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        keys.current.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        keys.current.right = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keys.current.sprint = true;
        break;
      case 'Space':
        if (isGrounded.current) {
          verticalVelocity.current = 4.8;
          isGrounded.current = false;
          audioSystem.playFootstep('wood', true);
        }
        break;
      case 'KeyC':
      case 'ControlLeft':
        isCrouching.current = !isCrouching.current;
        audioSystem.playUiClick(450);
        break;
      case 'KeyV':
        toggleThirdPerson();
        audioSystem.playUiClick(600);
        break;
      case 'KeyE': {
        const target = useOfficeStore.getState().interactTarget;
        if (target) {
          if (target.type === 'agent') {
            selectAgent(target.id);
            audioSystem.playUiClick(700);
          } else if (target.type === 'server') {
            setSecurityOpen(true);
            audioSystem.playUiClick(750);
          } else if (target.type === 'coffee') {
            audioSystem.playNotification('success');
          }
        }
        break;
      }
      case 'Escape':
        if (document.pointerLockElement) {
          document.exitPointerLock();
        } else {
          toggleOwnerWalkMode();
        }
        break;
      default:
        break;
    }
  }, [isOwnerWalkMode, selectAgent, setSecurityOpen, toggleOwnerWalkMode, toggleThirdPerson]);

  const handleKeyUp = useCallback((e) => {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        keys.current.forward = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        keys.current.backward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        keys.current.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        keys.current.right = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        keys.current.sprint = false;
        break;
      default:
        break;
    }
  }, []);

  // Mouse Movement Handler (Pointer Lock + Mouse Drag support)
  const handleMouseMove = useCallback((e) => {
    if (!isOwnerWalkMode) return;

    let dx = 0;
    let dy = 0;

    if (document.pointerLockElement) {
      dx = e.movementX || 0;
      dy = e.movementY || 0;
    } else if (isMouseDown.current) {
      dx = e.clientX - prevMouse.current.x;
      dy = e.clientY - prevMouse.current.y;
      prevMouse.current = { x: e.clientX, y: e.clientY };
    } else {
      return;
    }

    const sensitivity = 0.0028;
    yaw.current -= dx * sensitivity;
    pitch.current -= dy * sensitivity;

    // Clamp pitch between -75 deg and +75 deg
    const maxPitch = (75 * Math.PI) / 180;
    pitch.current = Math.max(-maxPitch, Math.min(maxPitch, pitch.current));
  }, [isOwnerWalkMode]);

  const handleMouseDown = useCallback((e) => {
    if (!isOwnerWalkMode) return;
    if (e.button === 0) {
      isMouseDown.current = true;
      prevMouse.current = { x: e.clientX, y: e.clientY };
    }
  }, [isOwnerWalkMode]);

  const handleMouseUp = useCallback(() => {
    isMouseDown.current = false;
  }, []);

  // Listeners registration
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    const onPointerLockChange = () => {
      isPointerLocked.current = !!document.pointerLockElement;
    };
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [handleKeyDown, handleKeyUp, handleMouseDown, handleMouseMove, handleMouseUp]);

  // When entering Walk Mode, reset position
  useEffect(() => {
    if (isOwnerWalkMode) {
      playerPos.current.set(0, 1.68, 6.5);
      velocity.current.set(0, 0, 0);
      verticalVelocity.current = 0;
      isGrounded.current = true;
      yaw.current = 0;
      pitch.current = -0.05;
    }
  }, [isOwnerWalkMode]);

  // Main Walk Simulation Frame Loop
  useFrame((_, delta) => {
    if (!isOwnerWalkMode) return;

    const isSprint = keys.current.sprint;
    const baseSpeed = isCrouching.current ? 1.8 : (isSprint ? 6.2 : 3.4);

    // Compute input directions from yaw
    const forwardX = -Math.sin(yaw.current);
    const forwardZ = -Math.cos(yaw.current);
    const rightX = Math.cos(yaw.current);
    const rightZ = -Math.sin(yaw.current);

    let inputX = 0;
    let inputZ = 0;
    if (keys.current.forward) { inputX += forwardX; inputZ += forwardZ; }
    if (keys.current.backward) { inputX -= forwardX; inputZ -= forwardZ; }
    if (keys.current.left) { inputX -= rightX; inputZ -= rightZ; }
    if (keys.current.right) { inputX += rightX; inputZ += rightZ; }

    const inputLen = Math.sqrt(inputX * inputX + inputZ * inputZ);
    const targetVelX = inputLen > 0.001 ? (inputX / inputLen) * baseSpeed : 0;
    const targetVelZ = inputLen > 0.001 ? (inputZ / inputLen) * baseSpeed : 0;

    // Smooth physics acceleration & friction
    velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, targetVelX, delta * 12);
    velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, targetVelZ, delta * 12);

    playerPos.current.x += velocity.current.x * delta;
    playerPos.current.z += velocity.current.z * delta;

    // Gravity & Jump Physics
    if (!isGrounded.current) {
      verticalVelocity.current -= 14.0 * delta; // Gravity
      playerPos.current.y += verticalVelocity.current * delta;

      const groundY = isCrouching.current ? 1.05 : 1.68;
      if (playerPos.current.y <= groundY) {
        playerPos.current.y = groundY;
        verticalVelocity.current = 0;
        isGrounded.current = true;
        audioSystem.playFootstep('terrazzo', false);
      }
    } else {
      const targetEyeHeight = isCrouching.current ? 1.05 : 1.68;
      playerPos.current.y = THREE.MathUtils.lerp(playerPos.current.y, targetEyeHeight, delta * 10);
    }

    // Office Architectural Boundary Clamping
    playerPos.current.x = Math.max(-16.8, Math.min(16.8, playerPos.current.x));
    playerPos.current.z = Math.max(-11.8, Math.min(11.8, playerPos.current.z));

    // Dynamic Footstep Audio & Head Bobbing
    const horizontalSpeed = Math.sqrt(velocity.current.x * velocity.current.x + velocity.current.z * velocity.current.z);
    if (horizontalSpeed > 0.4 && isGrounded.current) {
      headBobCycle.current += delta * (isSprint ? 14 : 9);
      const bobOffset = Math.sin(headBobCycle.current) * (isSprint ? 0.045 : 0.025);

      // Footstep audio on cycle peak
      if (Math.sin(headBobCycle.current) > 0.95) {
        // Detect floor type under player
        let surface = 'terrazzo';
        if (playerPos.current.x < -6 && playerPos.current.z > 2) surface = 'wood'; // Exec suite
        else if (playerPos.current.x > 7 && playerPos.current.z < 0) surface = 'epoxy'; // Server vault
        audioSystem.playFootstep(surface, isSprint);
      }

      camera.position.y = playerPos.current.y + bobOffset;
    } else {
      camera.position.y = playerPos.current.y;
    }

    // Update Server Room Proximity Sound
    audioSystem.updateServerHum(playerPos.current);

    // Compute Camera Orientation
    const lookTarget = new THREE.Vector3(
      playerPos.current.x - Math.sin(yaw.current) * Math.cos(pitch.current),
      playerPos.current.y + Math.sin(pitch.current),
      playerPos.current.z - Math.cos(yaw.current) * Math.cos(pitch.current)
    );

    if (isThirdPerson) {
      // Third-person behind the shoulder camera
      const backDist = 2.6;
      const camX = playerPos.current.x + Math.sin(yaw.current) * backDist;
      const camZ = playerPos.current.z + Math.cos(yaw.current) * backDist;
      camera.position.set(camX, playerPos.current.y + 0.6, camZ);
      camera.lookAt(playerPos.current.x, playerPos.current.y + 0.3, playerPos.current.z);
    } else {
      // First-person direct eyes view
      camera.position.x = playerPos.current.x;
      camera.position.z = playerPos.current.z;
      camera.lookAt(lookTarget);
    }

    // Proximity Interaction Target Detection
    let foundTarget = null;
    let minDist = 2.5;

    // 1. Check AI Agents
    for (const agent of agents) {
      if (agent.currentPosition) {
        const dx = agent.currentPosition[0] - playerPos.current.x;
        const dz = agent.currentPosition[2] - playerPos.current.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < minDist) {
          minDist = dist;
          foundTarget = {
            type: 'agent',
            id: agent.id,
            label: agent.name,
            role: agent.role,
            status: agent.status,
            color: agent.color
          };
        }
      }
    }

    // 2. Check Server Console Terminal
    if (!foundTarget) {
      const dxSec = 8.8 - playerPos.current.x;
      const dzSec = -4.5 - playerPos.current.z;
      if (Math.sqrt(dxSec * dxSec + dzSec * dzSec) < 3.0) {
        foundTarget = {
          type: 'server',
          id: 'server-terminal',
          label: 'SecOps Gateway Console',
          role: 'OWASP Security Warden & Firewall',
          color: '#ef4444'
        };
      }
    }

    // 3. Check Cafe Espresso Machine
    if (!foundTarget) {
      const dxCafe = 1.1 - playerPos.current.x;
      const dzCafe = -3.2 - playerPos.current.z;
      if (Math.sqrt(dxCafe * dxCafe + dzCafe * dzCafe) < 2.2) {
        foundTarget = {
          type: 'coffee',
          id: 'cafe-espresso',
          label: 'Artisan Espresso Machine',
          role: 'Pantry & Breakroom Relax',
          color: '#f59e0b'
        };
      }
    }

    setInteractTarget(foundTarget);
  });

  if (!isOwnerWalkMode) return null;

  return (
    <>
      {/* Visual Marker for Owner's Floor Shadow */}
      <mesh position={[playerPos.current.x, 0.02, playerPos.current.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
      </mesh>

      {/* Third Person Owner Humanoid */}
      {isThirdPerson && (
        <group
          position={[playerPos.current.x, playerPos.current.y - 1.68, playerPos.current.z]}
          rotation={[0, yaw.current, 0]}
          scale={[1.12, 1.12, 1.12]}
        >
          <RealisticHumanBody
            agent={OWNER_AGENT_STUB}
            isWalking={Math.hypot(velocity.current.x, velocity.current.z) > 0.4}
            isSelected={false}
            isDiscussing={false}
            isSitting={false}
            isFired={false}
          />
        </group>
      )}
    </>
  );
}

// On-screen Game HUD Overlay Component for Owner Walk Mode
export function OwnerWalkHUD() {
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const toggleOwnerWalkMode = useOfficeStore((state) => state.toggleOwnerWalkMode);
  const isThirdPerson = useOfficeStore((state) => state.isThirdPerson);
  const toggleThirdPerson = useOfficeStore((state) => state.toggleThirdPerson);
  const interactTarget = useOfficeStore((state) => state.interactTarget);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const setSecurityOpen = useOfficeStore((state) => state.setSecurityOpen);

  if (!isOwnerWalkMode) return null;

  const handlePointerLock = () => {
    const canvas = document.querySelector('canvas');
    if (canvas && canvas.requestPointerLock) {
      canvas.requestPointerLock();
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-6 select-none">
      {/* Top Banner Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-900/90 backdrop-blur-md border border-sky-500/50 shadow-lg text-white">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-sky-300">
            Agent Workspace // Owner 3D Walk Mode
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-xs text-slate-300 font-sans">
            {isThirdPerson ? 'Third Person Drone View (V)' : 'First Person Eyes (V)'}
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={handlePointerLock}
            className="px-3.5 py-2 rounded-xl bg-sky-950/80 hover:bg-sky-900 border border-sky-600/60 text-xs font-semibold text-sky-200 shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            title="Lock Mouse for Seamless FPS Camera Aim"
          >
            <span>🎯 Lock Mouse Aim</span>
          </button>

          <button
            onClick={toggleOwnerWalkMode}
            className="px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>✕ Exit to Overview (Esc)</span>
          </button>
        </div>
      </div>

      {/* Center Reticle / Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
        <div
          className={`w-7 h-7 rounded-full border transition-all duration-200 flex items-center justify-center ${
            interactTarget
              ? 'scale-125 border-amber-400 bg-amber-400/20 shadow-lg shadow-amber-400/40'
              : 'border-sky-400/50'
          }`}
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              interactTarget ? 'bg-amber-400 scale-150' : 'bg-sky-400'
            }`}
          />
        </div>
      </div>

      {/* Interactive Proximity Target Card */}
      {interactTarget && (
        <div className="self-center mb-4 pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-sky-400/60 shadow-2xl animate-bounce">
          <div
            className="w-3 h-3 rounded-full animate-ping"
            style={{ backgroundColor: interactTarget.color || '#38bdf8' }}
          />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white font-sans">
              {interactTarget.label}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {interactTarget.role}
            </span>
          </div>

          <button
            onClick={() => {
              if (interactTarget.type === 'agent') selectAgent(interactTarget.id);
              if (interactTarget.type === 'server') setSecurityOpen(true);
              audioSystem.playUiClick(700);
            }}
            className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-mono font-bold shadow-md cursor-pointer transition-all"
          >
            <kbd className="px-1.5 py-0.5 rounded bg-sky-800 text-[10px] border border-sky-400">E</kbd>
            <span>Inspect</span>
          </button>
        </div>
      )}

      {/* Bottom Controls Reminder Bar */}
      <div className="self-center flex items-center gap-4 px-6 py-2.5 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-800 text-[11px] text-slate-300 font-mono shadow-2xl">
        <span className="flex items-center gap-1.5">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-400 font-bold">W</kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-400 font-bold">A</kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-400 font-bold">S</kbd>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-400 font-bold">D</kbd>
          <span className="text-slate-400">Walk</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold">Shift</kbd>
          <span className="text-slate-400">Sprint</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold">Space</kbd>
          <span className="text-slate-400">Jump</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold">C</kbd>
          <span className="text-slate-400">Crouch</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold">V</kbd>
          <span className="text-slate-400">1st/3rd Person</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-400 font-bold">E</kbd>
          <span className="text-slate-400">Inspect</span>
        </span>
      </div>
    </div>
  );
}
