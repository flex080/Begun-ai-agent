import { exec } from 'node:child_process';
import { writeFile, unlink } from 'node:fs/promises';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const execAsync = promisify(exec);

export async function executeCommand(args: {
  command: string;
  timeout?: number;
  workdir?: string;
}): Promise<{ tool_call_id: string; output: string; error?: string }> {
  try {
    const { stdout, stderr } = await execAsync(args.command, {
      timeout: args.timeout ?? 30000,
      cwd: args.workdir,
      maxBuffer: 10 * 1024 * 1024,
    });
    const output = [stdout, stderr].filter(Boolean).join('\n').trim();
    return {
      tool_call_id: '',
      output: output || '(no output)',
    };
  } catch (err) {
    const error = err as { stderr?: string; stdout?: string; message: string };
    const output = [error.stdout, error.stderr].filter(Boolean).join('\n').trim();
    return {
      tool_call_id: '',
      output: output || error.message,
      error: error.message,
    };
  }
}

export async function executeScript(args: {
  language: 'python' | 'node' | 'bash';
  code: string;
  timeout?: number;
}): Promise<{ tool_call_id: string; output: string; error?: string }> {
  const ext = { python: 'py', node: 'mjs', bash: 'sh' }[args.language];
  const tmpFile = join(tmpdir(), `nova-script-${Date.now()}.${ext}`);
  try {
    await writeFile(tmpFile, args.code);
    const command = {
      python: `python3 "${tmpFile}"`,
      node: `node "${tmpFile}"`,
      bash: `bash "${tmpFile}"`,
    }[args.language];
    return await executeCommand({ command, timeout: args.timeout ?? 30000 });
  } finally {
    await unlink(tmpFile).catch(() => {});
  }
}
