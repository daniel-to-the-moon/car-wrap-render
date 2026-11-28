import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { PosterScreen } from '@/features/poster/poster-screen';
import { readPosterInput } from '@/features/poster/input';

export default function PosterRoute() {
  const { jobId, input } = useLocalSearchParams<{ jobId: string; input?: string }>();
  const content = useMemo(() => readPosterInput(input), [input]);
  return (
    <PosterScreen
      key={JSON.stringify([jobId, input])}
      content={content}
      showFixture={__DEV__ && jobId === 'demo' && !input}
    />
  );
}
