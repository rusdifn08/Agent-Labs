import React from 'react';
import {
  Briefcase,
  Code2,
  DollarSign,
  Palette,
  Brain,
  Users,
  Footprints,
  Maximize2
} from 'lucide-react';
import { useOfficeStore } from '../../store/useOfficeStore.js';
import { audioSystem } from '../../utils/audioSystem.js';

export function DivisionNavigator() {
  const activeDivisionFilter = useOfficeStore((state) => state.activeDivisionFilter);
  const setDivisionFilter = useOfficeStore((state) => state.setDivisionFilter);
  const setCameraPreset = useOfficeStore((state) => state.setCameraPreset);
  const isOwnerWalkMode = useOfficeStore((state) => state.isOwnerWalkMode);
  const toggleOwnerWalkMode = useOfficeStore((state) => state.toggleOwnerWalkMode);
  const agents = useOfficeStore((state) => state.agents);

  const divisions = [
    {
      id: 'ALL',
      name: 'All Divisions',
      shortName: 'All',
      icon: Users,
      color: '#94a3b8',
      preset: 'overview',
      count: agents.length
    },
    {
      id: 'div-exec',
      name: 'Executive & Leadership',
      shortName: 'Executive',
      icon: Briefcase,
      color: '#6366f1',
      preset: 'exec',
      count: agents.filter(a => a.divisionId === 'div-exec').length
    },
    {
      id: 'div-it',
      name: 'IT & Software Engineering',
      shortName: 'IT Dev Bay',
      icon: Code2,
      color: '#0284c7',
      preset: 'it',
      count: agents.filter(a => a.divisionId === 'div-it').length
    },
    {
      id: 'div-finance',
      name: 'Finance & Accounting',
      shortName: 'Finance',
      icon: DollarSign,
      color: '#059669',
      preset: 'finance',
      count: agents.filter(a => a.divisionId === 'div-finance').length
    },
    {
      id: 'div-creative',
      name: 'Creative Studio & Marketing',
      shortName: 'Creative',
      icon: Palette,
      color: '#d97706',
      preset: 'creative',
      count: agents.filter(a => a.divisionId === 'div-creative').length
    },
    {
      id: 'div-ops',
      name: 'Operations & AI Lab',
      shortName: 'Ops & AI',
      icon: Brain,
      color: '#7c3aed',
      preset: 'cafe',
      count: agents.filter(a => a.divisionId === 'div-ops').length
    }
  ];

  const handleSelectDivision = (div) => {
    setDivisionFilter(div.id);
    audioSystem.playUiClick(650);
    if (!isOwnerWalkMode) {
      setCameraPreset(div.preset);
    }
  };

  // Hide dock when user is in Owner Walk Mode to keep game viewport clean
  if (isOwnerWalkMode) return null;

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl select-none max-w-[95vw] overflow-x-auto scrollbar-none">
      {/* Division Tabs */}
      <div className="flex items-center gap-1">
        {divisions.map((div) => {
          const Icon = div.icon;
          const isActive = activeDivisionFilter === div.id;

          return (
            <button
              key={div.id}
              onClick={() => handleSelectDivision(div)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: div.color }}
              />
              <Icon className="w-3.5 h-3.5 opacity-80" />
              <span>{div.shortName}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-slate-700 text-slate-200' : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {div.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="h-5 w-px bg-slate-800 mx-1" />

      {/* Prominent Owner 3D Walk Mode Action */}
      <button
        onClick={() => {
          toggleOwnerWalkMode();
          audioSystem.playUiClick(800);
        }}
        className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-md shadow-sky-600/30 transition-all cursor-pointer whitespace-nowrap animate-pulse hover:animate-none"
        title="Walk inside the 3D office like a game with WASD and Mouse Look"
      >
        <Footprints className="w-4 h-4 text-sky-200" />
        <span>Owner Walk Mode (3D)</span>
      </button>

      {/* Boardroom Quick Jump */}
      <button
        onClick={() => {
          setCameraPreset('boardroom');
          audioSystem.playUiClick(700);
        }}
        className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        title="Jump to Grand Boardroom"
      >
        <Maximize2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
