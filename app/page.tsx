import { Suspense } from "react";
import { Desktop } from "./components/Desktop";
import { Panel } from "./components/Panel";

export default function HomePage() {
  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Desktop />
      <Suspense fallback={null}>
        <Panel />
      </Suspense>
    </main>
  );
}