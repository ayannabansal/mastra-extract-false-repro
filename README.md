# @mastra/rag: `extract: { summary: false }` still runs the extractor

Reproduction for a bug in `@mastra/rag` 2.8.2.

`ExtractParams` types `title`, `summary`, `questions` and `keywords` as
`<options> | boolean`. Setting one of them to `false` does not turn that
extractor off: it runs with default options, exactly as `true` does, and makes
a model call.

## Run

```
npm install
npm run repro
```

No API key is needed and no request is sent. The script replaces `fetch` with a
counter that refuses every call, so "LLM calls attempted" shows whether an
extractor tried to call a model.

## Output

```
CONTROL  no extract option         LLM calls attempted: 0   ok
CONTROL  extract: {}               LLM calls attempted: 0   ok
CONTROL  summary: true             LLM calls attempted: 1   threw: network disabled in this reproduction
BUG      summary: false            LLM calls attempted: 1   threw: network disabled in this reproduction
BUG      title: false              LLM calls attempted: 1   threw: network disabled in this reproduction
BUG      questions: false          LLM calls attempted: 1   threw: network disabled in this reproduction
BUG      keywords: false           LLM calls attempted: 1   ok
```

Expected for the four `false` rows: 0 calls, like the first two controls.
(`keywords: false` reports `ok` because the keyword extractor catches the
refused call; it still attempted one.)
