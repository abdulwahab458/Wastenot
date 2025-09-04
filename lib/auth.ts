import jwt from "jsonwebtoken";

interface JwtPayload {
  id: string;
  role: "donator" | "receiver";
  iat: number;
  exp: number;
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
  } catch (error) {
    return null;
  }
}
