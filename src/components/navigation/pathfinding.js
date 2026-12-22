/**
 * Enterprise Office Waypoint Graph & A* Pathfinding
 * Connects 16 workstations, Boardroom seats, Server Room, and Cafe Lounge.
 */

export const OFFICE_WAYPOINTS = [
  // Central Atrium / Crossways
  { id: 'wp-center', pos: [0, 0, 0], neighbors: ['wp-c-n', 'wp-c-s', 'wp-c-w', 'wp-c-e', 'wp-boardroom-enter'] },
  { id: 'wp-c-n', pos: [0, 0, -3.0], neighbors: ['wp-center', 'wp-cafe', 'wp-it-hub', 'wp-creative-hub'] },
  { id: 'wp-c-s', pos: [0, 0, 3.0], neighbors: ['wp-center', 'wp-boardroom-enter', 'wp-w-s', 'wp-e-s'] },
  { id: 'wp-c-w', pos: [-4.0, 0, 0], neighbors: ['wp-center', 'wp-it-corridor', 'wp-exec-corridor'] },
  { id: 'wp-c-e', pos: [4.0, 0, 0], neighbors: ['wp-center', 'wp-creative-corridor', 'wp-finance-corridor'] },

  // IT & Engineering Wing (North-West)
  { id: 'wp-it-hub', pos: [-5.0, 0, -3.0], neighbors: ['wp-c-n', 'wp-it-corridor', 'wp-it-1', 'wp-it-2'] },
  { id: 'wp-it-corridor', pos: [-8.0, 0, -3.0], neighbors: ['wp-it-hub', 'wp-c-w', 'wp-it-3', 'wp-it-4', 'wp-it-deep'] },
  { id: 'wp-it-deep', pos: [-12.0, 0, -3.0], neighbors: ['wp-it-corridor', 'desk-fe', 'desk-be'] },
  { id: 'wp-it-1', pos: [-3.5, 0, -4.5], neighbors: ['wp-it-hub', 'desk-qa'] },
  { id: 'wp-it-2', pos: [-6.5, 0, -4.5], neighbors: ['wp-it-hub', 'desk-devops'] },
  { id: 'wp-it-3', pos: [-9.5, 0, -4.5], neighbors: ['wp-it-corridor', 'desk-be'] },
  { id: 'wp-it-4', pos: [-12.5, 0, -4.5], neighbors: ['wp-it-deep', 'desk-fe'] },
  { id: 'wp-ai-desk', pos: [-7.5, 0, 1.5], neighbors: ['wp-c-w', 'desk-ai'] },

  // Executive Suite & PMO (South-West) — private CEO/CTO offices + open PM
  { id: 'wp-exec-corridor', pos: [-8.0, 0, 4.5], neighbors: ['wp-c-w', 'wp-w-s', 'wp-exec-deep', 'desk-hr', 'wp-ceo-door', 'wp-cto-door'] },
  { id: 'wp-exec-deep', pos: [-12.0, 0, 4.5], neighbors: ['wp-exec-corridor', 'desk-pm', 'wp-ceo-door', 'wp-cto-door'] },
  { id: 'wp-ceo-door', pos: [-11.5, 0, 7.5], neighbors: ['wp-exec-corridor', 'wp-exec-deep', 'desk-ceo'] },
  { id: 'wp-cto-door', pos: [-11.5, 0, 3.5], neighbors: ['wp-exec-corridor', 'wp-exec-deep', 'desk-cto'] },
  { id: 'wp-w-s', pos: [-5.0, 0, 3.5], neighbors: ['wp-c-s', 'wp-exec-corridor', 'desk-pm', 'desk-hr'] },
  { id: 'wp-meeting', pos: [-2.0, 0, -8.0], neighbors: ['wp-c-n', 'wp-cafe'] },

  // Creative Studio & Marketing (North-East)
  { id: 'wp-creative-hub', pos: [4.0, 0, -3.0], neighbors: ['wp-c-n', 'wp-creative-corridor', 'desk-uiux', 'desk-copy'] },
  { id: 'wp-creative-corridor', pos: [7.0, 0, -3.0], neighbors: ['wp-creative-hub', 'wp-c-e', 'desk-growth', 'wp-server-gate'] },

  // Server Room & Security Vault (Far North-East)
  { id: 'wp-server-gate', pos: [8.5, 0, -3.0], neighbors: ['wp-creative-corridor', 'wp-server-vault'] },
  { id: 'wp-server-vault', pos: [10.5, 0, -5.0], neighbors: ['wp-server-gate', 'desk-sec'] },

  // Finance & Accounting Wing (South-East)
  { id: 'wp-finance-corridor', pos: [8.0, 0, 4.5], neighbors: ['wp-c-e', 'wp-e-s', 'wp-finance-deep'] },
  { id: 'wp-finance-deep', pos: [12.0, 0, 4.5], neighbors: ['wp-finance-corridor', 'desk-biz', 'desk-acc', 'desk-fin'] },
  { id: 'wp-e-s', pos: [5.0, 0, 3.5], neighbors: ['wp-c-s', 'wp-finance-corridor'] },

  // Boardroom (Center-South)
  { id: 'wp-boardroom-enter', pos: [0, 0, 2.5], neighbors: ['wp-center', 'wp-c-s', 'wp-boardroom-center'] },
  { id: 'wp-boardroom-center', pos: [0, 0, 5.5], neighbors: ['wp-boardroom-enter', 'bseat-1', 'bseat-5', 'bseat-head-n'] },

  // Cafe / Lounge (Center-North)
  { id: 'wp-cafe', pos: [0, 0, -5.5], neighbors: ['wp-c-n', 'wp-meeting', 'wp-exit'] },
  { id: 'wp-exit', pos: [0, 0, -12.0], neighbors: ['wp-cafe'] },

  // Workstation Approach Coordinates (CEO/CTO chairs inside private offices)
  { id: 'desk-ceo', pos: [-11.5, 0, 9.7], neighbors: ['wp-ceo-door'] },
  { id: 'desk-cto', pos: [-11.5, 0, 2.3], neighbors: ['wp-cto-door'] },
  { id: 'desk-pm', pos: [-7.5, 0, 6.7], neighbors: ['wp-exec-corridor', 'wp-w-s'] },
  { id: 'desk-hr', pos: [-4.5, 0, 2.7], neighbors: ['wp-w-s'] },
  { id: 'desk-ai', pos: [-7.5, 0, 2.7], neighbors: ['wp-ai-desk'] },
  { id: 'desk-fe', pos: [-12.5, 0, -5.2], neighbors: ['wp-it-4', 'wp-it-deep'] },
  { id: 'desk-be', pos: [-9.5, 0, -5.2], neighbors: ['wp-it-3', 'wp-it-corridor'] },
  { id: 'desk-devops', pos: [-6.5, 0, -5.2], neighbors: ['wp-it-2', 'wp-it-hub'] },
  { id: 'desk-qa', pos: [-3.5, 0, -5.2], neighbors: ['wp-it-1', 'wp-it-hub'] },
  { id: 'desk-uiux', pos: [3.5, 0, -5.2], neighbors: ['wp-creative-hub'] },
  { id: 'desk-copy', pos: [5.5, 0, -5.2], neighbors: ['wp-creative-hub'] },
  { id: 'desk-growth', pos: [7.5, 0, -2.2], neighbors: ['wp-creative-corridor'] },
  { id: 'desk-sec', pos: [10.5, 0, -6.2], neighbors: ['wp-server-vault'] },
  { id: 'desk-biz', pos: [8.5, 0, 6.7], neighbors: ['wp-finance-corridor'] },
  { id: 'desk-acc', pos: [11.5, 0, 6.7], neighbors: ['wp-finance-deep'] },
  { id: 'desk-fin', pos: [14.5, 0, 6.7], neighbors: ['wp-finance-deep'] },

  // Boardroom Seats
  { id: 'bseat-head-n', pos: [0, 0, 3.5], neighbors: ['wp-boardroom-center'] },
  { id: 'bseat-1', pos: [-2.5, 0, 5.5], neighbors: ['wp-boardroom-center'] },
  { id: 'bseat-5', pos: [2.5, 0, 5.5], neighbors: ['wp-boardroom-center'] }
];

