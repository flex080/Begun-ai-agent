import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export async function grepSearch(args: {
  pattern: string;
  path?: string;
  include?: string;
}): Promise<{ tool_call_id: string; output: string; error?: string }> {
  try {
    let cmd = `rg --line-number --smart-case --context 2`;
    if (args.include) cmd += ` --type ${args.include}`;
    cmd += ` "${args.pattern.replace(/"/g, '\\"')}"`;
    if (args.path) cmd += ` "${args.path}"`;

    const { stdout, stderr } = await execAsync(cmd, { timeout: 15000 });
    return {
      tool_call_id: '',
      output: stdout || '(no matches found)',
      error: stderr || undefined,
    };
  } catch (err) {
    const error = err as { stderr?: string; message: string };
    if ((error as { code?: number }).code === 1) {
      return { tool_call_id: '', output: '(no matches found)' };
    }
    return {
      tool_call_id: '',
      output: '',
      error: error.message,
    };
  }
}

export async function globSearch(args: {
  pattern: string;
  path?: string;
}): Promise<{ tool_call_id: string; output: string; error?: string }> {
  try {
    const dir = args.path || '.';
    const { stdout } = await execAsync(
      `find "${dir}" -type f -name "${args.pattern}" 2>/dev/null | head -100`,
      { timeout: 10000 }
    );
    return {
      tool_call_id: '',
      output: stdout || '(no files found)',
    };
  } catch (err) {
    return {
      tool_call_id: '',
      output: '',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
