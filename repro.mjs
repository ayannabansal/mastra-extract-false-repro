// @mastra/rag: `extract: { summary: false }` (or title / questions / keywords: false)
// still runs that extractor. `false` behaves exactly like `true`.
//
// No real request is sent: fetch is replaced with a counter that refuses every call.
import { MDocument } from '@mastra/rag';

process.env.OPENAI_API_KEY = 'sk-not-a-real-key';

let llmCalls = 0;
globalThis.fetch = async () => {
  llmCalls++;
  throw new Error('network disabled in this reproduction');
};

// The library logs each refused model call; keep the output to the result table.
const lines = [];
for (const level of ['log', 'info', 'warn', 'error', 'debug']) console[level] = () => {};

const text = 'Mastra is a TypeScript framework for building AI agents. It includes RAG, evals and workflows.';

const run = async (label, extract) => {
  llmCalls = 0;
  let outcome = 'ok';
  try {
    const doc = MDocument.fromText(text);
    await doc.chunk({ strategy: 'recursive', maxSize: 200, overlap: 0, ...(extract === undefined ? {} : { extract }) });
  } catch (error) {
    outcome = `threw: ${String(error.message).split('\n')[0].slice(0, 60)}`;
  }
  lines.push(`${label.padEnd(34)} LLM calls attempted: ${String(llmCalls).padEnd(3)} ${outcome}`);
};

await run('CONTROL  no extract option', undefined);
await run('CONTROL  extract: {}', {});
await run('CONTROL  summary: true', { summary: true });
for (const key of ['summary', 'title', 'questions', 'keywords']) {
  await run(`BUG      ${key}: false`, { [key]: false });
}

process.stdout.write(lines.join('\n') + '\n');
