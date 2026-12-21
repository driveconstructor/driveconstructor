// The build of the site, as /version.json: an open page compares it with its
// own build and offers a reload after an update (NewVersionNote).
export const dynamic = "force-static";

export function GET() {
  return Response.json({ build: process.env.build_at });
}
