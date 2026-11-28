import type { Employee, Organization, Position } from "./bindings";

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
