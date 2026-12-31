import { accessConfigured, hasAccess } from "@/lib/access";
import { redirect } from "next/navigation";
import { login } from "./actions";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await hasAccess()) redirect("/chat");
  const { error } = await searchParams;
  return <main className="login-page"><div className="login-card">
    <div className="overline">EMORA STUDIO</div>
    <h1>Enter your workspace</h1>
    {accessConfigured() ? <form action={login}>
      <p>Enter the workspace access password to continue.</p>
      <label htmlFor="password">Access password</label>
      <input id="password" name="password" type="password" required autoComplete="current-password" />
      {error && <p className="error" role="alert">That password was not accepted.</p>}
      <button className="new-button" type="submit">Continue</button>
    </form> : <p>Workspace access is not configured. Set the studio password and session secret on the server.</p>}
  </div></main>;
}
