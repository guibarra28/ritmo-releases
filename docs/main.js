// ---------- Configuração ----------
// Quando o download abrir: troque para true. Os botões passam a apontar para a última versão no GitHub.
const DOWNLOADS_OPEN = true

// Lista de espera: o Web3Forms recebe o envio e manda para o e-mail do dono.
// A chave pode ficar pública: ela só permite enviar para o e-mail cadastrado, que não aparece na página.
const WAITLIST_ENDPOINT = 'https://api.web3forms.com/submit'
const WAITLIST_KEY = '076f8fe9-1cde-49ab-996b-1b6bd1a0c3bc'

const root = document.documentElement
root.classList.add('js')

// Idioma da página (pt na raiz, en em /en/). As imagens ficam na raiz.
const EN = root.lang.toLowerCase().startsWith('en')
const ASSETS = root.dataset.assets || ''
const L = EN
  ? {
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      complete: 'Complete', reopen: 'Reopen', start: 'Start a pomodoro', noEpic: 'No epic',
      newTitle: 'New task title', newPlaceholder: 'New task for today, Enter saves',
      keys: ['backlog.', 'sprint', 'pomodoro', 'statistics'],
      nameError: 'Please enter your name.', emailError: 'Please check the email.',
      sendError: 'Could not send right now. Please try again in a moment.',
      sending: 'Sending…', submit: 'Join the list',
      version: (v) => `Version ${v}. Free. Updates itself.`,
      dl: { exe: 'Download for Windows', dmg: 'Download for Mac', apk: 'Download for Android' },
      versionLong: (v, d) => `Version ${v}${d ? `, ${d}` : ''}. Free. The app tells you and updates itself when a new version is out.`,
      locale: 'en-US'
    }
  : {
      days: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      complete: 'Concluir', reopen: 'Reabrir', start: 'Começar um pomodoro', noEpic: 'Sem epic',
      newTitle: 'Título da nova tarefa', newPlaceholder: 'Nova tarefa para hoje, Enter salva',
      keys: ['backlog.', 'sprint', 'pomodoro', 'estatísticas'],
      nameError: 'Escreva seu nome.', emailError: 'Confira o e-mail.',
      sendError: 'Não deu para enviar agora. Tente de novo em instantes.',
      sending: 'Enviando…', submit: 'Entrar na lista',
      version: (v) => `Versão ${v}. Grátis. Atualiza sozinho.`,
      dl: { exe: 'Baixar para Windows', dmg: 'Baixar para Mac', apk: 'Baixar para Android' },
      versionLong: (v, d) => `Versão ${v}${d ? `, de ${d}` : ''}. Grátis. O app avisa e se atualiza sozinho quando sai versão nova.`,
      locale: 'pt-BR'
    }
root.dataset.downloads = DOWNLOADS_OPEN ? 'open' : 'soon'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const typing = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

// ---------- Download (quando aberto) ----------
// Ícones dos sistemas nos botões de download (na cor do texto do botão)
const OS_ICON = {
  exe: '<svg class="os-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.3 10.2 4.3v7.1H3zM11.2 4.1 21 2.8v8.6h-9.8zM3 12.6h7.2v7.1L3 18.7zM11.2 12.6H21v8.6l-9.8-1.3z"/></svg>',
  dmg: '<svg class="os-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.3-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.6-1-2.6-3.5zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/></svg>',
  apk: '<svg class="os-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7.3 4.2a.5.5 0 0 1 .7.1l1.3 2a7.6 7.6 0 0 1 5.4 0l1.3-2a.5.5 0 1 1 .8.6l-1.2 1.9A7 7 0 0 1 19 13H5a7 7 0 0 1 3.4-6.2L7.2 4.9a.5.5 0 0 1 .1-.7zM9 9.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm6 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zM5 14h14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5z"/></svg>'
}

