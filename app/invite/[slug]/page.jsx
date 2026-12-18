import { notFound } from "next/navigation";
import { live } from "../../store";
import Invitation from "../../Invitation";
import { cache } from "react";
import { headers } from "next/headers";
const get = cache(live);
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const row = await get(slug);
  if (!row) return { title: "Invitation unavailable" };
  const h = await headers(),
    f = row.fields;
  const title = f.name1 + (row.template === "gu" ? " અને " : " & ") + f.name2;
  const origin =
    (h.get("x-forwarded-proto") === "https" ? "https" : "http") +
    "://" +
    h.get("host");
  return {
    title,
    description: f.venue + ", " + f.city,
    robots: { index: false, follow: false },
    openGraph: { title, images: [origin + f.photo0] },
  };
}
export default async function Invite({ params }) {
  const { slug } = await params;
  const data = await get(slug);
  if (!data) notFound();
  return <Invitation {...data} slug={slug} />;
}
