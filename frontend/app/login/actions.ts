"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { passwordMatches, setSession } from "@/lib/access";

export async function login(form: FormData) {
  const password = form.get("password");
  if (typeof password !== "string" || !passwordMatches(password)) redirect("/login?error=1");
  await setSession();
  redirect("/chat");
}

export async function logout() {
  (await cookies()).delete("emora_session");
  redirect("/login");
}
