"use client";

import { useMe } from "@/features/debug/useMe";

export default function ApiTestPage() {
  const { data, isLoading, error } = useMe();

  if (isLoading) return <div className="p-4">Loading...</div>;
  if (error)
    return (
      <div className="p-4 text-red-600">Error: {(error as Error).message}</div>
    );

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-2">Tes API /auth/me</h1>
      <pre className="text-sm bg-slate-100 p-2 rounded text-black">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}
