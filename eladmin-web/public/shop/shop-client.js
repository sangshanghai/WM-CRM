export const storageKey = 'daymark-storefront'
export const currencies = { US: 'USD', DE: 'EUR', RU: 'RUB' }
const nameFields = { zh: 'nameZh', en: 'nameEn', de: 'nameDe', ru: 'nameRu' }
const priceFields = { US: 'usdPrice', DE: 'eurPrice', RU: 'rubPrice' }
const skuPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const commerceText = {
  zh: {
    shop: '商城', cart: '购物车', checkout: '去结算', back: '继续逛商城', quantity: '数量', add: '加入购物车', buy: '立即购买',
    inquiry: '批发询盘', details: '商品详情', specs: '商品规格', noImage: '暂无商品图片', noDetails: '暂无补充详情',
    waiting: '正在加载…', unavailable: '商品已下架或暂不可用。', added: '已加入购物车', cases: '采购箱数',
    pack: '每箱件数', country: '配送国家', name: '联系人', recipient: '收件人', email: '联系邮箱', message: '采购备注（选填）',
    address: '完整收货地址', sendInquiry: '提交询盘', inquirySent: '询盘已收到', submitOrder: '提交订单',
    orderSent: '订单已提交，等待商家确认。', orderTitle: '确认订单', orderNote: '提交后由商家确认运费、交付与收款方式。',
    emptyCart: '购物车还是空的。', gone: '该商品已下架，请将它移出购物车。', remove: '移除', subtotal: '商品金额',
    close: '关闭', cartLimit: '每笔订单最多包含 50 种商品，请先移出部分商品。', error: '操作失败，请重试。',
    changed: '商品或价格有变化，请刷新页面后重新确认。', countries: ['美国', '德国', '俄罗斯']
  },
  en: {
    shop: 'Shop', cart: 'Cart', checkout: 'Checkout', back: 'Continue shopping', quantity: 'Quantity', add: 'Add to cart', buy: 'Buy now',
    inquiry: 'Wholesale inquiry', details: 'Product details', specs: 'Specifications', noImage: 'No product photos yet', noDetails: 'No further details',
    waiting: 'Loading…', unavailable: 'This product is unavailable.', added: 'Added to your cart', cases: 'Cases',
    pack: 'Units per case', country: 'Ship to', name: 'Contact name', recipient: 'Recipient', email: 'Email', message: 'Notes (optional)',
    address: 'Full shipping address', sendInquiry: 'Send inquiry', inquirySent: 'Inquiry received', submitOrder: 'Place order',
    orderSent: 'Order received and awaiting confirmation.', orderTitle: 'Review order', orderNote: 'The seller will confirm shipping, delivery, and payment.',
    emptyCart: 'Your cart is empty.', gone: 'Remove this unavailable item to continue.', remove: 'Remove', subtotal: 'Items subtotal',
    close: 'Close', cartLimit: 'An order can contain up to 50 different products. Remove some items to continue.',
    error: 'Something went wrong. Please try again.', changed: 'An item or price changed. Refresh and review your order.', countries: ['United States', 'Germany', 'Russia']
  },
  de: {
    shop: 'Shop', cart: 'Warenkorb', checkout: 'Zur Kasse', back: 'Weiter einkaufen', quantity: 'Menge', add: 'In den Warenkorb', buy: 'Jetzt kaufen',
    inquiry: 'Großhandelsanfrage', details: 'Produktdetails', specs: 'Spezifikationen', noImage: 'Keine Produktbilder vorhanden', noDetails: 'Keine weiteren Details',
    waiting: 'Wird geladen…', unavailable: 'Dieser Artikel ist nicht verfügbar.', added: 'Im Warenkorb', cases: 'Kartons',
    pack: 'Stück pro Karton', country: 'Lieferland', name: 'Kontaktname', recipient: 'Empfänger', email: 'E-Mail', message: 'Nachricht (optional)',
    address: 'Vollständige Lieferadresse', sendInquiry: 'Anfrage senden', inquirySent: 'Anfrage erhalten', submitOrder: 'Bestellung absenden',
    orderSent: 'Bestellung erhalten. Die Bestätigung steht aus.', orderTitle: 'Bestellung prüfen', orderNote: 'Der Händler bestätigt Versand, Lieferung und Zahlung.',
    emptyCart: 'Dein Warenkorb ist leer.', gone: 'Entferne diesen nicht verfügbaren Artikel.', remove: 'Entfernen', subtotal: 'Zwischensumme',
    close: 'Schließen', cartLimit: 'Pro Bestellung sind bis zu 50 verschiedene Produkte möglich. Entferne einige Artikel.',
    error: 'Vorgang fehlgeschlagen. Bitte versuche es erneut.', changed: 'Artikel oder Preise haben sich geändert. Bitte lade die Seite neu.', countries: ['USA', 'Deutschland', 'Russland']
  },
  ru: {
    shop: 'Магазин', cart: 'Корзина', checkout: 'Оформить заказ', back: 'Продолжить покупки', quantity: 'Количество', add: 'В корзину', buy: 'Купить сейчас',
    inquiry: 'Оптовый запрос', details: 'Описание товара', specs: 'Характеристики', noImage: 'Фотографий пока нет', noDetails: 'Дополнительных сведений нет',
    waiting: 'Загрузка…', unavailable: 'Товар недоступен.', added: 'Добавлено в корзину', cases: 'Коробки',
    pack: 'Штук в коробке', country: 'Страна доставки', name: 'Имя', recipient: 'Получатель', email: 'Электронная почта', message: 'Комментарий (необязательно)',
    address: 'Полный адрес доставки', sendInquiry: 'Отправить запрос', inquirySent: 'Запрос получен', submitOrder: 'Отправить заказ',
    orderSent: 'Заказ получен и ожидает подтверждения.', orderTitle: 'Проверка заказа', orderNote: 'Продавец подтвердит доставку и способ оплаты.',
    emptyCart: 'Корзина пуста.', gone: 'Удалите недоступный товар из корзины.', remove: 'Удалить', subtotal: 'Стоимость товаров',
    close: 'Закрыть', cartLimit: 'В заказе может быть до 50 разных товаров. Удалите несколько позиций.',
    error: 'Не удалось выполнить действие. Попробуйте снова.', changed: 'Товар или цена изменились. Обновите страницу и проверьте заказ.', countries: ['США', 'Германия', 'Россия']
  }
}

