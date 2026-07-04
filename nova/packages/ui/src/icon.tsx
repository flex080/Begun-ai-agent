import { type LucideIcon } from 'lucide-react';
import { cn } from './utils.js';

export type IconName =
  | 'Bot'
  | 'Circle'
  | 'Code'
  | 'Command'
  | 'File'
  | 'Folder'
  | 'Globe'
  | 'Hammer'
  | 'Home'
  | 'Layout'
  | 'List'
  | 'MessageSquare'
  | 'PanelLeft'
  | 'PanelRight'
  | 'Search'
  | 'Settings'
  | 'SquareTerminal'
  | 'Brain'
  | 'Puzzle'
  | 'History'
  | 'Play'
  | 'Square'
  | 'Check'
  | 'X'
  | 'Loader'
  | 'ChevronRight'
  | 'ChevronDown'
  | 'Menu'
  | 'Maximize2'
  | 'Minimize2';

export interface IconProps {
  name: IconName;
  className?: string;
  size?: number;
}

export function Icon({ name, className, size = 16 }: IconProps) {
  return (
    <svg
      className={cn('inline-block', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <use href={`#icon-${name}`} />
    </svg>
  );
}
