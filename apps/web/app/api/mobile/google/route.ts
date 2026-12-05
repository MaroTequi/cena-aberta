import { googleLogin } from "../../../../lib/auth";
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ clientId: googleLogin ? process.env.GOOGLE_CLIENT_ID : null });
}
