import jwt, { JwtPayload } from "jsonwebtoken";

/**
 * Checks the backend's access token with its PUBLIC key (ES256). The website can confirm a token
 * is genuine but can't create one: the private key stays on the backend. The algorithm is pinned,
 * so a token signed any other way is rejected.
 */
const publicKey = () => process.env.ACCESS_TOKEN_PUBLIC_KEY?.replace(/\\n/g, "\n")

const verifyAccessToken = (token: string): { success: true; data: JwtPayload } | { success: false } => {
  const key = publicKey()
  if (!token || !key) return { success: false }
  try {
    return { success: true, data: jwt.verify(token, key, { algorithms: ["ES256"] }) as JwtPayload }
  } catch {
    return { success: false }
  }
}

export const jwtUtils = { verifyAccessToken }
