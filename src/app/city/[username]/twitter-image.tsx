import { OG_ALT, OG_CONTENT_TYPE, OG_SIZE, renderCityOg } from "@/lib/share/city-og";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return renderCityOg(username);
}