if (DOWNLOADS_OPEN) {
  // o botão principal segue o sistema de quem visita
  const ua = navigator.userAgent
  const mine = /Android/i.test(ua) ? 'apk' : /Mac/i.test(navigator.platform || ua) && !/iPhone|iPad/i.test(ua) ? 'dmg' : 'exe'
  document.querySelectorAll('[data-download="auto"]').forEach((a) => {
    a.dataset.download = mine
    a.textContent = L.dl[mine]
  })
  document.querySelectorAll('[data-download]').forEach((a) => {
    const icon = OS_ICON[a.dataset.download]
    if (icon && !a.querySelector('.os-ico')) a.insertAdjacentHTML('afterbegin', icon)
  })
  ;(async () => {
    try {
      const res = await fetch('https://api.github.com/repos/guibarra28/ritmo-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      if (!res.ok) return
      const rel = await res.json()
      const find = (ext) => (rel.assets || []).find((a) => a.name.toLowerCase().endsWith('.' + ext))
      for (const ext of ['exe', 'dmg', 'apk']) {
        const asset = find(ext)
        if (!asset) continue
        document.querySelectorAll(`[data-download="${ext}"]`).forEach((a) => a.setAttribute('href', asset.browser_download_url))
        document.querySelectorAll(`[data-size="${ext}"]`).forEach((s) => (s.textContent = `· ${Math.round(asset.size / 1048576)} MB`))
      }
      const version = String(rel.tag_name || '').replace(/^v/, '')
      const date = rel.published_at ? new Date(rel.published_at).toLocaleDateString(L.locale, { day: 'numeric', month: 'long' }) : null
      if (version) {
        document.querySelectorAll('[data-version]').forEach((p) => (p.textContent = L.version(version)))
        document.querySelectorAll('[data-version-long]').forEach((p) => (p.textContent = L.versionLong(version, date)))
      }
    } catch {
      /* os links continuam levando à página da última versão */
    }
  })()
}

// ---------- O Quadro vivo ----------
const board = document.querySelector('[data-board]')
if (board) {
  const cards = () => [...board.querySelectorAll('.card')]
  cards().forEach((c, i) => c.style.setProperty('--n', i))

  // dias de verdade: hoje e os próximos três
  const short = L.days
  const now = new Date()
  board.querySelectorAll('[data-day]').forEach((el) => {
    const n = Number(el.dataset.day)
    if (n === 0) return
    const d = new Date(now)
    d.setDate(d.getDate() + n)
    el.textContent = `${short[d.getDay()]} ${d.getDate()}`
  })

  const doneEl = board.querySelector('[data-done]')
  const totalEl = board.querySelector('[data-total]')
  const bump = (el, value) => {
    if (el.textContent === String(value)) return
    el.textContent = value
    el.classList.remove('bump')
    void el.offsetWidth
    el.classList.add('bump')
  }
  // a carga de cada dia: pomodoros que faltam nas tarefas abertas, contra a meta de 8
  const refresh = () => {
    const all = cards()
    bump(doneEl, all.filter((c) => c.classList.contains('is-done')).length)
    bump(totalEl, all.length)
    board.querySelectorAll('[data-col]').forEach((col) => {
      const left = [...col.querySelectorAll('.card:not(.is-done)')].reduce((n, c) => n + Math.max(0, Number(c.dataset.est || 1) - c.querySelectorAll('.dots b.on').length), 0)
      const load = col.querySelector('[data-load]')
      bump(load, left)
      load.parentElement.classList.toggle('over', left > 8)
    })
  }

  refresh()

  board.addEventListener('click', (e) => {
    const check = e.target.closest('.check')
    if (check) {
      const card = check.closest('.card')
      const done = card.classList.toggle('is-done')
      check.setAttribute('aria-checked', String(done))
      const title = card.querySelector('.title').textContent
      check.setAttribute('aria-label', `${done ? L.reopen : L.complete}: ${title}`)
      if (done && card === focusCard) stopTimer()
      refresh()
      return
    }
    const play = e.target.closest('.play')
    if (play) startTimer(play.closest('.card'))
  })

  // um pomodoro de verdade: 25 minutos, com o anel e o relógio
  const timerBox = board.querySelector('[data-timer]')
  const clock = board.querySelector('[data-clock]')
  const arc = board.querySelector('.timer-ring .arc')
  const taskEl = board.querySelector('[data-timer-task]')
  const LENGTH = 25 * 60
  let focusCard = null
  let endsAt = 0
  let tickId = 0
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const tick = () => {
    const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000))
    clock.textContent = fmt(left)
    arc.style.strokeDashoffset = String(97.4 * (left / LENGTH))
    if (left === 0) finish()
  }
  const finish = () => {
    const dot = focusCard && focusCard.querySelector('.dots b:not(.on)')
    if (dot) {
      dot.classList.add('on', 'fresh')
    }
    stopTimer()
    refresh()
  }
  function startTimer(card) {
    if (focusCard) focusCard.classList.remove('is-focus')
    focusCard = card
    card.classList.add('is-focus')
    taskEl.textContent = card.querySelector('.title').textContent
    endsAt = Date.now() + LENGTH * 1000
    timerBox.hidden = false
    clearInterval(tickId)
    tick()
    tickId = setInterval(tick, 1000)
  }
  function stopTimer() {
    clearInterval(tickId)
    timerBox.hidden = true
    if (focusCard) focusCard.classList.remove('is-focus')
    focusCard = null
  }
  board.querySelector('[data-timer-stop]').addEventListener('click', stopTimer)

  // N anota uma tarefa para hoje, como no app
  const todayList = board.querySelector('[data-col="0"] .cards')
  const openAdd = () => {
    if (board.querySelector('.new-card')) return board.querySelector('.new-card input').focus()
    const li = document.createElement('li')
    li.className = 'new-card'
    li.innerHTML = `<input aria-label="${L.newTitle}" placeholder="${L.newPlaceholder}" maxlength="80" />`
    todayList.prepend(li)
    const input = li.querySelector('input')
    input.focus()
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') li.remove()
      if (e.key !== 'Enter') return
      const title = input.value.trim()
      if (!title) return li.remove()
      const card = document.createElement('li')
      card.className = 'card'
      card.dataset.est = '1'
      card.innerHTML = `<button type="button" class="check" role="checkbox" aria-checked="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg></button><span class="title"></span><span class="meta"><i class="epic" style="--c:#6f7480"></i>${L.noEpic}<span class="dots" aria-hidden="true"><b></b></span></span><button type="button" class="play"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" /></svg></button>`
      card.querySelector('.title').textContent = title
      card.querySelector('.check').setAttribute('aria-label', `${L.complete}: ${title}`)
      card.querySelector('.play').setAttribute('aria-label', `${L.start}: ${title}`)
      li.replaceWith(card)
      card.animate?.([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: reduced() ? 1 : 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      refresh()
    })
    input.addEventListener('blur', () => setTimeout(() => li.isConnected && !input.value.trim() && li.remove(), 120))
  }
  board.querySelector('[data-add]').addEventListener('click', openAdd)
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return
    if (document.querySelector('dialog[open]')) return
    e.preventDefault()
    board.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' })
    openAdd()
  })
}

