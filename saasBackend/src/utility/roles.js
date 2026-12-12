export const ROLES = ["Owner", "Admin", "Hr", "Manager", "Employee"];

export const ROLE_RANK = {
  Owner: 4,
  Admin: 3,
  Hr: 2,
  Manager: 2,
  Employee: 1,
};

// who can assign which roles
export const CAN_ASSIGN = {
  Owner: ["Admin", "Hr", "Manager", "Employee"],
  Admin: ["Manager", "Employee"],
  Hr: [],
  Manager: [],
  Employee: [],
};