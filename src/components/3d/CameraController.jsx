import React, { useRef, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function CameraController() {
  const controlsRef = useRef();
  const { camera } = useThree();

  const cameraPreset = useOfficeStore((state) => state.cameraPreset);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const selectedAgentId = useOfficeStore((state) => state.selectedAgentId);
  const agents = useOfficeStore((state) => state.agents);
  const isAutoOrbit = useOfficeStore((state) => state.isAutoOrbit);
  const autoOrbitSpeed = useOfficeStore((state) => state.autoOrbitSpeed);
  const setCameraHeadingDeg = useOfficeStore((state) => state.setCameraHeadingDeg);
  const setCameraTransitioning = useOfficeStore((state) => state.setCameraTransitioning);

  // Smooth cinematic transition state
  const isTransitioning = useRef(false);
  const transitionProgress = useRef(0);
  const startCamPos = useRef(new THREE.Vector3());
  const startTarget = useRef(new THREE.Vector3());
  const destCamPos = useRef(new THREE.Vector3(0, 18, 19));
  const destTarget = useRef(new THREE.Vector3(0, 0, 0));

  // Auto orbit angle
  const orbitAngle = useRef(0);

  // Trigger smooth transition to designated preset
  const startTransition = useCallback((camPos, targetPos, duration = 1.0) => {
    if (!controlsRef.current) return;
    startCamPos.current.copy(camera.position);
    startTarget.current.copy(controlsRef.current.target);
    destCamPos.current.copy(camPos);
    destTarget.current.copy(targetPos);
    transitionProgress.current = 0;
    isTransitioning.current = true;
    setCameraTransitioning(true);
    audioSystem.playCameraWhoosh();
  }, [camera, setCameraTransitioning]);

  // Handle Preset Changes
  useEffect(() => {
    if (isOwnerWalkMode) return;

    let targetPos = new THREE.Vector3(0, 0, 0);
    let camPos = new THREE.Vector3(0, 18, 19);

    switch (cameraPreset) {
      case 'exec':
        camPos.set(-11.0, 5.5, 12.0);
        targetPos.set(-11.0, 0.8, 7.0);
        break;
      case 'it':
      case 'engineering':
        camPos.set(-8.0, 5.2, -0.5);
        targetPos.set(-8.0, 0.8, -5.5);
        break;
      case 'finance':
        camPos.set(11.5, 5.5, 12.0);
        targetPos.set(11.5, 0.8, 7.0);
        break;
      case 'creative':
        camPos.set(5.5, 5.2, 0.0);
        targetPos.set(5.5, 0.8, -5.0);
        break;
      case 'vault':
      case 'server':
        camPos.set(11.5, 4.8, -1.8);
        targetPos.set(12.5, 1.2, -6.5);
        break;
      case 'boardroom':
      case 'warroom':
        camPos.set(0, 5.8, 12.2);
        targetPos.set(0, 0.85, 6.0);
        break;
      case 'cafe':
      case 'lounge':
        camPos.set(0, 4.5, -0.5);
        targetPos.set(0, 0.7, -4.5);
        break;
      case 'birdseye':
        // Straight top-down tactical view
        camPos.set(0, 28, 0.1);
        targetPos.set(0, 0, 0);
        break;
      case 'iso':
        // Classic 45-degree architectural isometric view
        camPos.set(18, 18, 18);
        targetPos.set(0, 0, 0);
        break;
      case 'overview':
      default:
        camPos.set(0, 19, 17);
        targetPos.set(0, 0, 0);
        break;
    }

    startTransition(camPos, targetPos);
  }, [cameraPreset, isOwnerWalkMode, startTransition]);

  // Follow selected agent
  useEffect(() => {
    if (isOwnerWalkMode || cameraPreset !== 'follow' || !selectedAgentId) return;

    const agent = agents.find((a) => a.id === selectedAgentId);
    if (agent && agent.currentPosition) {
      const camPos = new THREE.Vector3(
        agent.currentPosition[0],
        agent.currentPosition[1] + 2.8,
        agent.currentPosition[2] + 3.4
      );
      const targetPos = new THREE.Vector3(
        agent.currentPosition[0],
        agent.currentPosition[1] + 0.9,
        agent.currentPosition[2]
      );
      startTransition(camPos, targetPos);
    }
  }, [selectedAgentId, cameraPreset, agents, isOwnerWalkMode, startTransition]);

  // Window event listeners for external camera control buttons (Zoom In/Out, Rotate)
  useEffect(() => {
    const handleCameraAction = (e) => {
      if (isOwnerWalkMode || !controlsRef.current) return;
      const { action } = e.detail || {};

      const currentTarget = controlsRef.current.target;
      const offset = new THREE.Vector3().subVectors(camera.position, currentTarget);
      let radius = offset.length();
      let theta = Math.atan2(offset.x, offset.z);
      let phi = Math.acos(Math.max(-1, Math.min(1, offset.y / radius)));

      if (action === 'zoom-in') {
        radius = Math.max(3.5, radius * 0.78);
        audioSystem.playUiClick(700);
      } else if (action === 'zoom-out') {
        radius = Math.min(48, radius * 1.25);
        audioSystem.playUiClick(500);
      } else if (action === 'rotate-left') {
        theta -= Math.PI / 4;
        audioSystem.playUiClick(650);
      } else if (action === 'rotate-right') {
        theta += Math.PI / 4;
        audioSystem.playUiClick(650);
      } else if (action === 'reset-view') {
        useOfficeStore.getState().setCameraPreset('overview');
        return;
      }

      const newCamPos = new THREE.Vector3(
        currentTarget.x + radius * Math.sin(phi) * Math.sin(theta),
        currentTarget.y + radius * Math.cos(phi),
        currentTarget.z + radius * Math.sin(phi) * Math.cos(theta)
      );

      startTransition(newCamPos, currentTarget, 0.6);
    };

    window.addEventListener('camera:action', handleCameraAction);
    return () => window.removeEventListener('camera:action', handleCameraAction);
  }, [camera, isOwnerWalkMode, startTransition]);

  // User input detection: Cancel transition if user begins interacting
  const handleControlStart = useCallback(() => {
    if (isTransitioning.current) {
      isTransitioning.current = false;
      setCameraTransitioning(false);
    }
  }, [setCameraTransitioning]);

  useFrame((_, delta) => {
    if (isOwnerWalkMode) return;

    // 1. Calculate and publish heading angle for compass/radar UI
    if (controlsRef.current) {
      const heading = Math.atan2(
        camera.position.x - controlsRef.current.target.x,
        camera.position.z - controlsRef.current.target.z
      );
      let deg = Math.round((heading * 180) / Math.PI);
      if (deg < 0) deg += 360;
      setCameraHeadingDeg(deg);
    }

    // 2. Cinematic Auto-Orbit Mode
    if (isAutoOrbit && controlsRef.current && !isTransitioning.current) {
      orbitAngle.current += autoOrbitSpeed * delta * 0.4;
      const currentTarget = controlsRef.current.target;
      const offset = new THREE.Vector3().subVectors(camera.position, currentTarget);
      const horizontalDist = Math.sqrt(offset.x * offset.x + offset.z * offset.z);
      const targetHeight = 17 + Math.sin(orbitAngle.current * 0.5) * 3;

      camera.position.x = currentTarget.x + Math.sin(orbitAngle.current) * horizontalDist;
      camera.position.z = currentTarget.z + Math.cos(orbitAngle.current) * horizontalDist;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetHeight, delta * 1.5);
      controlsRef.current.update();
      return;
    }

    // 3. Smooth Camera Preset Flight Interpolation
    if (isTransitioning.current && controlsRef.current) {
      transitionProgress.current += delta * 2.2; // ~1.0 second transition
      const rawT = Math.min(1.0, transitionProgress.current);

      // Smooth cosine ease-in-out curve
      const t = 0.5 - 0.5 * Math.cos(rawT * Math.PI);

      camera.position.lerpVectors(startCamPos.current, destCamPos.current, t);
      controlsRef.current.target.lerpVectors(startTarget.current, destTarget.current, t);
      controlsRef.current.update();

      if (rawT >= 1.0) {
        isTransitioning.current = false;
        setCameraTransitioning(false);
      }
    }
  });

  if (isOwnerWalkMode) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      enableRotate={true}
      rotateSpeed={0.85}
      enablePan={true}
      panSpeed={0.9}
      screenSpacePanning={true}
      enableZoom={true}
      zoomSpeed={1.1}
      minDistance={2.5}
      maxDistance={52}
      maxPolarAngle={Math.PI / 2.05} // Prevent camera clipping under the floor
      minPolarAngle={0.05}           // Allow looking straight down
      onStart={handleControlStart}
    />
  );
}
