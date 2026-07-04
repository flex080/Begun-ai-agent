import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { ToolResult } from '@nova/shared';

export async function readFile(args: { path: string }): Promise<ToolResult> {
  try {
    const content = await fs.readFile(args.path, 'utf-8');
    return {
      tool_call_id: '',
      output: content,
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: `Failed to read file: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function writeFile(args: { path: string; content: string }): Promise<ToolResult> {
  try {
    await fs.mkdir(path.dirname(args.path), { recursive: true });
    await fs.writeFile(args.path, args.content, 'utf-8');
    return {
      tool_call_id: '',
      output: `File written: ${args.path}`,
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: `Failed to write file: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function editFile(args: { path: string; oldString: string; newString: string }): Promise<ToolResult> {
  try {
    const content = await fs.readFile(args.path, 'utf-8');
    if (!content.includes(args.oldString)) {
      return {
        tool_call_id: '',
        output: '',
        error: `String not found in file: ${args.path}`,
      };
    }
    const updated = content.replace(args.oldString, args.newString);
    await fs.writeFile(args.path, updated, 'utf-8');
    return {
      tool_call_id: '',
      output: `File updated: ${args.path}`,
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: `Failed to edit file: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function listFiles(args: { path: string }): Promise<ToolResult> {
  try {
    const entries = await fs.readdir(args.path, { withFileTypes: true });
    const output = entries
      .map((e) => `${e.isDirectory() ? '📁' : '📄'} ${e.name}`)
      .join('\n');
    return {
      tool_call_id: '',
      output,
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: `Failed to list directory: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function deleteFile(args: { path: string }): Promise<ToolResult> {
  try {
    await fs.unlink(args.path);
    return {
      tool_call_id: '',
      output: `File deleted: ${args.path}`,
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: `Failed to delete: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
