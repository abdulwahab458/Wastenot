import { headers } from "next/headers";
import { verifyToken } from "./auth";

interface AuthOptions {
  roles?: Array<"donator" | "receiver">; 
}

export async function getUserFromRequest(options: AuthOptions = {}) {
  const headersList =await headers();
  const authHeader = headersList.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);

  if (!payload) return null;

  // Check role restrictions
  if (options.roles && !options.roles.includes(payload.role)) {
    return null; // not authorized for this role
  }

  return payload; // { id, role, iat, exp }
}
