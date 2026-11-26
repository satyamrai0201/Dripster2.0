import { createRemoteJWKSet, jwtVerify } from "jose";

const firebaseSigningKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export type FirebaseIdentity = {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
  role?: string;
};

export async function verifyFirebaseIdToken(token: string): Promise<FirebaseIdentity> {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("FIREBASE_PROJECT_ID must be configured on the server.");
  }

  const { payload } = await jwtVerify(token, firebaseSigningKeys, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  if (typeof payload.sub !== "string" || payload.sub.length === 0) {
    throw new Error("Firebase token is missing a user ID.");
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    name: typeof payload.name === "string" ? payload.name : undefined,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
    role: typeof payload.role === "string" ? payload.role : undefined,
  };
}
