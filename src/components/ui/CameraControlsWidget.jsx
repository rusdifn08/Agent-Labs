import React from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Compass,
  Eye,
  Box,
  Play,
  Pause,
  Maximize,
  Layers,
  Sparkles
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function CameraControlsWidget() {
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const cameraPreset = useOfficeStore((state) => state.cameraPreset);
  const setCameraPreset = useOfficeStore((state) => state.setCameraPreset);
  const isAutoOrbit = useOfficeStore((state) => state.isAutoOrbit);
  const toggleAutoOrbit = useOfficeStore((state) => state.toggleAutoOrbit);
  const cameraHeadingDeg = useOfficeStore((state) => state.cameraHeadingDeg);

  // Dispatch custom camera action event consumed by CameraController.jsx
  const triggerCameraAction = (action) => {
    window.dispatchEvent(new CustomEvent('camera:action', { detail: { action } }));
  };

  if (isOwnerWalkMode) return null;

  return (
    <div className="absolute right-4 top-20 z-20 flex flex-col items-center gap-2 select-none">
      {/* 1. Spatial Compass Rose (Shows Real-Time Camera Angle & Snaps) */}
      <div className="relative w-12 h-12 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-2xl flex items-center justify-center group overflow-hidden">
        {/* Rotating Compass Disc */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-100 ease-out pointer-events-none"
          style={{ transform: `rotate(${-cameraHeadingDeg}deg)` }}
        >
          {/* North Needle */}
          <div className="absolute top-1.5 w-1 h-3.5 bg-rose-500 rounded-full shadow-sm shadow-rose-500/50" />
          {/* South Needle */}
          <div className="absolute bottom-1.5 w-1 h-3 bg-slate-500 rounded-full" />
          <span className="absolute top-0 text-[8px] font-mono font-bold text-rose-400">N</span>
          <span className="absolute bottom-0 text-[8px] font-mono font-bold text-slate-400">S</span>
          <span className="absolute left-1 text-[8px] font-mono font-bold text-slate-400">W</span>
          <span className="absolute right-1 text-[8px] font-mono font-bold text-slate-400">E</span>
        </div>

        {/* Center Pivot Click to Reset North */}
        <button
          onClick={() => {
            triggerCameraAction('reset-view');
            audioSystem.playUiClick(700);
          }}
          className="relative z-10 w-5 h-5 rounded-full bg-slate-800 hover:bg-sky-600 transition-colors flex items-center justify-center text-[9px] font-mono font-bold text-sky-300 hover:text-white"
          title="Click to Reset North Heading"
        >
          •
        </button>
      </div>

      {/* 2. Camera Navigation & Smooth Manipulation Toolbar */}
      <div className="flex flex-col p-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-800 shadow-2xl gap-1">
        {/* Zoom In */}
        <button
          onClick={() => triggerCameraAction('zoom-in')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-sky-300 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Smooth Zoom In (+)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        {/* Zoom Out */}
        <button
          onClick={() => triggerCameraAction('zoom-out')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-sky-300 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Smooth Zoom Out (-)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <div className="w-6 h-px bg-slate-800 my-0.5 self-center" />

        {/* Rotate Left 45° */}
        <button
          onClick={() => triggerCameraAction('rotate-left')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-sky-300 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Orbit Rotate Left 45°"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Rotate Right 45° */}
        <button
          onClick={() => triggerCameraAction('rotate-right')}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-sky-300 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Orbit Rotate Right 45°"
        >
          <RotateCw className="w-4 h-4" />
        </button>

        <div className="w-6 h-px bg-slate-800 my-0.5 self-center" />

        {/* Top-Down Bird's Eye View */}
        <button
          onClick={() => {
            setCameraPreset(cameraPreset === 'birdseye' ? 'overview' : 'birdseye');
            audioSystem.playUiClick(650);
          }}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            cameraPreset === 'birdseye'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-300 hover:text-sky-300 hover:bg-slate-800'
          }`}
          title="Top-Down Tactical Bird's Eye View (90°)"
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* Isometric 45° View */}
        <button
          onClick={() => {
            setCameraPreset(cameraPreset === 'iso' ? 'overview' : 'iso');
            audioSystem.playUiClick(650);
          }}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            cameraPreset === 'iso'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-300 hover:text-sky-300 hover:bg-slate-800'
          }`}
          title="Isometric Architectural 3D View"
        >
          <Box className="w-4 h-4" />
        </button>

        {/* Cinematic Auto-Orbit Tour Toggle */}
        <button
          onClick={() => {
            toggleAutoOrbit();
            audioSystem.playUiClick(800);
          }}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer ${
            isAutoOrbit
              ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/30 animate-pulse'
              : 'text-slate-300 hover:text-amber-400 hover:bg-slate-800'
          }`}
          title={isAutoOrbit ? 'Pause Cinematic Auto-Orbit' : 'Start 360° Cinematic Showcase Tour'}
        >
          {isAutoOrbit ? <Pause className="w-4 h-4 fill-current" /> : <Sparkles className="w-4 h-4" />}
        </button>

        {/* Reset Overview Camera */}
        <button
          onClick={() => {
            triggerCameraAction('reset-view');
            audioSystem.playUiClick(550);
          }}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Reset to Full Office Overview"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
