import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createResumeServer } from '../src/server.js';
import { JOB_POST, STRONG_RESUME } from './fixtures/resumes.js';

let client: Client;

beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createResumeServer().connect(serverTransport);
  client = new Client({ name: 'test-client', version: '1.0.0' });
  await client.connect(clientTransport);
});

afterAll(async () => {
  await client.close();
});

function textOf(result: Awaited<ReturnType<Client['callTool']>>): string {
  const content = result.content as Array<{ type: string; text?: string }>;
  return content.map((c) => c.text ?? '').join('');
}

describe('mcp-resume over the MCP protocol', () => {
  it('lists its 5 tools with input schemas', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ['extract_keywords', 'generate_ats_resume', 'optimize_for_job', 'parse_resume', 'score_ats'],
    );
    for (const tool of tools) {
      expect(tool.description?.length).toBeGreaterThan(10);
      expect(tool.inputSchema.type).toBe('object');
    }
  });

  it('extract_keywords returns a JSON keyword analysis', async () => {
    const result = await client.callTool({
      name: 'extract_keywords',
      arguments: { job_description: JOB_POST },
    });
    expect(result.isError).toBeFalsy();
    const analysis = JSON.parse(textOf(result));
    expect(analysis.required_skills).toContain('TypeScript');
    expect(analysis.nice_to_have).toContain('Kubernetes');
  });

  it('generate_ats_resume reports bad JSON as a tool error instead of crashing', async () => {
    const result = await client.callTool({
      name: 'generate_ats_resume',
      arguments: { resume_data: '{not json' },
    });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Invalid resume data JSON/);
  });

  it('optimize_for_job scores a matching resume and lists missing keywords', async () => {
    const result = await client.callTool({
      name: 'optimize_for_job',
      arguments: { resume_data: JSON.stringify(STRONG_RESUME), job_description: JOB_POST },
    });
    expect(result.isError).toBeFalsy();
    const report = JSON.parse(textOf(result));
    expect(report.fitScore).toBeGreaterThanOrEqual(0);
    expect(report.fitScore).toBeLessThanOrEqual(100);
    expect(report.matchedKeywords).toEqual(expect.arrayContaining(['React', 'TypeScript']));
    expect(report.missingKeywords).toContain('Rust');
  });
});
