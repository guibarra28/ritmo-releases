// ---------- Configuração ----------
// Quando o download abrir: troque para true. Os botões passam a apontar para a última versão no GitHub.
const DOWNLOADS_OPEN = false

// Lista de espera: o Web3Forms recebe o envio e manda para o e-mail do dono.
// A chave pode ficar pública: ela só permite enviar para o e-mail cadastrado, que não aparece na página.
const WAITLIST_ENDPOINT = 'https://api.web3forms.com/submit'
const WAITLIST_KEY = '076f8fe9-1cde-49ab-996b-1b6bd1a0c3bc'

// ---------- Download aberto ou em breve ----------
document.documentElement.dataset.downloads = DOWNLOADS_OPEN ? 'open' : 'soon'

if (DOWNLOADS_OPEN) {
  // Liga os botões à versão mais recente. Sem resposta, eles continuam levando à página da última versão.
  ;(async () => {
    try {
      const res = await fetch('https://api.github.com/repos/guibarra28/ritmo-releases/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      })
      if (!res.ok) return
      const rel = await res.json()
      const find = (ext) => (rel.assets || []).find((a) => a.name.toLowerCase().endsWith('.' + ext))
      const mb = (bytes) => `${Math.round(bytes / 1048576)} MB`
      for (const ext of ['exe', 'apk']) {
        const asset = find(ext)
        if (!asset) continue
        document.querySelectorAll(`[data-download="${ext}"]`).forEach((a) => a.setAttribute('href', asset.browser_download_url))
        document.querySelectorAll(`[data-size="${ext}"]`).forEach((s) => (s.textContent = `· ${mb(asset.size)}`))
      }
      const version = String(rel.tag_name || '').replace(/^v/, '')
      const date = rel.published_at ? new Date(rel.published_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) : null
      if (version) {
        document.querySelectorAll('[data-version]').forEach((p) => (p.textContent = `Versão ${version}. Grátis. Atualiza sozinho.`))
        document.querySelectorAll('[data-version-long]').forEach(
          (p) => (p.textContent = `Versão ${version}${date ? `, de ${date}` : ''}. Grátis. O app avisa e se atualiza sozinho quando sai versão nova.`)
        )
      }
    } catch {
      /* fica com os links para a página da versão mais recente */
    }
  })()
}

// ---------- Lista de espera ----------
const dialog = document.getElementById('waitlist')
const form = dialog.querySelector('form')
const done = dialog.querySelector('.waitlist-done')
const errorBox = form.querySelector('.form-error')
const submit = form.querySelector('[type="submit"]')

const open = () => {
  form.hidden = false
  done.hidden = true
  errorBox.hidden = true
  dialog.showModal()
  form.querySelector('[name="nome"]').focus()
}
document.querySelectorAll('[data-waitlist]').forEach((b) => b.addEventListener('click', open))
dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()))
// clicar fora da caixa fecha
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})

const showError = (text) => {
  errorBox.textContent = text
  errorBox.hidden = false
}

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  errorBox.hidden = true
  const data = Object.fromEntries(new FormData(form))
  if (data._honey) return // robô

  const name = form.elements.nome
  const email = form.elements.email
  name.setAttribute('aria-invalid', String(!data.nome.trim()))
  email.setAttribute('aria-invalid', String(!email.checkValidity() || !data.email.trim()))
  if (!data.nome.trim()) return showError('Escreva seu nome.'), name.focus()
  if (!email.checkValidity() || !data.email.trim()) return showError('Confira o e-mail.'), email.focus()

  submit.disabled = true
  submit.textContent = 'Enviando…'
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
        mensagem: (data.mensagem || '').trim() || '(sem mensagem)'
      })
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || String(body.success) !== 'true') throw new Error(body.message || res.statusText)
    form.reset()
    form.hidden = true
    done.hidden = false
    done.querySelector('.btn').focus()
  } catch {
    showError('Não deu para enviar agora. Tente de novo em instantes.')
  } finally {
    submit.disabled = false
    submit.textContent = 'Entrar na lista'
  }
})
