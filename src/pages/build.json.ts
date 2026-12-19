import { BUILD_TIME, BUILD_TIME_TEXT } from "../consts";

export function GET() {
  return Response.json({ date: BUILD_TIME.toISOString(), text: BUILD_TIME_TEXT });
}
