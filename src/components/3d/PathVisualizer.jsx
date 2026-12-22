import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useOfficeStore } from '../../store/useOfficeStore.js';

export function PathVisualizer() {
  const activePaths = useOfficeStore((state) => state.activePaths);
  const showPathTrails = useOfficeStore((state) => state.showPathTrails);
  const agents = useOfficeStore((state) => state.agents);

  const pathEntries = Object.entries(activePaths);

  if (!showPathTrails || pathEntries.length === 0) return null;

  return (
    <group name="path-visualizers">
      {pathEntries.map(([agentId, waypoints]) => {
        if (!waypoints || waypoints.length < 2) return null;

        const agent = agents.find(a => a.id === agentId);
        const lineColor = agent ? agent.color : '#38bdf8';

        // Convert points to Vector3 slightly above floor
        const points = waypoints.map(wp => new THREE.Vector3(wp[0], 0.04, wp[2]));
        const curve = new THREE.CatmullRomCurve3(points);
        const tubeGeometry = new THREE.TubeGeometry(curve, 32, 0.035, 8, false);

        return (
          <group key={`path-${agentId}`}>
            {/* Neon Glowing Tube Trail */}
            <mesh geometry={tubeGeometry}>
              <meshBasicMaterial color={lineColor} transparent opacity={0.65} />
            </mesh>

            {/* Waypoint Nodes Markers */}
            {waypoints.map((wp, idx) => (
              <mesh key={`wp-marker-${agentId}-${idx}`} position={[wp[0], 0.05, wp[2]]}>
                <cylinderGeometry args={[0.08, 0.08, 0.02, 12]} />
                <meshBasicMaterial color={lineColor} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}
