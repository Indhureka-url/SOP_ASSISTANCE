import { QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router";

import { Alert, Button, Card, Spinner } from "./components/ui";
import { Layout } from "./components/Layout";
import { AdminPage } from "./features/admin/AdminPage";
import { LoginPage } from "./features/auth/LoginPage";
import { APP_SESSION_KEY } from "./features/auth/session";
import { ChatPage } from "./features/chat/ChatPage";
import { ApiError, checkAppSession } from "./lib/api";
import { createQueryClient } from "./lib/queryClient";

export function AppRoutes() {
  const queryClient = useQueryClient();
  const session = useQuery({
    queryKey: APP_SESSION_KEY,
    queryFn: checkAppSession,
    retry: false,
    refetchOnWindowFocus: true,
  });

  if (session.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label="Checking your sign-in…" />
      </div>
    );
  }

  if (session.error) {
    const message =
      session.error instanceof ApiError
        ? session.error.message
        : "Could not check your sign-in. Please try again.";
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-sm space-y-4 p-6">
          <h1 className="text-xl font-semibold">Unable to connect</h1>
          <Alert tone="error">{message}</Alert>
          <Button onClick={() => void queryClient.invalidateQueries({ queryKey: APP_SESSION_KEY })}>
            Retry
          </Button>
        </Card>
      </main>
    );
  }

  if (!session.data) return <LoginPage />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ChatPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<ChatPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
