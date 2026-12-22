/**
 * AgentBehaviorSystem.jsx
 * Ambient autonomous behaviors: coffee breaks, paired hallway discussions,
 * return-to-desk. Locomotion is owned by AgentAvatar via targetPosition.
 */
import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useOfficeStore } from '../../store/useOfficeStore.js';

const BEHAVIORS = {
  WORKING: 'WORKING',
  WALKING_TO_COFFEE: 'WALKING_TO_COFFEE',
  WALKING_TO_DISCUSS: 'WALKING_TO_DISCUSS',
  DISCUSSING: 'DISCUSSING',
  AT_COFFEE: 'AT_COFFEE',
  RETURNING_TO_DESK: 'RETURNING_TO_DESK',
  FIRED: 'FIRED',
  LEAVING_OFFICE: 'LEAVING_OFFICE'
};

const LOCATIONS = {
  coffeeStation: [1.5, 0, -3.2],
  meetingRoom: [-2, 0, -8],
  exitDoor: [0, 0, -12.5],
  boardroom: [0, 0, 6]
};

const DISCUSSION_SPOTS = [
  { pos1: [-5, 0, 0], pos2: [-4, 0, 0], rotation1: Math.PI / 2, rotation2: -Math.PI / 2 },
  { pos1: [3, 0, 0], pos2: [4, 0, 0], rotation1: Math.PI / 2, rotation2: -Math.PI / 2 },
  { pos1: [-8, 0, 2], pos2: [-7, 0, 2], rotation1: Math.PI / 2, rotation2: -Math.PI / 2 },
  { pos1: [8, 0, 2], pos2: [9, 0, 2], rotation1: Math.PI / 2, rotation2: -Math.PI / 2 },
  { pos1: [-1, 0, -2], pos2: [0, 0, -2], rotation1: Math.PI / 2, rotation2: -Math.PI / 2 }
];

const occupiedSpots = new Set();

function sendTo(updateAgentData, agentId, target, arriveIntent) {
  updateAgentData(agentId, {
    status: 'WALKING',
    targetPosition: target,
    arriveIntent,
    isDiscussing: false
  });
}

export function useAgentBehavior() {
  return { behavior: BEHAVIORS.WORKING };
}

