'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { stagger, fadeInLeft } from '@/lib/motion';

interface Task {
  id: string;
  label: string;
  status: string;
  timestamp?: number;
}

interface TaskTimelineProps {
  tasks: Task[];
}

const statusIcons: Record<string, string> = {
  pending: '○',
  running: '◉',
  completed: '●',
  failed: '✕',
};

const statusColors: Record<string, string> = {
  pending: 'text-muted-foreground',
  running: 'text-blue-400',
  completed: 'text-green-400',
  failed: 'text-red-400',
};

export function TaskTimeline({ tasks }: TaskTimelineProps) {
  if (tasks.length === 0) return null;

  return (
    <motion.div
      className="space-y-0"
      variants={stagger}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence>
        {tasks.map((task, i) => (
          <motion.div
            key={task.id}
            variants={fadeInLeft}
            layout
            exit={{ opacity: 0, x: -20, height: 0 }}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center">
              <motion.div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${statusColors[task.status]} ${
                  task.status === 'running' ? 'border-blue-400 animate-pulse' :
                  task.status === 'completed' ? 'border-green-400' :
                  task.status === 'failed' ? 'border-red-400' :
                  'border-muted-foreground/30'
                }`}
                animate={
                  task.status === 'running'
                    ? { scale: [1, 1.15, 1] }
                    : { scale: 1 }
                }
                transition={
                  task.status === 'running'
                    ? { duration: 1.5, repeat: Infinity }
                    : { duration: 0.3 }
                }
              >
                {statusIcons[task.status]}
              </motion.div>
              {i < tasks.length - 1 && (
                <div className="w-px flex-1 bg-border min-h-[8px]" />
              )}
            </div>
            <div className="pb-4 flex-1 min-w-0">
              <p className={`text-xs ${task.status === 'completed' ? 'text-muted-foreground line-through decoration-muted-foreground/30' : 'text-foreground'}`}>
                {task.label}
              </p>
              {task.timestamp && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {new Date(task.timestamp * 1000).toLocaleTimeString()}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
