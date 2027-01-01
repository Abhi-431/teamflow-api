const base = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" };

export const accessCookieOptions  = { ...base, maxAge: 15 * 60 * 1000 };
export const refreshCookieOptions = { ...base, maxAge: 7 * 24 * 60 * 60 * 1000 };
export const clearCookieOptions   = base;   // no maxAge