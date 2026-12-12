const sameId = (a, b) => String(a) === String(b);

// org Owner/Admin, or the manager of that team
export const canManageTeam = (user, team) =>
  ["Owner", "Admin"].includes(user.role) || sameId(team.managerId, user._id);

// org Owner/Admin/Hr, or anyone who is a member of that team
export const canViewTeam = (user, team) =>
  ["Owner", "Admin", "Hr"].includes(user.role) ||
  team.members.some((id) => sameId(id, user._id));