function distSq(a, b) {
  const dx = a[0] - b[0];
  const dz = a[2] - b[2];
  return dx * dx + dz * dz;
}

function findClosestWaypoint(pos) {
  let closest = OFFICE_WAYPOINTS[0];
  let minD = Infinity;

  for (const wp of OFFICE_WAYPOINTS) {
    const d = distSq(pos, wp.pos);
    if (d < minD) {
      minD = d;
      closest = wp;
    }
  }
  return closest;
}

export function findPath(startPos, endPos) {
  if (distSq(startPos, endPos) < 0.25) {
    return [startPos, endPos];
  }

  const startWp = findClosestWaypoint(startPos);
  const endWp = findClosestWaypoint(endPos);

  if (startWp.id === endWp.id) {
    return [startPos, startWp.pos, endPos];
  }

  const wpMap = new Map();
  OFFICE_WAYPOINTS.forEach(wp => wpMap.set(wp.id, wp));

  const openSet = new Set([startWp.id]);
  const cameFrom = new Map();

  const gScore = new Map();
  OFFICE_WAYPOINTS.forEach(wp => gScore.set(wp.id, Infinity));
  gScore.set(startWp.id, 0);

  const fScore = new Map();
  OFFICE_WAYPOINTS.forEach(wp => fScore.set(wp.id, Infinity));
  fScore.set(startWp.id, Math.sqrt(distSq(startWp.pos, endWp.pos)));

  while (openSet.size > 0) {
    let currentId = null;
    let lowestF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id);
      if (f < lowestF) {
        lowestF = f;
        currentId = id;
      }
    }

    if (currentId === endWp.id) {
      const path = [endPos];
      let curr = currentId;
      while (cameFrom.has(curr)) {
        const wp = wpMap.get(curr);
        path.unshift(wp.pos);
        curr = cameFrom.get(curr);
      }
      path.unshift(startWp.pos);
      path.unshift(startPos);
      return path;
    }

    openSet.delete(currentId);
    const currentWp = wpMap.get(currentId);
    if (!currentWp) continue;

    for (const neighborId of currentWp.neighbors) {
      const neighborWp = wpMap.get(neighborId);
      if (!neighborWp) continue;

      const tentativeG = gScore.get(currentId) + Math.sqrt(distSq(currentWp.pos, neighborWp.pos));

      if (tentativeG < gScore.get(neighborId)) {
        cameFrom.set(neighborId, currentId);
        gScore.set(neighborId, tentativeG);
        fScore.set(neighborId, tentativeG + Math.sqrt(distSq(neighborWp.pos, endWp.pos)));
        openSet.add(neighborId);
      }
    }
  }

  return [startPos, startWp.pos, endWp.pos, endPos];
}
