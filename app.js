const $ = (id) => document.getElementById(id)
const seats = [
  [76, 93],
  [244, 93],
  [76, 156],
  [244, 156],
]
const team = JSON.parse(localStorage.getItem('pixelOfficeTeam') || 'null') || [
  {
    name: 'Pip',
    color: '#fe816e',
    tasks: ['Reading styles.css', 'Editing styles.css', 'Checking the layout', 'Writing home.html'],
  },
  {
    name: 'Rae',
    color: '#59caaa',
    tasks: ['Searching files', 'Reading notes.md', 'Editing notes.md'],
  },
  {
    name: 'Kit',
    color: '#ad93ff',
    tasks: [
      'Editing icons.svg',
      'Checking the favicon',
      'Writing logo.svg',
      'Reading header.html',
      'Editing header.html',
    ],
  },
  {
    name: 'Sol',
    color: '#ffbe48',
    tasks: ['Running the tests', 'Checking the build', 'Updating the docs', 'Writing tests.js'],
  },
]
const sessions = new Map()
const dialog = $('editor')
let moving = false,
  selected = null,
  running = true,
  step = 0
const cards = seats.map(([x, y], i) => {
  const spot = document.createElement('button')
  spot.style.left = (x / 320) * 100 - 10.5 + '%'
  spot.style.top = ((y - 27) / 192) * 100 + '%'
  $('room').append(spot)
  const card = document.createElement('button')
  card.innerHTML = '<b></b><small></small><meter min="0" max="100"></meter>'
  $('team').append(card)
  spot.onclick = card.onclick = () => choose(i)
  return { spot, card, blink: startBlink() }
})
function save() {
  // Only save sample tasks, names and seating. Sessions live in memory.
  localStorage.setItem('pixelOfficeTeam', JSON.stringify(team))
}
function choose(i) {
  if (moving) {
    if (selected === null) {
      selected = i
      $('hint').textContent = 'Choose another desk to swap.'
    } else {
      const from = team[selected]
      team[selected] = team[i]
      team[i] = from
      selected = null
      save()
      $('hint').textContent = 'Choose a desk to move.'
    }
    render()
    return
  }
  selected = i
  const agent = team[i]
  $('who').value = agent.name
  $('tasks').value = agent.tasks.join('\n')
  $('log').replaceChildren()
  const session = sessions.get(agent)
  $('sample').hidden = !!session
  $('history').hidden = !session
  if (session) {
    $('summary').textContent =
      session.events.length + ' tool calls · ' + session.skipped + ' invalid lines skipped'
    // Show a small window of the log around the current event.
    const current = Math.min(step, session.events.length - 1)
    const start = Math.max(current - 6, 0)
    $('log').start = start + 1
    for (let j = start; j < Math.min(current + 7, session.events.length); j++) {
      const item = document.createElement('li')
      item.textContent = session.events[j].status + ' · ' + session.events[j].result
      if (j === current) item.setAttribute('aria-current', 'step')
      $('log').append(item)
    }
  }
  dialog.showModal()
}
dialog.onclose = () => {
  selected = null
  $('log').replaceChildren()
}
$('cancel').onclick = () => dialog.close()
$('tasks').oninput = () => $('tasks').setCustomValidity('')
$('who').oninput = () => $('who').setCustomValidity('')
dialog.querySelector('form').onsubmit = (e) => {
  e.preventDefault()
  const name = $('who').value.trim()
  const tasks = $('tasks')
    .value.split('\n')
    .map((text) => text.trim())
    .filter(Boolean)
  if (!name || !tasks.length) {
    const input = name ? $('tasks') : $('who')
    input.setCustomValidity('Enter some text.')
    input.reportValidity()
    return
  }
  Object.assign(team[selected], { name, tasks })
  save()
  dialog.close()
  render()
}
$('move').onclick = () => {
  moving = !moving
  selected = null
  $('move').textContent = moving ? 'Done' : '⇄ Rearrange'
  render()
}
$('play').onclick = () => {
  if (step === lengthOfReplay() - 1 && sessions.size) step = 0
  running = !running
  render()
}
function lengthOfReplay() {
  return Math.max(
    ...team.map((agent) =>
      sessions.size ? sessions.get(agent)?.events.length || 1 : agent.tasks.length,
    ),
  )
}
$('seek').oninput = () => {
  running = false
  step = Number($('seek').value)
  render()
}
$('load').onclick = () => {
  if (sessions.size) {
    sessions.clear()
    step = 0
    running = true
    render()
  } else $('files').click()
}
$('files').onchange = async () => {
  const files = Array.from($('files').files)
  $('files').value = ''
  if (!files.length) return
  $('load').disabled = true
  try {
    if (files.length > 4) throw new Error('Select up to four JSONL files.')
    if (files.some((file) => file.size > 10 * 1024 * 1024))
      throw new Error('Choose files smaller than 10 MB each.')
    const results = []
    for (const file of files) results.push(readSession(await file.text()))
    results.forEach((session, i) => sessions.set(team[i], session))
    step = 0
    running = lengthOfReplay() > 1
    moving = false
    selected = null
    $('move').textContent = '⇄ Rearrange'
    render()
  } catch (error) {
    $('hint').textContent = error.message
  } finally {
    $('load').disabled = false
  }
}
function render() {
  const length = lengthOfReplay()
  step = Math.min(step, length - 1)
  $('seek').max = length - 1
  $('seek').value = step
  $('position').textContent = step + 1 + ' / ' + length
  $('play').textContent = running
    ? 'Ⅱ Pause'
    : sessions.size && step === length - 1
      ? '↺ Replay'
      : '▶ Play'
  $('mode').textContent = sessions.size ? 'Session replay' : 'Sample team'
  $('load').textContent = sessions.size ? 'Close logs' : 'Import JSONL'
  if (!moving)
    $('hint').textContent = sessions.size
      ? 'Choose a teammate to inspect tool results.'
      : 'Select a teammate to edit their tasks.'
  else if (selected === null) $('hint').textContent = 'Choose a desk to move.'
  team.forEach((agent, i) => {
    const { spot, card } = cards[i]
    const events = sessions.get(agent)?.events
    const count = sessions.size ? events?.length || 0 : agent.tasks.length
    const task = sessions.size
      ? events?.[Math.min(step, count - 1)]?.status || 'No session'
      : agent.tasks[step % count]
    const index = sessions.size ? Math.min(step + 1, count) : (step % count) + 1
    const progress = count ? Math.round((index / count) * 100) : 0
    cards[i].progress = progress
    spot.setAttribute('aria-label', agent.name + ' · ' + task)
    for (const button of [spot, card]) {
      if (moving) button.setAttribute('aria-pressed', selected === i)
      else button.removeAttribute('aria-pressed')
    }
    card.style.setProperty('--accent', agent.color)
    card.querySelector('b').textContent = agent.name
    card.querySelector('small').textContent = task
    const meter = card.querySelector('meter')
    meter.value = progress
    meter.setAttribute('aria-label', agent.name + ' replay progress')
    meter.style.setProperty('--fill', progress + '%')
  })
  paint()
}
function paint() {
  studio()
  team.forEach((agent, i) =>
    desk(...seats[i], { color: agent.color, progress: cards[i].progress }, cards[i].shut),
  )
}
render()
setInterval(() => {
  if (document.hidden || !running || dialog.open || moving) return
  step = (step + 1) % lengthOfReplay()
  if (sessions.size && step === lengthOfReplay() - 1) running = false
  render()
}, 2000)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
  setInterval(() => {
    if (document.hidden || !running || dialog.open) return
    let changed = false
    for (const card of cards) {
      const shut = tickBlink(card.blink, 0.1, card.progress > 0)
      if (card.shut !== shut) changed = true
      card.shut = shut
    }
    if (changed) paint()
  }, 100)
