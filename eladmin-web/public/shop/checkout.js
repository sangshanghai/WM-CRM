import {
  api, boundedQuantity, commerceText, fillMarkets, formatMoney, localizePage, newRequestId,
  priceInCents, productName, productUrl, readPreferences, validSku, writePreferences
} from './shop-client.js'

const { lang, country, bag } = readPreferences()
const words = commerceText[lang]
const params = new URLSearchParams(location.search)
const direct = params.has('sku')
const sku = params.get('sku')
const items = direct ? (validSku(sku) ? { [sku]: boundedQuantity(params.get('quantity')) } : {}) : bag
const byId = id => document.getElementById(id)
const order = byId('order-form')
const submit = order.querySelector('button[type="submit"]')
const market = order.elements.country
const list = byId('order-items')
const loadStatus = byId('load-status')
const status = byId('order-status')
const catalog = new Map()
let subtotal = 0
let submitting = false
let submission

document.documentElement.lang = lang
document.title = words.orderTitle + ' · Daymark Crew'
localizePage(words)
fillMarkets(market, words, country)
if (direct) byId('cart-heading').textContent = words.details

function updateTotals() {
  const entries = Object.entries(items)
  const isAvailable = entries.every(([id]) => catalog.has(id))
  subtotal = entries.reduce((sum, [id, quantity]) => {
    const product = catalog.get(id)
    return product ? sum + priceInCents(product, market.value) * quantity : sum
  }, 0)
  byId('subtotal').textContent = formatMoney(subtotal, lang, market.value)
  submit.disabled = !isAvailable || !entries.length || entries.length > 50 || submitting
  if (!submitting) status.textContent = entries.length > 50 ? words.cartLimit : ''
  list.querySelectorAll('output').forEach(output => {
    const id = output.dataset.sku
    output.textContent = formatMoney(priceInCents(catalog.get(id), market.value) * items[id], lang, market.value)
  })
}

function persistItem(id, quantity) {
  if (direct) return
  const current = readPreferences().bag
  if (quantity) current[id] = quantity
  else delete current[id]
  writePreferences({ bag: current })
}

function renderLine(id, quantity) {
  const product = catalog.get(id)
  const row = document.createElement('li')
  row.className = 'checkout-item'
  const photo = document.createElement('div')
  photo.className = 'checkout-photo'
  if (product?.cover) {
    const image = new Image()
    image.src = product.cover
    image.alt = ''
    image.loading = 'lazy'
    photo.append(image)
  }
  const body = document.createElement('div')
  body.className = 'checkout-item-body'
  const title = document.createElement(product ? 'a' : 'div')
  title.textContent = product ? productName(product, lang) : id
  if (product) title.href = productUrl(id)
  body.append(title)
  if (product) {
    const controls = document.createElement('div')
    controls.className = 'checkout-line-controls'
    const label = document.createElement('label')
    label.className = 'shop-quantity'
    const count = document.createElement('input')
    count.type = 'number'
    count.min = '1'
    count.max = '99'
    count.step = '1'
    count.value = quantity
    count.addEventListener('change', () => {
      items[id] = boundedQuantity(count.value)
      count.value = items[id]
      persistItem(id, items[id])
      updateTotals()
    })
    label.append(words.quantity, count)
    const total = document.createElement('output')
    total.dataset.sku = id
    controls.append(label, total)
    body.append(controls)
  } else {
    const unavailable = document.createElement('p')
    unavailable.className = 'shop-muted'
    unavailable.textContent = words.gone
    body.append(unavailable)
  }
  row.append(photo, body)
  if (!direct) {
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'shop-button'
    remove.textContent = words.remove
    remove.addEventListener('click', () => {
      delete items[id]
      persistItem(id, 0)
      renderItems()
    })
    row.append(remove)
  }
  return row
}

function renderItems() {
  const entries = Object.entries(items)
  const noItems = !entries.length || (direct && !catalog.has(sku))
  byId('checkout').hidden = noItems
  loadStatus.hidden = !noItems
  if (noItems) {
    loadStatus.textContent = direct ? words.unavailable : words.emptyCart
    return
  }
  list.replaceChildren(...entries.map(([id, quantity]) => renderLine(id, quantity)))
  updateTotals()
}

market.addEventListener('change', () => {
  writePreferences({ country: market.value })
  updateTotals()
})

order.addEventListener('submit', async event => {
  event.preventDefault()
  if (submit.disabled) return
  const data = Object.fromEntries(new FormData(order))
  const payload = {
    country: data.country,
    contactName: data.contactName.trim(),
    email: data.email.trim(),
    address: data.address.trim(),
    items: Object.entries(items).map(([sku, quantity]) => ({ sku, quantity })),
    expectedTotal: (subtotal / 100).toFixed(2)
  }
  if (!payload.contactName || !payload.address) {
    order.elements[payload.contactName ? 'address' : 'contactName'].focus()
    return
  }
  const key = JSON.stringify(payload)
  if (submission?.key !== key) submission = { key, id: newRequestId() }
  submitting = true
  submit.disabled = true
  const controls = document.querySelectorAll('#checkout input, #checkout textarea, #checkout select, #checkout li button')
  controls.forEach(control => { control.disabled = true })
  status.textContent = words.waiting
  let sent = false
  try {
    const receipt = await api('orders', { ...payload, requestId: submission.id })
    sent = true
    if (!direct) {
      const current = readPreferences().bag
      payload.items.forEach(({ sku, quantity }) => {
        if (current[sku] > quantity) current[sku] -= quantity
        else delete current[sku]
      })
      writePreferences({ bag: current })
    }
    byId('checkout').hidden = true
    byId('receipt-number').textContent = '#' + receipt.id + ' · ' + formatMoney(Math.round(Number(receipt.total) * 100), lang, payload.country)
    const confirmation = byId('receipt')
    confirmation.hidden = false
    confirmation.focus()
  } catch (error) {
    status.textContent = [404, 409].includes(error.status) ? words.changed : words.error
  } finally {
    submitting = false
    if (!sent) {
      controls.forEach(control => { control.disabled = false })
      submit.disabled = false
    }
  }
})

async function loadCheckout() {
  if (!Object.keys(items).length) {
    renderItems()
    return
  }
  try {
    const products = await api('products')
    products.forEach(product => catalog.set(product.sku, product))
    renderItems()
  } catch {
    loadStatus.textContent = words.error
  }
}

loadCheckout()