// ---------- Abas das telas: a pílula desliza, a imagem troca com desfoque ----------
const TOUR_EN = {
  backlog: { title: 'Backlog with epics', text: 'Write everything down and group it by epic, like Finances or Website launch. Each epic shows how much is done. To plan the week, select tasks and create the sprint.', img: 'img/en/backlog.webp', w: 2036, h: 1328, alt: 'The Backlog with the epics panel and the week’s sprint.' },
  tarefa: { title: 'Every task on its day', text: 'Pick the day with one click: Today, Tomorrow or a weekday. Due date, priority, estimated pomodoros, subtasks and attachments sit together, and everything saves itself.', img: 'img/en/tarefa.webp', w: 1360, h: 1386, alt: 'A task window with the weekdays as buttons.' },
  foco: { title: 'One pomodoro at a time', text: 'Pick one of today’s tasks and start. Each 25-minute block is logged on the task and its epic, and the timer stays visible in the sidebar.', img: 'img/en/pomodoro.webp', w: 1364, h: 1280, alt: 'The Pomodoro screen with the clock and today’s tasks.' },
  estatisticas: { title: 'Where the time went', text: 'Your week in one sentence, focus and finished tasks per day, the effort of each epic and how much of the plan each sprint delivered.', img: 'img/en/estatisticas.webp', w: 1590, h: 1292, alt: 'Statistics with the week summary and the daily chart.' }
}
const TOUR_PT = {
  backlog: { title: 'Backlog com epics', text: 'Anote tudo e agrupe por epics, como Finanças ou Lançamento do site. Cada epic mostra quanto já foi feito. Para montar a semana, marque as tarefas e crie a sprint.', img: 'img/backlog.webp', w: 1570, h: 870, alt: 'O Backlog com o painel de epics e a sprint da semana.' },
  tarefa: { title: 'Cada tarefa no seu dia', text: 'Escolha o dia com um toque: Hoje, Amanhã ou um dia da semana. Prazo, prioridade, pomodoros previstos, subtarefas e anexos ficam juntos, e tudo se salva sozinho.', img: 'img/tarefa.webp', w: 899, h: 916, alt: 'A janela de uma tarefa, com os dias da semana em botões.' },
  foco: { title: 'Um pomodoro de cada vez', text: 'Escolha a tarefa de hoje e comece. Cada bloco de 25 minutos fica registrado na tarefa e no epic, e o timer continua visível na barra lateral.', img: 'img/pomodoro.webp', w: 1290, h: 970, alt: 'A tela do Pomodoro com o relógio e as tarefas de hoje.' },
  estatisticas: { title: 'Para onde foi o tempo', text: 'A semana numa frase, o foco e as tarefas concluídas por dia, o esforço de cada epic e o que cada sprint entregou do planejado.', img: 'img/estatisticas.webp', w: 1590, h: 940, alt: 'As Estatísticas, com o resumo da semana e o gráfico por dia.' }
}
const TOUR = EN ? TOUR_EN : TOUR_PT
const tabs = document.querySelector('.tabs')
if (tabs) {
  const pill = tabs.querySelector('.tab-pill')
  const buttons = [...tabs.querySelectorAll('[role="tab"]')]
  const panel = document.getElementById('painel-tour')
  const img = panel.querySelector('[data-tour-img]')
  const placePill = (btn) => {
    pill.style.width = `${btn.offsetWidth}px`
    pill.style.transform = `translateX(${btn.offsetLeft}px)`
  }
  // as imagens das abas já ficam no cache, para a troca ser imediata
  Object.values(TOUR).forEach((t) => (new Image().src = ASSETS + t.img))
  const select = (btn, focus) => {
    if (btn.getAttribute('aria-selected') === 'true') return
    buttons.forEach((b) => {
      const on = b === btn
      b.setAttribute('aria-selected', String(on))
      b.tabIndex = on ? 0 : -1
    })
    if (focus) btn.focus()
    placePill(btn)
    panel.setAttribute('aria-labelledby', btn.id)
    const t = TOUR[btn.id.replace('tab-', '')]
    const apply = () => {
      panel.querySelector('[data-tour-title]').textContent = t.title
      panel.querySelector('[data-tour-text]').textContent = t.text
      img.src = ASSETS + t.img
      img.width = t.w
      img.height = t.h
      img.alt = t.alt
    }
    if (reduced()) return apply()
    panel.classList.add('swapping')
    setTimeout(() => {
      apply()
      requestAnimationFrame(() => panel.classList.remove('swapping'))
    }, 200)
  }
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(b))
    b.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!step) return
      e.preventDefault()
      select(buttons[(i + step + buttons.length) % buttons.length], true)
    })
  })
  const current = () => buttons.find((b) => b.getAttribute('aria-selected') === 'true')
  // sem transição na primeira posição
  pill.style.transition = 'none'
  placePill(current())
  requestAnimationFrame(() => (pill.style.transition = ''))
  window.addEventListener('resize', () => placePill(current()))
  document.fonts?.ready.then(() => placePill(current()))
}

