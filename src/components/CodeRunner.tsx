import { lazy, Suspense } from 'react';
import type { TryItRunnerProps } from './TryItRunner';

// Keep the TypeScript transformer out of the initial reading experience.
const Runner = lazy(() => import('./TryItRunner').then(module => ({ default: module.TryItRunner })));

export function CodeRunner(props: TryItRunnerProps) {
  return (
    <Suspense fallback={<p role="status">কোড এডিটর খুলছে…</p>}>
      <Runner {...props} />
    </Suspense>
  );
}