export function productUrl(sku) {
  return `/shop/product.html?sku=${encodeURIComponent(sku)}`
}

export function validSku(sku) {
  return typeof sku === 'string' && sku.length <= 40 && skuPattern.test(sku)
}

export function boundedQuantity(value) {
  const number = Number(value)
  return Number.isInteger(number) ? Math.max(1, Math.min(number, 99)) : 1
}

export function readPreferences() {
  let stored = {}
  try { stored = JSON.parse(localStorage.getItem(storageKey)) || {} } catch { /* Storage is optional. */ }
  const lang = Object.hasOwn(commerceText, stored.lang) ? stored.lang : 'zh'
  const country = Object.hasOwn(currencies, stored.country) ? stored.country : 'US'
  const entries = Object.entries(stored.bag || {}).filter(([sku, quantity]) => validSku(sku) && Number.isInteger(quantity) && quantity > 0)
  const bag = Object.fromEntries(entries.map(([sku, quantity]) => [sku, Math.min(99, quantity)]))
  return { ...stored, lang, country, bag }
}

export function writePreferences(changes) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...readPreferences(), ...changes }))
  } catch {
    return false
  }
  return true
}

export function productName(product, lang) {
  return product[nameFields[lang]] || product.nameZh
}

export function priceInCents(product, country) {
  return Math.round(Number(product[priceFields[country]]) * 100)
}

export function formatMoney(cents, lang, country) {
  return new Intl.NumberFormat(lang, { style: 'currency', currency: currencies[country] }).format(cents / 100)
}

export function localizePage(words) {
  document.querySelectorAll('[data-copy]').forEach(element => {
    element.textContent = words[element.dataset.copy]
  })
  document.querySelectorAll('[data-label]').forEach(element => {
    element.setAttribute('aria-label', words[element.dataset.label])
  })
}

export function fillMarkets(select, words, selected) {
  Object.keys(currencies).forEach((country, index) => {
    const option = new Option(words.countries[index], country, false, country === selected)
    select.add(option)
  })
}

export async function api(path, payload) {
  const options = payload ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  } : { cache: 'no-store' }
  const response = await fetch(`/api/storefront/${path}`, options)
  if (!response.ok) throw Object.assign(new Error('Storefront request failed'), { status: response.status })
  return response.json()
}

export function newRequestId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}
