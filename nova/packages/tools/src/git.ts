import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export async function gitCommand(args: {
  command: string;
  workdir?: string;
}): Promise<{ tool_call_id: string; output: string; error?: string }> {
  try {
    const { stdout, stderr } = await execAsync(`git ${args.command}`, {
      cwd: args.workdir,
      timeout: 30000,
    });
    return {
      tool_call_id: '',
      output: stdout.trim(),
      error: stderr.trim() || undefined,
    };
  } catch (err) {
    const error = err as { stderr?: string; message: string };
    return {
      tool_call_id: '',
      output: error.stderr || '',
      error: error.message,
    };
  }
}

export async function gitStatus(args: { workdir?: string }): Promise<{ tool_call_id: string; output: string; error?: string }> {
  return gitCommand({ command: 'status', workdir: args.workdir });
}

export async function gitDiff(args: { workdir?: string; staged?: boolean }): Promise<{ tool_call_id: string; output: string; error?: string }> {
  const cmd = args.staged ? 'diff --cached' : 'diff';
  return gitCommand({ command: cmd, workdir: args.workdir });
}

export async function gitLog(args: { workdir?: string; count?: number }): Promise<{ tool_call_id: string; output: string; error?: string }> {
  const n = args.count ?? 10;
  return gitCommand({ command: `log --oneline -${n}`, workdir: args.workdir });
}