// ---------- A frase da semana: as palavras se acendem enquanto a seção passa ----------
const statement = document.querySelector('[data-highlight]')
if (statement) {
  const KEYS = new Set(L.keys)
  const words = statement.textContent.trim().split(/\s+/)
  statement.textContent = ''
  words.forEach((w, i) => {
    const span = document.createElement('span')
    span.className = 'w'
    if (KEYS.has(w.toLowerCase())) span.classList.add('key')
    span.textContent = w
    statement.append(span, i < words.length - 1 ? ' ' : '')
  })
  const spans = [...statement.querySelectorAll('.w')]
  const light = () => {
    if (reduced()) return spans.forEach((s) => s.classList.add('lit'))
    const r = statement.getBoundingClientRect()
    const vh = window.innerHeight
    // começa quando a frase entra pela parte de baixo e termina antes de chegar ao topo
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)))
    const n = Math.round(p * spans.length)
    spans.forEach((s, i) => s.classList.toggle('lit', i < n))
  }
  let queued = false
  window.addEventListener('scroll', () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      light()
    })
  }, { passive: true })
  light()
}

// ---------- Agentes: ao passar o mouse ou focar, a mensagem faz o caminho de novo ----------
const relay = document.querySelector('[data-relay]')
if (relay) {
  const replay = () => {
    relay.classList.remove('replay')
    void relay.offsetWidth
    relay.classList.add('replay')
  }
  relay.addEventListener('mouseenter', replay)
  relay.addEventListener('focus', replay)
}

