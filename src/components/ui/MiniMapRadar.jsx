import React, { useState } from 'react';
import { MapPin, Maximize2, Minimize2, Navigation, Layers } from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { OFFICE_ZONES } from '../../../server/mockData.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function MiniMapRadar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const showMiniMap = useOfficeStore((state) => state.showMiniMap);
  const toggleMiniMap = useOfficeStore((state) => state.toggleMiniMap);
  const agents = useOfficeStore((state) => state.agents);
  const selectedAgentId = useOfficeStore((state) => state.selectedAgentId);
  const selectAgent = useOfficeStore((state) => state.selectAgent);
  const cameraPreset = useOfficeStore((state) => state.cameraPreset);
  const setCameraPreset = useOfficeStore((state) => state.setCameraPreset);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const cameraHeadingDeg = useOfficeStore((state) => state.cameraHeadingDeg);
  const ownerPosition = useOfficeStore((state) => state.ownerPosition);

  if (!showMiniMap) return null;

  // Office World coordinate boundaries: X: [-18, 18], Z: [-13, 13]
  // Dimensions in 2D map: width 220px (or 320px when expanded), height 160px (or 230px)
  const mapW = isExpanded ? 320 : 210;
  const mapH = isExpanded ? 230 : 150;

  const worldToMap = (wx, wz) => {
    const x = ((wx + 18) / 36) * mapW;
    const y = ((wz + 13) / 26) * mapH;
    return { x, y };
  };

  return (
    <div
      className={`absolute bottom-20 right-4 z-20 flex flex-col rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl transition-all duration-300 overflow-hidden select-none ${
        isExpanded ? 'w-[320px]' : 'w-[210px]'
      }`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800/80 bg-slate-950/60 text-[11px]">
        <div className="flex items-center gap-1.5 font-mono text-slate-300">
          <Navigation className="w-3 h-3 text-sky-400 rotate-45" />
          <span className="font-bold tracking-wider uppercase text-[10px]">Office Radar</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isExpanded ? 'Collapse Radar' : 'Expand Radar'}
          >
            {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* 2D Canvas Radar Grid */}
      <div
        className="relative bg-slate-950/95 overflow-hidden"
        style={{ width: `${mapW}px`, height: `${mapH}px` }}
      >
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* Zones Outline */}
        {OFFICE_ZONES.map((zone) => {
          const min = worldToMap(zone.bounds.minX, zone.bounds.minZ);
          const max = worldToMap(zone.bounds.maxX, zone.bounds.maxZ);
          const width = Math.abs(max.x - min.x);
          const height = Math.abs(max.y - min.y);

          return (
            <div
              key={zone.id}
              onClick={() => {
                let preset = 'overview';
                if (zone.id === 'zone-exec') preset = 'exec';
                else if (zone.id === 'zone-it-dev') preset = 'it';
                else if (zone.id === 'zone-sec') preset = 'vault';
                else if (zone.id === 'zone-finance') preset = 'finance';
                else if (zone.id === 'zone-creative') preset = 'creative';
                else if (zone.id === 'zone-conf') preset = 'boardroom';
                else if (zone.id === 'zone-lounge') preset = 'cafe';
                setCameraPreset(preset);
                audioSystem.playUiClick(650);
              }}
              style={{
                left: `${Math.min(min.x, max.x)}px`,
                top: `${Math.min(min.y, max.y)}px`,
                width: `${width}px`,
                height: `${height}px`,
                borderColor: `${zone.accentColor}33`,
                backgroundColor: `${zone.accentColor}11`
              }}
              className="absolute border rounded-md cursor-pointer hover:bg-sky-500/20 transition-all flex items-center justify-center group"
              title={`${zone.name} - Click to Jump`}
            >
              <span className="text-[8px] font-mono text-slate-400 group-hover:text-white truncate px-1">
                {zone.code}
              </span>
            </div>
          );
        })}

        {/* Agents Blips */}
        {agents.map((agent) => {
          if (!agent.currentPosition) return null;
          const pos = worldToMap(agent.currentPosition[0], agent.currentPosition[2]);
          const isSelected = selectedAgentId === agent.id;

          return (
            <div
              key={agent.id}
              onClick={(e) => {
                e.stopPropagation();
                selectAgent(agent.id);
                audioSystem.playUiClick(700);
              }}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: 'translate(-50%, -50%)'
              }}
              className="absolute cursor-pointer group z-10"
              title={`${agent.name} (${agent.role})`}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full border transition-all ${
                  isSelected
                    ? 'scale-150 border-white shadow-md shadow-white animate-ping'
                    : 'border-slate-900 group-hover:scale-125'
                }`}
                style={{ backgroundColor: agent.color || '#38bdf8' }}
              />
            </div>
          );
        })}

        {/* Player Position Indicator in Walk Mode */}
        {isOwnerWalkMode && ownerPosition && (
          <div
            style={{
              left: `${worldToMap(ownerPosition[0], ownerPosition[2]).x}px`,
              top: `${worldToMap(ownerPosition[0], ownerPosition[2]).y}px`,
              transform: `translate(-50%, -50%) rotate(${cameraHeadingDeg}deg)`
            }}
            className="absolute z-20 pointer-events-none transition-transform duration-75"
          >
            {/* Player Cone */}
            <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[10px] border-b-sky-400 shadow-md drop-shadow-sky-400/80" />
          </div>
        )}
      </div>
    </div>
  );
}
