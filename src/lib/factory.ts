import type { Employee, Organization, Position, Roster, Shift } from "./bindings";

export function newOrganization(name: string): Organization {
  return {
    id: crypto.randomUUID(),
    name,
    positions: [],
    employees: [],
    shifts: [],
    roster_templates: [],
    rosters: [],
  };
}

export function newPosition(name: string): Position {
  return {
    id: crypto.randomUUID(),
    name
  }
}

export function newEmployee(name: string, position_id: string): Employee {
  return {
    id: crypto.randomUUID(),
    name,
    position_id
  }
};

function getDuration(start: string, end: string): number {
  {
    if (!start || !end) return 0;

    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
        return hours * 60 + minutes;
    };

    let diff = toMinutes(end) - toMinutes(start);

    // Handle overnight shifts
    if (diff < 0) diff += 1440;
    return diff / 60;
  }
}

export function newShift(name: string, start: string, end: string): Shift {
  return {
    id: crypto.randomUUID(),
    name,
    start,
    end,
    duration: getDuration(start, end)
  }
};

export function newRoster(name: string, position_id: string, start: string, end: string): Roster {
  let now = new Date();
  return {
  	id: crypto.randomUUID(),
  	name,
  	position_id,
  	start,
  	end,
  	created_at: now.toISOString(),
  	updated_at: now.toISOString(),
  	assignments: [],
  };
}
