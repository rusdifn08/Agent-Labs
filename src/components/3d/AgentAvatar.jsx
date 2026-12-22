import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { findPath } from '../navigation/pathfinding.js';
import { RealisticHumanBody } from './RealisticHumanAvatar.jsx';

function createAgentBadgeTexture(name, role, status, statusColor, isSelected) {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 120;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isSelected ? 'rgba(15, 23, 42, 0.96)' : 'rgba(10, 15, 29, 0.90)';
  ctx.roundRect(8, 8, 464, 104, 24);
  ctx.fill();

  ctx.strokeStyle = isSelected ? '#38bdf8' : statusColor;
  ctx.lineWidth = isSelected ? 5.5 : 3.0;
  ctx.stroke();

  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(38, 50, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(name, 62, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px sans-serif';
  const roleDisplay = role.length > 28 ? role.substring(0, 26) + '...' : role;
  ctx.fillText(roleDisplay, 62, 84);

  ctx.fillStyle = statusColor;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(status, 448, 52);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

export function AgentAvatar({ agent }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const syncAccum = useRef(0);
  const arrivedRef = useRef(false);

  const selectedAgentId = useOfficeStore((state) => state.selectedAgentId);
  const hoveredAgentId = useOfficeStore((state) => state.hoveredAgentId);
  const activeDivisionFilter = useOfficeStore((state) => state.activeDivisionFilter);
  const firedAgents = useOfficeStore((state) => state.firedAgents);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const setHoveredAgent = useOfficeStore((state) => state.setHoveredAgent);
  const setActivePath = useOfficeStore((state) => state.setActivePath);
  const clearActivePath = useOfficeStore((state) => state.clearActivePath);
  const updateAgentData = useOfficeStore((state) => state.updateAgentData);

  const isSelected = selectedAgentId === agent.id;
  const isHovered = hoveredAgentId === agent.id;
  const isFired = firedAgents.includes(agent.id);
  const matchesDivision = activeDivisionFilter === 'ALL' || activeDivisionFilter === agent.divisionId;

  const [currentWaypoints, setCurrentWaypoints] = useState([]);
  const [waypointIndex, setWaypointIndex] = useState(0);
  const [isLocomoting, setIsLocomoting] = useState(false);

  const statusColor = useMemo(() => {
    switch (agent.status) {
      case 'THINKING': return '#06b6d4';
      case 'WORKING': return '#f59e0b';
      case 'WALKING': return '#3b82f6';
      case 'COLLABORATING': return '#a855f7';
      case 'ALERT': return '#ef4444';
      case 'CELEBRATING': return '#eab308';
      case 'IDLE':
      default: return '#10b981';
    }
  }, [agent.status]);

  const badgeTexture = useMemo(() => {
    return createAgentBadgeTexture(agent.name, agent.role, agent.status, statusColor, isSelected);
  }, [agent.name, agent.role, agent.status, statusColor, isSelected]);

  useEffect(() => {
    if (agent.targetPosition && groupRef.current) {
      const currentPos = [groupRef.current.position.x, 0, groupRef.current.position.z];
      const waypoints = findPath(currentPos, agent.targetPosition);
      setCurrentWaypoints(waypoints);
      setWaypointIndex(1);
      setIsLocomoting(true);
      arrivedRef.current = false;
      setActivePath(agent.id, waypoints);
    } else if (!agent.targetPosition) {
      setCurrentWaypoints([]);
      setIsLocomoting(false);
      clearActivePath(agent.id);
    }
  }, [agent.targetPosition, agent.id, setActivePath, clearActivePath]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime;
    const walking =
      isLocomoting &&
      currentWaypoints.length > 0 &&
      waypointIndex < currentWaypoints.length;

    if (walking) {
      const targetWp = currentWaypoints[waypointIndex];
      const currentPos = groupRef.current.position;

      const dx = targetWp[0] - currentPos.x;
      const dz = targetWp[2] - currentPos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const walkSpeed = 2.8 * delta;

      if (dist < 0.18) {
        if (waypointIndex + 1 < currentWaypoints.length) {
          setWaypointIndex((i) => i + 1);
        } else if (!arrivedRef.current) {
          arrivedRef.current = true;
          setIsLocomoting(false);
          const intent = agent.arriveIntent || {};
          const finalPos = [targetWp[0], 0, targetWp[2]];
          groupRef.current.position.x = finalPos[0];
          groupRef.current.position.z = finalPos[2];
          groupRef.current.position.y = 0;
          if (intent.rotation != null) {
            groupRef.current.rotation.y = intent.rotation;
          }
          updateAgentData(agent.id, {
            status: intent.status || 'IDLE',
            statusMessage: intent.statusMessage,
            currentPosition: finalPos,
            rotation: intent.rotation != null ? intent.rotation : groupRef.current.rotation.y,
            targetPosition: null,
            arriveIntent: null,
            isDiscussing: !!intent.isDiscussing
          });
          clearActivePath(agent.id);
          setCurrentWaypoints([]);
        }
      } else {
        const targetAngle = Math.atan2(dx, dz);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          targetAngle,
          delta * 12
        );
        currentPos.x += (dx / dist) * walkSpeed;
        currentPos.z += (dz / dist) * walkSpeed;
        groupRef.current.position.y = Math.abs(Math.sin(t * 22)) * 0.07;

        syncAccum.current += delta;
        if (syncAccum.current > 0.12) {
          syncAccum.current = 0;
          updateAgentData(agent.id, {
            currentPosition: [currentPos.x, 0, currentPos.z],
            rotation: groupRef.current.rotation.y,
            status: 'WALKING'
          });
        }
      }
    } else {
      groupRef.current.position.y = 0;
      if (agent.rotation != null && !isLocomoting) {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          agent.rotation,
          delta * 6
        );
      }
    }

    if (ringRef.current) {
      ringRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    }
  });

  const isWalking = isLocomoting && currentWaypoints.length > 0;
  const isDiscussing = !!agent.isDiscussing || agent.status === 'COLLABORATING';
  const isSitting = !isWalking && agent.status === 'WORKING';

  if (!matchesDivision) return null;

  return (
    <group
      ref={groupRef}
      position={agent.currentPosition}
      rotation={[0, agent.rotation || 0, 0]}
      scale={[1.12, 1.12, 1.12]}
      onClick={(e) => {
        e.stopPropagation();
        selectAgent(agent.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredAgent(agent.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHoveredAgent(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {isSelected && (
        <group position={[0, 1.5, 0]}>
          <mesh>
            <cylinderGeometry args={[0.55, 0.65, 3.0, 24, 1, true]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      <group position={[0, 0.03, 0]}>
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.49, 32]} />
          <meshBasicMaterial
            color={statusColor}
            transparent
            opacity={isSelected ? 1.0 : isHovered ? 0.85 : 0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.6, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      <group position={[0, isSitting ? -0.28 : 0, 0]}>
        <RealisticHumanBody
          agent={agent}
          isWalking={isWalking}
          isSelected={isSelected}
          isDiscussing={isDiscussing && !isWalking}
          isSitting={isSitting}
          isFired={isFired}
        />
      </group>

      <sprite position={[0, isSitting ? 1.38 : 1.66, 0]} scale={[1.9, 0.48, 1]}>
        <spriteMaterial map={badgeTexture} depthTest={false} />
      </sprite>
    </group>
  );
}
