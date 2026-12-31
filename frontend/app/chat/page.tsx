import { Studio } from "@/components/studio";
import { hasAccess } from "@/lib/access";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Chat() {
  if (!(await hasAccess())) redirect("/login");
  return <Studio />;
}
