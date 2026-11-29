import { Suspense } from "react";
import Builder from "@/components/Builder";
import RequireAuth from "@/components/RequireAuth";

export default function BuilderPage() {
  return (
    <RequireAuth>
      <Suspense>
        <Builder />
      </Suspense>
    </RequireAuth>
  );
}
