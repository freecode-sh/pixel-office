const $ = (id) => document.getElementById(id)
const agents = JSON.parse(localStorage.getItem('pixelOffice') || 'null') || [
  { name: 'Pip', task: 'Sketch the landing page', progress: 68, color: '#fe816e' },
  { name: 'Rae', task: 'Write the release notes', progress: 31, color: '#59caaa' },
  { name: 'Kit', task: 'Check the mobile layout', progress: 82, color: '#ad93ff' },
  { name: 'Sol', task: 'Run the test suite', progress: 47, color: '#ffbe48' },
]
const seats = [
  [76, 93],
  [244, 93],
  [76, 156],
  [244, 156],
]
let moving = false,
  selected = null,
  running = true
const dialog = document.querySelector('dialog')
function save() {
  localStorage.setItem('pixelOffice', JSON.stringify(agents))
}
function choose(i) {
  if (moving) {
    if (selected === null) {
      selected = i
      $('hint').textContent = 'Choose another desk to swap.'
    } else {
      ;[agents[i], agents[selected]] = [agents[selected], agents[i]]
      selected = null
      save()
      $('hint').textContent = 'Choose a desk to move.'
    }
    render()
    return
  }
  selected = i
  const agent = agents[i]
  $('who').value = agent.name
  $('task').value = agent.task
  $('progress').value = agent.progress
  dialog.showModal()
}
$('cancel').onclick = () => dialog.close()
dialog.onclose = () => {
  selected = null
}
dialog.querySelector('form').onsubmit = (e) => {
  e.preventDefault()
  const name = $('who').value.trim(),
    task = $('task').value.trim()
  if (!name || !task) return
  Object.assign(agents[selected], { name, task, progress: Number($('progress').value) })
  save()
  dialog.close()
  render()
}
$('play').onclick = () => {
  running = !running
  $('play').textContent = running ? 'Ⅱ Pause demo' : '▶ Play demo'
  $('mode').textContent = running ? 'Live demo' : 'Paused'
}
$('move').onclick = () => {
  moving = !moving
  selected = null
  $('move').textContent = moving ? 'Done' : '⇄ Rearrange'
  $('hint').textContent = moving
    ? 'Choose a desk to move.'
    : 'Choose a teammate to edit their task.'
  render()
}
const cards = seats.map(([x, y], i) => {
  const spot = document.createElement('button')
  spot.style.left = (x / 320) * 100 - 10.5 + '%'
  spot.style.top = ((y - 27) / 192) * 100 + '%'
  $('room').append(spot)
  const card = document.createElement('button')
  card.innerHTML = '<b></b><small></small><meter min="0" max="100"></meter>'
  $('team').append(card)
  spot.onclick = card.onclick = () => choose(i)
  return { spot, card }
})
function render() {
  studio()
  agents.forEach((agent, i) => {
    const { spot, card } = cards[i]
    spot.setAttribute('aria-label', agent.name + ' · ' + agent.task)
    for (const button of [spot, card]) {
      if (moving) button.setAttribute('aria-pressed', selected === i)
      else button.removeAttribute('aria-pressed')
    }
    card.style.setProperty('--accent', agent.color)
    card.querySelector('b').textContent = agent.name
    card.querySelector('small').textContent = agent.task
    const meter = card.querySelector('meter')
    meter.value = agent.progress
    meter.setAttribute('aria-label', agent.name + ' progress')
    meter.style.setProperty('--fill', agent.progress + '%')
    desk(...seats[i], agent, running && Math.random() < 0.1)
  })
}
render()
setInterval(() => {
  if (!running || dialog.open || moving || document.hidden) return
  for (const agent of agents)
    agent.progress = (agent.progress + 1 + Math.floor(Math.random() * 3)) % 101
  render()
}, 1200)
