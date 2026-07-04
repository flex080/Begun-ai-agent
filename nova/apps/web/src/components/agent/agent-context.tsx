'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { AgentState, AgentStatus, TaskStep } from '@nova/shared';

interface AgentContextValue {
  state: AgentState;
  dispatch: (action: any) => void;
}

const defaultState: AgentState = {
  status: 'idle',
  tasks: [],
  conversation_id: '',
  messages: [],
  context: {
    memory_ids: [],
    tools_available: [],
  },
};

const AgentContext = createContext<AgentContextValue>({
  state: defaultState,
  dispatch: () => {},
});

export function AgentProvider({ children }: { children: ReactNode }) {
  return (
    <AgentContext.Provider value={{ state: defaultState, dispatch: () => {} }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  return useContext(AgentContext);
}
