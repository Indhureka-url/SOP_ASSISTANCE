import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LogIn } from "lucide-react";
import { useState } from "react";

import { Alert, Button, Card } from "../../components/ui";
import { ApiError, loginApp } from "../../lib/api";
import { APP_SESSION_KEY } from "./session";

export function LoginPage() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: () => loginApp(email, password),
    onSuccess: () => {
      setPassword("");
      queryClient.setQueryData(APP_SESSION_KEY, true);
    },
  });

  const error =
    mutation.error instanceof ApiError ? mutation.error.message : mutation.error ? "Sign in failed." : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <Card className="w-full max-w-sm p-6">
        <div className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-100 dark:ring-brand-500/30">
          <LogIn className="size-5" aria-hidden />
        </div>
        <h1 className="mt-4 text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Sign in to SOP AI Assistance to continue.
        </p>

        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (email.trim() && password) mutation.mutate();
          }}
        >
          <div>
            <label htmlFor="login-email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              autoFocus
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                mutation.reset();
              }}
              className="mt-1.5 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                mutation.reset();
              }}
              className="mt-1.5 block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          {error && <Alert tone="error">{error}</Alert>}
          <Button
            type="submit"
            className="w-full"
            loading={mutation.isPending}
            disabled={!email.trim() || !password}
          >
            Sign in
          </Button>
        </form>
      </Card>
    </main>
  );
}
