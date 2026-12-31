document.getElementById('year').textContent = new Date().getFullYear()

const header = document.querySelector('.site-header')
const menu = header.querySelector('.menu')
const nav = header.querySelector('nav')
header.classList.add('has-menu')
menu.hidden = false

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open')
  setMenu(open)
  if (open) nav.querySelector('a').focus({ preventScroll: true })
})
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !menu.contains(event.target)) setMenu(false)
})
matchMedia('(max-width: 740px)').addEventListener('change', () => setMenu(false))
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})

const hero = document.querySelector('.hero')
const orbit = hero.querySelector('.orbit')
const canFollow = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
hero.addEventListener('pointermove', event => {
  if (!canFollow.matches || event.pointerType !== 'mouse') return
  const rect = hero.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - 0.5
  const y = (event.clientY - rect.top) / rect.height - 0.5
  orbit.style.transform = `translate(${x * 24}px, ${y * 16}px)`
})
function resetOrbit() {
  orbit.style.transform = ''
}
hero.addEventListener('pointerleave', resetOrbit)
canFollow.addEventListener('change', resetOrbit)

const statusLine = document.querySelector('.copy-status')
const languages = document.querySelectorAll('.languages button')
const copyExample = document.querySelector('.toolbar [data-copy]')
for (const button of languages) {
  button.hidden = false
  button.disabled = false
  button.addEventListener('click', () => {
    statusLine.textContent = ''
    for (const choice of languages) {
      const selected = choice === button
      const code = document.getElementById(choice.getAttribute('aria-controls'))
      choice.setAttribute('aria-pressed', String(selected))
      code.closest('pre').hidden = !selected
      if (selected) copyExample.dataset.copy = code.id
    }
  })
}

// The main site embeds this page cross-origin and may restrict clipboard access.
let dismiss
for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false
  button.addEventListener('click', async () => {
    const target = document.getElementById(button.dataset.copy)
    try {
      if (document.featurePolicy?.allowsFeature('clipboard-write') === false) {
        throw new Error('Clipboard not available in this frame')
      }
      await navigator.clipboard.writeText(target.textContent)
      statusLine.textContent = target.id === 'base-url' ? '已复制接口地址' : '已复制示例代码'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(target)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      statusLine.textContent = '内容已选中，请手动复制'
    }
    clearTimeout(dismiss)
    dismiss = setTimeout(() => { statusLine.textContent = '' }, 3200)
  })
}
