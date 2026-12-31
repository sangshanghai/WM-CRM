import {
  api, boundedQuantity, commerceText, fillMarkets, formatMoney, localizePage, newRequestId,
  priceInCents, productName, readPreferences, validSku, writePreferences
} from './shop-client.js'

const { lang, country } = readPreferences()
const words = commerceText[lang]
const byId = id => document.getElementById(id)
const sku = new URLSearchParams(location.search).get('sku')
const quantity = byId('quantity')
const dialog = byId('inquiry-dialog')
const inquiry = byId('inquiry-form')
const inquiryButton = inquiry.querySelector('button[type="submit"]')
let submission

document.documentElement.lang = lang
document.title = words.details + ' · Daymark Crew'
localizePage(words)
fillMarkets(inquiry.elements.country, words, country)
renderCount()

function renderCount() {
  byId('cart-count').textContent = Object.values(readPreferences().bag).reduce((sum, value) => sum + value, 0)
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return
  if (readPreferences().country !== country) location.reload()
  else renderCount()
})

function renderGallery(gallery, name) {
  if (!gallery.length) return
  const main = byId('main-photo')
  const thumbnails = byId('thumbnails')
  const buttons = gallery.map((url, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'thumbnail'
    button.setAttribute('aria-label', name + ' ' + (index + 1))
    const photo = new Image()
    photo.src = url
    photo.alt = ''
    photo.loading = 'lazy'
    button.append(photo)
    button.addEventListener('click', () => selectPhoto(index))
    return button
  })

  function selectPhoto(index) {
    main.src = gallery[index]
    main.alt = name + ' ' + (index + 1)
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', position === index))
  }

  main.addEventListener('error', () => {
    main.hidden = true
    byId('no-photo').hidden = false
  })
  main.addEventListener('load', () => {
    main.hidden = false
    byId('no-photo').hidden = true
  })
  thumbnails.append(...buttons)
  thumbnails.hidden = buttons.length < 2
  selectPhoto(0)
}

function renderDetails(blocks, name) {
  const detail = byId('detail-content')
  if (!blocks.length) {
    detail.className = 'shop-muted'
    detail.textContent = words.noDetails
    return
  }
  detail.append(...blocks.map(block => {
    if (block.type === 'IMAGE') {
      const photo = new Image()
      photo.src = block.value
      photo.alt = name
      photo.loading = 'lazy'
      photo.decoding = 'async'
      return photo
    }
    const text = document.createElement('p')
    text.textContent = block.value
    return text
  }))
}

function readQuantity() {
  if (!quantity.reportValidity()) return null
  return boundedQuantity(quantity.value)
}

byId('add').addEventListener('click', () => {
  const count = readQuantity()
  if (count === null) return
  const current = readPreferences().bag
  const previous = Object.hasOwn(current, sku) ? current[sku] : 0
  const updated = Math.min(99, previous + count)
  current[sku] = updated
  if (writePreferences({ bag: current })) {
    renderCount()
    byId('cart-status').textContent = words.added + ' · ' + updated
  } else {
    byId('cart-status').textContent = words.error
  }
})

byId('buy').addEventListener('click', () => {
  const count = readQuantity()
  if (count === null) return
  location.href = './checkout.html?' + new URLSearchParams({ sku, quantity: count })
})

byId('inquire').addEventListener('click', () => dialog.showModal())
dialog.addEventListener('close', () => {
  if (inquiryButton.disabled && !submission) {
    inquiry.reset()
    inquiryButton.disabled = false
    byId('inquiry-status').textContent = ''
  }
})

inquiry.addEventListener('submit', async event => {
  event.preventDefault()
  if (inquiryButton.disabled) return
  const values = Object.fromEntries(new FormData(inquiry))
  const payload = {
    sku, cases: Number(values.cases), country: values.country,
    contactName: values.contactName.trim(), email: values.email.trim(), message: values.message.trim()
  }
  if (!payload.contactName) {
    inquiry.elements.contactName.focus()
    return
  }
  const key = JSON.stringify(payload)
  if (submission?.key !== key) submission = { key, id: newRequestId() }
  inquiryButton.disabled = true
  const status = byId('inquiry-status')
  status.textContent = words.waiting
  try {
    const receipt = await api('inquiries', { ...payload, requestId: submission.id })
    status.textContent = words.inquirySent + ' · #' + receipt.id
    submission = null
  } catch (error) {
    status.textContent = error.status === 404 ? words.unavailable : words.error
    inquiryButton.disabled = false
  }
})

async function showProduct() {
  const status = byId('load-status')
  if (!validSku(sku)) {
    status.textContent = words.unavailable
    return
  }
  try {
    const { product, content } = await api('products/' + encodeURIComponent(sku))
    const name = productName(product, lang)
    document.title = name + ' · Daymark Crew'
    byId('product-name').textContent = name
    byId('inquiry-product').textContent = name
    byId('sku').textContent = sku
    byId('price').textContent = formatMoney(priceInCents(product, country), lang, country)
    byId('pack').textContent = product.unitsPerCase
    byId('description').textContent = product.description
    byId('description').hidden = !product.description
    byId('specs').textContent = product.specs
    byId('specifications').hidden = !product.specs
    renderGallery(content.gallery, name)
    renderDetails(content.blocks, name)
    status.hidden = true
    byId('product').hidden = false
  } catch (error) {
    status.textContent = error.status === 404 ? words.unavailable : words.error
  }
}

showProduct()
