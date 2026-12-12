import { APP_NAME } from "@/lib/constants";

export default function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
      <h1 className="text-3xl font-bold">{APP_NAME}</h1>
    </main>
  );
}