// ---------- Lista de espera ----------
const dialog = document.getElementById('waitlist')
const form = dialog.querySelector('form')
const done = dialog.querySelector('.waitlist-done')
const errorBox = form.querySelector('.form-error')
const submit = form.querySelector('[type="submit"]')

document.querySelectorAll('[data-waitlist]').forEach((b) =>
  b.addEventListener('click', () => {
    form.hidden = false
    done.hidden = true
    errorBox.hidden = true
    dialog.showModal()
    form.querySelector('[name="nome"]').focus()
  })
)
dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()))
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})

const showError = (text, field) => {
  errorBox.textContent = text
  errorBox.hidden = false
  if (!field) return
  field.focus()
  field.classList.remove('shake')
  void field.offsetWidth
  field.classList.add('shake')
}

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  errorBox.hidden = true
  const data = Object.fromEntries(new FormData(form))
  if (data._honey) return // robô
  const name = form.elements.nome
  const email = form.elements.email
  const nameOk = !!data.nome.trim()
  const emailOk = email.checkValidity() && !!data.email.trim()
  name.setAttribute('aria-invalid', String(!nameOk))
  email.setAttribute('aria-invalid', String(!emailOk))
  if (!nameOk) return showError(L.nameError, name)
  if (!emailOk) return showError(L.emailError, email)

  submit.disabled = true
  submit.textContent = L.sending
  try {
    const res = await fetch(WAITLIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WAITLIST_KEY,
        subject: `Ritmo: ${data.nome.trim()} entrou na lista de espera`,
        from_name: 'Lista de espera do Ritmo',
        nome: data.nome.trim(),
        email: data.email.trim(),
        aparelho: data.aparelho,
        mensagem: (data.mensagem || '').trim() || '(sem mensagem)',
        idioma: EN ? 'inglês (página /en/)' : 'português'
      })
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || String(body.success) !== 'true') throw new Error(body.message || res.statusText)
    form.reset()
    form.hidden = true
    done.hidden = false
    done.querySelector('.btn').focus()
  } catch {
    showError(L.sendError)
  } finally {
    submit.disabled = false
    submit.textContent = L.submit
  }
})
