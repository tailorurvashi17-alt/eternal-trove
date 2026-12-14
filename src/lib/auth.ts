import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = new TextEncoder().encode(process.env.SESSION_SECRET || "development-only-change-this-secret");
export async function createSession(adminId:string) {
  const token=await new SignJWT({adminId,role:"admin"}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("8h").sign(key);
  (await cookies()).set("et_admin",token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:8*60*60});
}
export async function getAdmin() {
  const token=(await cookies()).get("et_admin")?.value;
  if(!token) return null;
  try { const {payload}=await jwtVerify(token,key); return payload.role==="admin" ? String(payload.adminId) : null; } catch { return null; }
}
export async function clearSession(){(await cookies()).delete("et_admin");}
