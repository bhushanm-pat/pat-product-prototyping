import { chromium } from 'playwright'

async function run() {
  const b = await chromium.launch({
    headless: true,
    args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan,UseSkiaRenderer'],
  })
  const p = await b.newPage()
  const logs = []
  p.on('console', (msg) => logs.push(msg.type() + ': ' + msg.text().substring(0, 200)))
  p.on('pageerror', (err) => logs.push('ERROR: ' + err.message.substring(0, 200)))
  await p.goto('http://localhost:3000', { waitUntil: 'load' })
  await p.waitForTimeout(5000)

  const structure = await p.evaluate(() => {
    const root = document.getElementById('root')
    if (root === null) return 'no root'
    function walk(el, d) {
      if (d > 4) return ''
      const tag = el.tagName ? el.tagName.toLowerCase() : 'text'
      const attrList = el.attributes
        ? Array.from(el.attributes)
            .filter((a) => a.name.startsWith('data-') || a.name === 'class' || a.name === 'id')
            .map((a) => a.name + (a.value ? '=' + a.value.substring(0, 80) : ''))
            .join(' ')
        : ''
      let r = '  '.repeat(d) + '<' + tag + (attrList ? ' ' + attrList : '') + '>\n'
      if (el.children) {
        for (const c of el.children) r += walk(c, d + 1)
      }
      return r
    }
    return walk(root, 0)
  })
  console.log(structure)

  if (logs.length > 0) {
    console.log('\nConsole logs:')
    logs.slice(0, 15).forEach((l) => console.log('  ' + l))
  }

  await p.screenshot({ path: 'screenshots/debug-dom.png', fullPage: true })
  await b.close()
}

run().catch(console.error)
