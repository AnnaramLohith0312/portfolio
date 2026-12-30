import "server-only";
import { configuration, createHandler } from "@/features/contact/server";

const submit = createHandler();
const headers = { "Cache-Control": "no-store" };

export function GET() {
  return Response.json({ enabled: Boolean(configuration(process.env)) }, {headers});
}

export async function POST(request: Request) {
  const status = await submit(request, process.env);
  return Response.json({ accepted: status === 200 }, {status, headers});
}