export function AgentBehaviorSystem() {
  const agents = useOfficeStore((state) => state.agents);
  const updateAgentData = useOfficeStore((state) => state.updateAgentData);
  const addActivityLog = useOfficeStore((state) => state.addActivityLog);
  const firedAgents = useOfficeStore((state) => state.firedAgents);
  const activeWorkflow = useOfficeStore((state) => state.activeWorkflow);

  const agentStates = useRef({});
  const timers = useRef({});
  const tickAccum = useRef(0);

  useEffect(() => {
    agents.forEach((agent) => {
      if (!agentStates.current[agent.id]) {
        agentStates.current[agent.id] = {
          behavior: BEHAVIORS.WORKING,
          discussPartner: null,
          spotIdx: -1,
          coffeeTime: 0,
          discussionTime: 0,
          nextAt: 18 + Math.random() * 35
        };
        timers.current[agent.id] = 0;
      }
    });
  }, [agents]);

  // React to firing: release discussion spot, command the fired agent to walk out
  useEffect(() => {
    firedAgents.forEach((agentId) => {
      const st = agentStates.current[agentId];
      if (!st || st.behavior === BEHAVIORS.LEAVING_OFFICE || st.behavior === BEHAVIORS.FIRED) return;
      if (st.spotIdx >= 0) occupiedSpots.delete(st.spotIdx);
      st.discussPartner = null;
      st.spotIdx = -1;
      st.behavior = BEHAVIORS.LEAVING_OFFICE;
      timers.current[agentId] = 0;
      updateAgentData(agentId, {
        status: 'WALKING',
        statusMessage: 'Terminated — leaving office',
        targetPosition: LOCATIONS.exitDoor,
        arriveIntent: {
          status: 'IDLE',
          statusMessage: 'Terminated — left the office'
        },
        isDiscussing: false
      });
    });
  }, [firedAgents, updateAgentData]);

  useFrame((_, delta) => {
    // Pause ambient life while orchestrator scenarios run
    if (activeWorkflow && activeWorkflow.status === 'RUNNING') return;

    tickAccum.current += delta;
    // Logic at ~8 Hz — avoid thrashing React every frame
    if (tickAccum.current < 0.12) return;
    const step = tickAccum.current;
    tickAccum.current = 0;

    const busyIds = new Set();
    Object.values(agentStates.current).forEach((s) => {
      if (
        s.behavior !== BEHAVIORS.WORKING &&
        s.behavior !== BEHAVIORS.FIRED
      ) {
        if (s.discussPartner) busyIds.add(s.discussPartner);
      }
    });

    agents.forEach((agent) => {
      if (!agentStates.current[agent.id]) return;
      if (firedAgents.includes(agent.id)) return;

      const st = agentStates.current[agent.id];
      timers.current[agent.id] = (timers.current[agent.id] || 0) + step;

      const isStillWalking = agent.status === 'WALKING' || !!agent.targetPosition;

      if (st.behavior === BEHAVIORS.FIRED) return;

      switch (st.behavior) {
        case BEHAVIORS.WORKING: {
          if (busyIds.has(agent.id)) break;
          if (timers.current[agent.id] < st.nextAt) break;
          timers.current[agent.id] = 0;

          const roll = Math.random();
          if (roll < 0.32) {
            st.behavior = BEHAVIORS.WALKING_TO_COFFEE;
            st.coffeeTime = 6 + Math.random() * 8;
            sendTo(updateAgentData, agent.id, LOCATIONS.coffeeStation, {
              status: 'IDLE',
              statusMessage: 'Coffee break at the café'
            });
          } else if (roll < 0.62) {
            const available = agents.filter(
              (a) =>
                a.id !== agent.id &&
                !firedAgents.includes(a.id) &&
                !busyIds.has(a.id) &&
                agentStates.current[a.id]?.behavior === BEHAVIORS.WORKING &&
                a.status !== 'WALKING' &&
                !a.targetPosition
            );
            if (available.length === 0) {
              st.nextAt = 12 + Math.random() * 20;
              break;
            }

            let spotIdx = DISCUSSION_SPOTS.findIndex((_, i) => !occupiedSpots.has(i));
            if (spotIdx < 0) {
              st.nextAt = 15 + Math.random() * 25;
              break;
            }

            const partner = available[Math.floor(Math.random() * available.length)];
            const spot = DISCUSSION_SPOTS[spotIdx];
            occupiedSpots.add(spotIdx);

            st.behavior = BEHAVIORS.WALKING_TO_DISCUSS;
            st.discussPartner = partner.id;
            st.spotIdx = spotIdx;
            st.discussionTime = 10 + Math.random() * 14;

            const partnerState = agentStates.current[partner.id];
            if (partnerState) {
              partnerState.behavior = BEHAVIORS.WALKING_TO_DISCUSS;
              partnerState.discussPartner = agent.id;
              partnerState.spotIdx = spotIdx;
              partnerState.discussionTime = st.discussionTime;
              busyIds.add(partner.id);
            }

            st.discussRole = 'a';
            if (partnerState) partnerState.discussRole = 'b';

            sendTo(updateAgentData, agent.id, spot.pos1, {
              status: 'COLLABORATING',
              statusMessage: `Syncing with ${partner.name}`,
              isDiscussing: true,
              rotation: spot.rotation1
            });

            sendTo(updateAgentData, partner.id, spot.pos2, {
              status: 'COLLABORATING',
              statusMessage: `Syncing with ${agent.name}`,
              isDiscussing: true,
              rotation: spot.rotation2
            });

            addActivityLog({
              id: `discuss-${Date.now()}`,
              timestamp: new Date().toISOString(),
              agentId: agent.id,
              agentName: agent.name,
              type: 'INFO',
              message: `${agent.name} ↔ ${partner.name} hallway sync`,
              detail: 'Impromptu collaboration near the corridor'
            });
          } else {
            st.nextAt = 20 + Math.random() * 40;
          }
          break;
        }

        case BEHAVIORS.WALKING_TO_COFFEE: {
          if (!isStillWalking && agent.status === 'IDLE') {
            st.behavior = BEHAVIORS.AT_COFFEE;
            timers.current[agent.id] = 0;
          }
          break;
        }

        case BEHAVIORS.WALKING_TO_DISCUSS: {
          if (!isStillWalking && (agent.status === 'COLLABORATING' || agent.isDiscussing)) {
            st.behavior = BEHAVIORS.DISCUSSING;
            timers.current[agent.id] = 0;
            updateAgentData(agent.id, {
              isDiscussing: true,
              status: 'COLLABORATING'
            });
          }
          break;
        }

        case BEHAVIORS.AT_COFFEE: {
          if (timers.current[agent.id] > st.coffeeTime) {
            st.behavior = BEHAVIORS.RETURNING_TO_DESK;
            timers.current[agent.id] = 0;
            sendTo(updateAgentData, agent.id, agent.homePosition, {
              status: 'WORKING',
              statusMessage: 'Back at desk'
            });
          }
          break;
        }

        case BEHAVIORS.DISCUSSING: {
          if (timers.current[agent.id] > st.discussionTime) {
            if (st.spotIdx >= 0) occupiedSpots.delete(st.spotIdx);
            const partnerId = st.discussPartner;
            st.behavior = BEHAVIORS.RETURNING_TO_DESK;
            st.discussPartner = null;
            st.spotIdx = -1;
            timers.current[agent.id] = 0;

            sendTo(updateAgentData, agent.id, agent.homePosition, {
              status: 'WORKING',
              statusMessage: 'Back at desk'
            });

            if (partnerId && agentStates.current[partnerId]) {
              const ps = agentStates.current[partnerId];
              if (ps.behavior === BEHAVIORS.DISCUSSING || ps.behavior === BEHAVIORS.WALKING_TO_DISCUSS) {
                if (ps.spotIdx >= 0) occupiedSpots.delete(ps.spotIdx);
                ps.behavior = BEHAVIORS.RETURNING_TO_DESK;
                ps.discussPartner = null;
                ps.spotIdx = -1;
                timers.current[partnerId] = 0;
                const partner = agents.find((a) => a.id === partnerId);
                if (partner) {
                  sendTo(updateAgentData, partnerId, partner.homePosition, {
                    status: 'WORKING',
                    statusMessage: 'Back at desk'
                  });
                }
              }
            }
          }
          break;
        }

        case BEHAVIORS.RETURNING_TO_DESK: {
          if (!isStillWalking && agent.status === 'WORKING') {
            st.behavior = BEHAVIORS.WORKING;
            st.nextAt = 18 + Math.random() * 40;
            timers.current[agent.id] = 0;
            updateAgentData(agent.id, { isDiscussing: false });
          }
          break;
        }

        case BEHAVIORS.LEAVING_OFFICE: {
          if (!isStillWalking) {
            st.behavior = BEHAVIORS.FIRED;
            updateAgentData(agent.id, {
              status: 'IDLE',
              statusMessage: 'Terminated — left the office'
            });
            addActivityLog({
              id: `left-${agent.id}-${Date.now()}`,
              timestamp: new Date().toISOString(),
              agentId: agent.id,
              agentName: agent.name,
              type: 'INFO',
              message: `${agent.name} has left the office`,
              detail: `Agent ${agent.callsign} completed their exit walk.`
            });
          }
          break;
        }

        default:
          break;
      }
    });
  });

  return null;
}

export function fireEmployee(agentId, store) {
  const agent = store.getState().agents.find((a) => a.id === agentId);
  if (!agent) return;

  // Record the firing; AgentBehaviorSystem owns the exit walk & arrival state
  store.getState().fireAgent(agentId);

  store.getState().addActivityLog({
    id: `fire-${Date.now()}`,
    timestamp: new Date().toISOString(),
    agentId,
    agentName: agent.name,
    type: 'WARNING',
    message: `${agent.name} has been terminated by management`,
    detail: `Agent ${agent.callsign} was fired. They are leaving the office.`
  });
}

export function getAgentBehaviorState() {
  return BEHAVIORS.WORKING;
}
