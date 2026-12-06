'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { TopicRequirements } from '@/lib/progress/xp';

interface TopicContextValue {
  topicId: string;
  requirements: TopicRequirements;
}

const TopicContext = createContext<TopicContextValue>({
  topicId: '0.0',
  requirements: { gameIds: [], questionIds: [] },
});

export function TopicProvider({
  topicId,
  gameIds,
  questionIds,
  children,
}: {
  topicId: string;
  gameIds: readonly string[];
  questionIds: readonly string[];
  children: ReactNode;
}) {
  return (
    <TopicContext.Provider value={{ topicId, requirements: { gameIds, questionIds } }}>
      {children}
    </TopicContext.Provider>
  );
}

export function useTopicContext(): TopicContextValue {
  return useContext(TopicContext);
}

