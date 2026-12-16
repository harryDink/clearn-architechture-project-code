import { Blocks } from 'lucide-react';
import { Button } from '@/shared/ui/button';

export function HomeScreen() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
        <Blocks aria-hidden="true" size={24} />
      </div>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
        Project Foundation
      </h1>
      <p className="max-w-xl text-lg text-slate-600">
        The frontend and backend are ready for feature development.
      </p>
      <div>
        <Button type="button">Foundation ready</Button>
      </div>
    </main>
  );
}
