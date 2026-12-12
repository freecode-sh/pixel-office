// Browser adaptation of Pixel Agents by Pablo De Lucca, MIT.
// See LICENSE.pixel-agents and README.md for the upstream revision and changes.

// Adapted from webview-ui/src/office/engine/blink.ts and webview-ui/src/constants.ts
function blinkGap(focused) {
  const wait = -Math.log(1 - Math.random()) * 3.5
  const gap = Math.min(1.5 + wait, 11)
  return focused ? gap * 1.5 : gap
}

function startBlink() {
  return { blinkIn: Math.random() * blinkGap(false), blinkShut: 0 }
}

function tickBlink(b, dt, focused) {
  if (b.blinkShut > 0) {
    b.blinkShut = Math.max(0, b.blinkShut - dt)
    return b.blinkShut > 0
  }
  b.blinkIn -= dt
  if (b.blinkIn > 0) return false
  b.blinkShut = 0.1 + Math.random() * 0.07
  b.blinkIn = Math.random() < 0.15 ? 0.15 + Math.random() * 0.15 : blinkGap(focused)
  return true
}

// Adapted from server/src/providers/hook/claude/claude.ts.
// Keep just file basenames. Never include shell commands or message contents.
function formatToolStatus(toolName, input) {
  const file =
    typeof input?.file_path === 'string'
      ? input.file_path.split(/[\\/]/).pop().slice(0, 60)
      : 'file'
  switch (toolName) {
    case 'Read':
      return 'Reading ' + file
    case 'Edit':
      return 'Editing ' + file
    case 'Write':
      return 'Writing ' + file
    case 'Bash':
      return 'Running a command'
    case 'Glob':
      return 'Searching files'
    case 'Grep':
      return 'Searching code'
    case 'WebFetch':
      return 'Fetching web content'
    case 'WebSearch':
      return 'Searching the web'
    case 'Task':
    case 'Agent':
      return 'Running subtask'
    case 'AskUserQuestion':
      return 'Waiting for your answer'
    case 'EnterPlanMode':
      return 'Planning'
    case 'NotebookEdit':
      return 'Editing notebook'
    case 'TeamCreate':
      return 'Creating team'
    case 'SendMessage':
      return 'Sending message'
    default:
      return 'Using ' + toolName.slice(0, 48)
  }
}

// Adapted from processTranscriptLine in server/src/transcriptParser.ts.
// This replay consumes tool calls and their results, in original file order.
function readSession(text) {
  const events = []
  const calls = new Map()
  let skipped = 0
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    let record
    try {
      record = JSON.parse(line)
    } catch {
      skipped++
      continue
    }
    const content = record?.message?.content ?? record?.content
    if (!Array.isArray(content)) continue
    for (const block of content) {
      if (
        record.type === 'assistant' &&
        block?.type === 'tool_use' &&
        typeof block.name === 'string'
      ) {
        if (block.id && calls.has(block.id)) continue
        const call = {
          status: formatToolStatus(block.name, block.input),
          result: 'No result recorded',
        }
        if (block.id) calls.set(block.id, call)
        events.push(call)
      }
      if (record.type === 'user' && block?.type === 'tool_result') {
        const call = calls.get(block.tool_use_id)
        if (call) call.result = block.is_error ? 'Error' : 'Completed'
      }
    }
  }
  if (!events.length)
    throw new Error('No Claude Code tool calls found. Choose a session JSONL file.')
  return { events, skipped }
}
