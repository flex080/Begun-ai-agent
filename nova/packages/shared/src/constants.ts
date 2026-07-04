export const APP_NAME = 'BEGUN';
export const APP_VERSION = '0.1.0-alpha';
export const APP_DESCRIPTION = 'Autonomous AI Workspace Powered by Grok';

export const DEFAULT_API_CONFIG = {
  host: 'localhost',
  port: 8000,
  cors_origins: ['http://localhost:3000'],
};

export const TOOL_DEFINITIONS = {
  read_file: {
    name: 'read_file',
    description: 'Read the contents of a file',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the file' },
      },
      required: ['path'],
    },
  },
  write_file: {
    name: 'write_file',
    description: 'Write content to a file',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the file' },
        content: { type: 'string', description: 'Content to write' },
      },
      required: ['path', 'content'],
    },
  },
  execute_command: {
    name: 'execute_command',
    description: 'Execute a terminal command',
    parameters: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Command to execute' },
        timeout: { type: 'number', description: 'Timeout in ms' },
      },
      required: ['command'],
    },
  },
  search_files: {
    name: 'search_files',
    description: 'Search files using regex patterns',
    parameters: {
      type: 'object',
      properties: {
        pattern: { type: 'string', description: 'Regex pattern' },
        path: { type: 'string', description: 'Directory to search' },
      },
      required: ['pattern'],
    },
  },
  browser_action: {
    name: 'browser_action',
    description: 'Perform a browser action',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', description: 'Browser action to perform' },
        url: { type: 'string', description: 'URL for navigation' },
        selector: { type: 'string', description: 'CSS selector' },
        value: { type: 'string', description: 'Value to type or select' },
      },
      required: ['action'],
    },
  },
} as const;

export const SUPPORTED_LANGUAGES = [
  'cpp', 'python', 'java', 'javascript', 'typescript',
  'go', 'rust', 'php', 'kotlin', 'swift',
] as const;
