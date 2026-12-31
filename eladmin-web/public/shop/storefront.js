import { commerceText, newRequestId, productUrl, readPreferences, storageKey } from './shop-client.js'
import { createFeaturedBanner } from './featured-banner.js'

const root = document.getElementById('daymark-crew')
const $ = (selector) => root.querySelector(selector)
const $$ = (selector) => [...root.querySelectorAll(selector)]
const dialog = $('[data-panel]')
const panelBody = $('[data-panel-body]')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const banner = createFeaturedBanner($('[data-featured-banner]'), reducedMotion)
const crew = $('[data-crew]')
const crewMain = $('[data-crew-main]')
const crewStage = $('[data-crew-stage]')
const crewRoster = $('[data-crew-roster]')
const crewDetail = $('[data-crew-detail]')
const crewAdd = $('[data-crew-add]')
const crewText = {
  en: { squad: 'The Home Crew', details: 'View product', play: 'Tap to animate', prev: 'Previous character', next: 'Next character', select: 'Choose a character', scene: 'Shop the comic scene', specs: 'Product specs', pack: 'Wholesale case' },
  de: { squad: 'Die Alltagscrew', details: 'Produkt ansehen', play: 'Figur antippen', prev: 'Vorherige Figur', next: 'Nächste Figur', select: 'Figur wählen', scene: 'Im Comic stöbern', specs: 'Produktdetails', pack: 'Großhandelskarton' },
  ru: { squad: 'Команда для дома', details: 'О товаре', play: 'Оживить героя', prev: 'Предыдущий герой', next: 'Следующий герой', select: 'Выбрать героя', scene: 'Загляните в комикс', specs: 'Характеристики', pack: 'Оптовая упаковка' },
  zh: { squad: '日用品小队', details: '查看商品', play: '点我动一动', prev: '上一个角色', next: '下一个角色', select: '选择角色', scene: '逛逛漫画小店', specs: '商品规格', pack: '批发装箱' }
}
const crewInfo = {
  mug: { icon: 'crew-sun', en: ['Sunny', 'ceramic mug', 'A cheerful ceramic mug for your first sip of the day.', 'Glazed ceramic · 350 ml'], de: ['Sunny', 'Keramikbecher', 'Ein fröhlicher Keramikbecher für den ersten Schluck des Tages.', 'Glasierte Keramik · 350 ml'], ru: ['Санни', 'кружка', 'Керамическая кружка для первого глотка кофе с утра.', 'Глазурованная керамика · 350 мл'], zh: ['晴天', '陶瓷杯', '带着笑脸的陶瓷杯，给早晨的第一口咖啡添点好心情。', '釉面陶瓷 · 350 毫升'] },
  box: { icon: 'crew-pop', en: ['Pop', 'storage box', 'A bright, stackable home for the little things on your desk.', 'Polypropylene · 24 × 16 × 10 cm'], de: ['Pop', 'Aufbewahrungsbox', 'Eine bunte, stapelbare Box für die Kleinigkeiten auf deinem Tisch.', 'Polypropylen · 24 × 16 × 10 cm'], ru: ['Поп', 'контейнер', 'Яркий контейнер, в котором мелочи на столе найдут своё место.', 'Полипропилен · 24 × 16 × 10 см'], zh: ['糖果', '收纳盒', '把桌上的零碎小物装进彩色盒子，还可以叠起来省空间。', '聚丙烯 · 24 × 16 × 10 厘米'] },
  pump: { icon: 'crew-bubble', en: ['Bubble', 'soap pump', 'A refillable little helper for the bathroom or kitchen sink.', 'Refillable bottle · 300 ml'], de: ['Bubble', 'Seifenspender', 'Ein nachfüllbarer Helfer für das Bad oder die Küche.', 'Nachfüllbarer Behälter · 300 ml'], ru: ['Бабл', 'дозатор', 'Многоразовый дозатор для мыла на кухне или в ванной.', 'Многоразовый флакон · 300 мл'], zh: ['泡泡', '洗手液瓶', '可以反复灌装的按压瓶，厨房水槽和浴室都用得上。', '可重复灌装 · 300 毫升'] }
}
const languageNames = { en: 'English', de: 'Deutsch', ru: 'Русский', zh: '简体中文' }
const announcementTitles = { en: 'Store announcements', de: 'Shop-Mitteilungen', ru: 'Объявления магазина', zh: '商城公告' }
const countries = {
  US: { currency: 'USD', names: { en: 'United States', de: 'USA', ru: 'США', zh: '美国' } },
  DE: { currency: 'EUR', names: { en: 'Germany', de: 'Deutschland', ru: 'Германия', zh: '德国' } },
  RU: { currency: 'RUB', names: { en: 'Russia', de: 'Russland', ru: 'Россия', zh: '俄罗斯' } }
}
const messages = {
  en: {
    admin: 'Admin sign-in',
    shop: 'Shop', wholesale: 'Wholesale', home: 'Home essentials', hero1: 'Good stuff.', hero2: 'Good mood.', lede: 'Practical little things that add color to your everyday.', browse: 'Explore the shop', quote: 'Wholesale quote', tap: 'Tap a + to shop the scene', shelf: 'Shop the shelf', all: 'All', kitchen: 'Kitchen', storage: 'Storage', bath: 'Bath', categories: 'Product categories', bulkTitle: 'Stocking your shelves?', bulkText: 'Select a product and quantity to request wholesale pricing.', bag: 'Shopping bag', settings: 'Language & ship-to country', language: 'Site language', country: 'Ship to', apply: 'Apply', close: 'Close', units: 'Units per case', price: 'Retail price', add: 'Add to bag', remove: 'Remove one', total: 'Subtotal', empty: 'Your bag is empty.', product: 'Product', choose: 'Choose a product', cases: 'Cases', added: 'Added to your bag', shown: 'Products shown', view: 'View product'
  },
  de: {
    admin: 'Verwaltung',
    shop: 'Shop', wholesale: 'Großhandel', home: 'Haushaltswaren', hero1: 'Gute Dinge.', hero2: 'Gute Laune.', lede: 'Praktische Kleinigkeiten, die Farbe in deinen Alltag bringen.', browse: 'Zum Shop', quote: 'Angebot anfragen', tap: 'Produkte über + entdecken', shelf: 'Für dein Zuhause', all: 'Alle', kitchen: 'Küche', storage: 'Aufbewahrung', bath: 'Bad', categories: 'Produktkategorien', bulkTitle: 'Du kaufst fürs Geschäft ein?', bulkText: 'Wähle einen Artikel und die Kartonanzahl für deine Großhandelsanfrage.', bag: 'Warenkorb', settings: 'Sprache und Lieferland', language: 'Sprache', country: 'Lieferland', apply: 'Übernehmen', close: 'Schließen', units: 'Stück pro Karton', price: 'Einzelpreis', add: 'In den Warenkorb', remove: 'Ein Stück entfernen', total: 'Zwischensumme', empty: 'Dein Warenkorb ist leer.', product: 'Produkt', choose: 'Produkt auswählen', cases: 'Kartons', added: 'Zum Warenkorb hinzugefügt', shown: 'Angezeigte Produkte', view: 'Produkt ansehen'
  },
  ru: {
    admin: 'Вход для сотрудников',
    shop: 'Магазин', wholesale: 'Оптом', home: 'Товары для дома', hero1: 'Яркие вещи.', hero2: 'Радость дома.', lede: 'Практичные мелочи, которые добавят красок в каждый день.', browse: 'Смотреть каталог', quote: 'Узнать оптовую цену', tap: 'Нажмите +, чтобы открыть товар', shelf: 'Товары для дома', all: 'Все', kitchen: 'Кухня', storage: 'Хранение', bath: 'Ванная', categories: 'Категории товаров', bulkTitle: 'Закупаете для магазина?', bulkText: 'Выберите товар и количество коробок, чтобы отправить оптовый запрос.', bag: 'Корзина', settings: 'Язык и страна доставки', language: 'Язык сайта', country: 'Страна доставки', apply: 'Применить', close: 'Закрыть', units: 'Штук в коробке', price: 'Розничная цена', add: 'В корзину', remove: 'Убрать одну штуку', total: 'Подытог', empty: 'Корзина пока пуста.', product: 'Товар', choose: 'Выберите товар', cases: 'Коробки', added: 'Добавлено в корзину', shown: 'Товаров показано', view: 'Открыть товар'
  },
  zh: {
    admin: '管理后台',
    shop: '商城', wholesale: '批发', home: '日用百货', hero1: '日常好物，', hero2: '天天好心情。', lede: '给厨房、浴室和收纳角落添一点色彩。', browse: '逛逛商城', quote: '批发询价', tap: '点一下 +，看看这件商品', shelf: '逛逛货架', all: '全部', kitchen: '厨房', storage: '收纳', bath: '浴室', categories: '商品分类', bulkTitle: '为你的店铺采购？', bulkText: '选择商品、采购数量和目的地，提交批发询盘。', bag: '购物袋', settings: '语言与配送国家', language: '页面语言', country: '配送国家', apply: '应用', close: '关闭', units: '每箱件数', price: '零售价', add: '加入购物袋', remove: '减少一件', total: '商品小计', empty: '购物袋还是空的。', product: '商品', choose: '选择商品', cases: '采购箱数', added: '已加入购物袋', shown: '展示商品数', view: '查看商品'
  }
}
const artwork = { kitchen: ['mug', '#ffd565'], storage: ['box', '#a7eede'], bath: ['pump', '#d9c5ff'] }
const inquiryText = {
  en: { contact: 'Contact name', email: 'Email', note: 'Message (optional)', send: 'Send inquiry', sent: 'Inquiry received',
    failed: 'We could not send your inquiry. Please try again.', unavailable: 'This product is no longer available.',
    limited: 'Too many submissions. Please wait and try again.', loading: 'Loading products…',
    catalogError: 'The catalog could not load. Please refresh the page.', empty: 'No products are available here.' },
  de: { contact: 'Name', email: 'E-Mail', note: 'Nachricht (optional)', send: 'Anfrage senden', sent: 'Anfrage erhalten',
    failed: 'Die Anfrage konnte nicht gesendet werden. Bitte versuche es erneut.', unavailable: 'Dieser Artikel ist nicht mehr verfügbar.',
    limited: 'Zu viele Anfragen. Bitte versuche es später erneut.', loading: 'Artikel werden geladen…',
    catalogError: 'Der Katalog konnte nicht geladen werden. Bitte lade die Seite neu.', empty: 'Hier sind keine Artikel verfügbar.' },
  ru: { contact: 'Имя', email: 'Электронная почта', note: 'Сообщение (необязательно)', send: 'Отправить запрос', sent: 'Запрос получен',
    failed: 'Не удалось отправить запрос. Попробуйте ещё раз.', unavailable: 'Этот товар больше недоступен.',
    limited: 'Слишком много запросов. Попробуйте позже.', loading: 'Загрузка товаров…',
    catalogError: 'Не удалось загрузить каталог. Обновите страницу.', empty: 'Здесь нет доступных товаров.' },
  zh: { contact: '联系人', email: '联系邮箱', note: '采购备注（选填）', send: '提交批发询盘', sent: '询盘已收到',
    failed: '询盘提交失败，请重试。', unavailable: '该商品已下架，请刷新后选择其他商品。',
    limited: '提交过于频繁，请稍后重试。', loading: '正在加载商品…',
    catalogError: '商品加载失败，请刷新页面。', empty: '暂时没有在售商品。' }
}
let products = []
let featuredSkus = []
let bannerImages = []
let catalogStatus = 'loading'
const state = { lang: 'zh', country: 'US', filter: 'all', featured: null, bag: {} }
let activePanel
let trigger
let swipeStart
let lastSwipe = -Infinity
let submission
let submitting = false
let announcementRequest = 0

function localize(key) { return messages[state.lang][key] }
function itemName(product) { return product.names[state.lang] }
function findItem(id) { return products.find((product) => product.id === id) }
function price(amount) { return new Intl.NumberFormat(state.lang, { style: 'currency', currency: countries[state.country].currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount) }
function selected(value, current) { return value === current ? ' selected' : '' }
function crewArt(item) { return `<svg viewBox="0 0 320 260" aria-hidden="true" focusable="false"><use href="#${crewInfo[item.art].icon}"></use></svg>` }

function escapeMarkup(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character])
}

function featuredProducts() {
  const catalog = new Map(products.map(product => [product.id, product]))
  return featuredSkus.map(sku => catalog.get(sku)).filter(Boolean)
}

async function loadFeatured() {
  try {
    const response = await fetch('/api/storefront/featured', { cache: 'no-store' })
    if (!response.ok) return
    const { mode, skus, images } = await response.json()
    featuredSkus = mode === 'PRODUCTS' ? skus : []
    bannerImages = mode === 'IMAGES' ? images : []
    renderFeatured()
  } catch {
    // The product catalog remains available when recommendations cannot load.
  }
}

function catalogItem(item) {
  const category = item.category.toLowerCase()
  const [art, color] = artwork[category]
  return {
    id: item.sku, category, art: Object.hasOwn(crewInfo, item.sku) ? item.sku : art, color,
    names: { zh: item.nameZh, en: item.nameEn, de: item.nameDe, ru: item.nameRu },
    cover: item.cover,
    description: item.description, specs: item.specs, pack: item.unitsPerCase,
    price: { US: item.usdPrice, DE: item.eurPrice, RU: item.rubPrice }
  }
}

async function loadCatalog() {
  try {
    const response = await fetch('/api/storefront/products', { cache: 'no-store' })
    if (!response.ok) throw new Error('Catalog request failed')
    products = (await response.json()).map(catalogItem)
    catalogStatus = ''
    restore()
  } catch {
    catalogStatus = 'catalogError'
  }
  render()
}

async function loadAnnouncements() {
  const request = ++announcementRequest
  const language = state.lang
  const section = $('[data-announcements]')
  section.hidden = true
  try {
    const response = await fetch(`/api/storefront/announcements?language=${language.toUpperCase()}`, { cache: 'no-store' })
    if (!response.ok) return
    const announcements = await response.json()
    if (request !== announcementRequest || !announcements.length) return
    $('[data-announcements-title]').textContent = announcementTitles[language]
    $('[data-announcements-list]').replaceChildren(...announcements.map(({ title, content }) => {
      const item = document.createElement('details')
      const summary = document.createElement('summary')
      const body = document.createElement('p')
      summary.textContent = title
      body.textContent = content
      item.append(summary, body)
      return item
    }))
    section.hidden = false
  } catch {
    // Announcements are optional. Catalog and inquiry functions remain available.
  }
}

function remember() {
  try {
    const saved = catalogStatus ? JSON.parse(localStorage.getItem(storageKey)) : state
    localStorage.setItem(storageKey, JSON.stringify({ ...saved, lang: state.lang, country: state.country }))
  } catch {
    // The storefront can still run when browser storage is unavailable.
  }
}

function restore() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(storageKey))
  } catch {
    return
  }
  if (!saved || typeof saved !== 'object') return
  const { lang, country, filter } = saved
  if (Object.hasOwn(languageNames, lang)) state.lang = lang
  if (Object.hasOwn(countries, country)) state.country = country
  if (filter === 'all' || products.some((product) => product.category === filter)) state.filter = filter
  state.bag = readPreferences().bag
}

function countBag() {
  $('[data-count]').textContent = Object.values(state.bag).reduce((sum, count) => sum + count, 0)
}

function showProducts() {
  $$('[data-filter]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === state.filter)))
  const visible = products.filter((product) => state.filter === 'all' || product.category === state.filter)
  const notice = $('[data-catalog-status]')
  notice.hidden = !catalogStatus && visible.length > 0
  notice.textContent = notice.hidden ? '' : inquiryText[state.lang][catalogStatus || 'empty']
  $('[data-grid]').innerHTML = visible.map((product, index) => {
    const name = escapeMarkup(itemName(product))
    const href = productUrl(product.id)
    const image = product.cover
      ? `<img loading="lazy" src="${escapeMarkup(product.cover)}" alt="">`
      : crewArt(product)
    return `
    <article class="pp-card" style="--index:${index};--product-color:${product.color}">
      <a class="pp-product-art cursor-interaction" href="${href}" aria-label="${localize('view')} · ${name}">${image}</a>
      <div class="pp-item-info"><div><h3><a href="${href}">${name}</a></h3><p class="pp-price">${price(product.price[state.country])}</p></div><button type="button" class="pp-btn pp-plus cursor-interaction" data-act="add" data-id="${product.id}" aria-label="${localize('add')} · ${name}">+</button></div>
    </article>`
  }).join('')
  return visible.length
}

function featuredImage(item) {
  return item.cover ? `<img src="${escapeMarkup(item.cover)}" alt="">` : crewArt(item)
}

function characterName(item) {
  return Object.hasOwn(crewInfo, item.id) ? crewInfo[item.id][state.lang][0] : ''
}

function renderFeatured() {
  banner.show(bannerImages, state.lang)
  renderCrew()
}

function renderCrew() {
  const words = crewText[state.lang]
  const featured = featuredProducts()
  crew.hidden = featured.length === 0
  if (crew.hidden) return
  const item = featured.find(({ id }) => id === state.featured) || featured[0]
  state.featured = item.id
  const name = characterName(item)
  const defaultDescription = name ? crewInfo[item.id][state.lang][2] : ''
  crew.dataset.featured = item.id
  $$('[data-crew-text]').forEach((element) => { element.textContent = words[element.dataset.crewText] })
  $('[data-crew-category]').textContent = localize(item.category)
  const fullName = itemName(item)
  const hasCharacterName = name && fullName.startsWith(name)
  $('[data-crew-name]').textContent = hasCharacterName ? name : fullName
  $('[data-crew-label]').textContent = hasCharacterName ? fullName.slice(name.length).trim() : ''
  const description = $('[data-crew-desc]')
  description.textContent = item.description || defaultDescription
  description.hidden = !description.textContent
  $('[data-crew-price]').textContent = price(item.price[state.country])
  $('[data-crew-index]').textContent = `${String(featured.indexOf(item) + 1).padStart(2, '0')} / ${String(featured.length).padStart(2, '0')}`
  $('[data-crew-art]').innerHTML = featuredImage(item)
  crewRoster.setAttribute('aria-label', words.select)
  $('[data-act="crew-prev"]').setAttribute('aria-label', words.prev)
  $('[data-act="crew-next"]').setAttribute('aria-label', words.next)
  crewDetail.href = productUrl(item.id)
  crewAdd.dataset.id = item.id
  $('[data-act="crew-prev"]').disabled = featured.length === 1
  $('[data-act="crew-next"]').disabled = featured.length === 1
  const previousButtons = [...crewRoster.children]
  const bySku = new Map(previousButtons.map(button => [button.dataset.id, button]))
  const buttons = featured.map(product => {
    const button = bySku.get(product.id) || document.createElement('button')
    button.type = 'button'
    button.className = 'pp-btn dc-role cursor-interaction'
    button.dataset.act = 'crew-select'
    button.dataset.id = product.id
    button.style.setProperty('--role-fill', product.color)
    button.setAttribute('aria-pressed', String(product.id === item.id))
    const label = characterName(product) || itemName(product)
    const markup = `${featuredImage(product)}<span class="dc-role-label">${escapeMarkup(label)}</span>`
    if (button.innerHTML !== markup) button.innerHTML = markup
    return button
  })
  if (buttons.length !== previousButtons.length || buttons.some((button, index) => button !== previousButtons[index])) {
    crewRoster.replaceChildren(...buttons)
  }
}

function playCrew() {
  if (reducedMotion.matches) return
  crewMain.classList.remove('dc-enter')
  crewStage.classList.remove('dc-play')
  void crewStage.offsetWidth
  crewStage.classList.add('dc-play')
}

function selectCrew(id, direction = 1) {
  if (state.featured === id) return
  state.featured = id
  crewStage.classList.remove('dc-play')
  crewMain.classList.remove('dc-enter')
  renderCrew()
  if (!reducedMotion.matches) {
    crewMain.style.setProperty('--crew-direction', `${direction * 29}px`)
    void crewMain.offsetWidth
    crewMain.classList.add('dc-enter')
  }
  $('[data-crew-status]').textContent = itemName(findItem(id))
  const current = crewRoster.querySelector('[aria-pressed="true"]')
  if (!current) return
  const viewport = crewRoster.getBoundingClientRect()
  const bounds = current.getBoundingClientRect()
  if (bounds.left < viewport.left) crewRoster.scrollLeft += bounds.left - viewport.left - 4
  if (bounds.right > viewport.right) crewRoster.scrollLeft += bounds.right - viewport.right + 4
}

function stepCrew(direction) {
  const featured = featuredProducts()
  if (featured.length < 2) return
  const index = featured.findIndex(({ id }) => id === state.featured)
  selectCrew(featured[(index + direction + featured.length) % featured.length].id, direction)
}

function render() {
  document.documentElement.lang = state.lang
  document.title = `Daymark · ${localize('shop')}`
  $$('[data-text]').forEach((element) => { element.textContent = localize(element.dataset.text) })
  $('[data-locale]').textContent = `${state.lang.toUpperCase()} · ${state.country}`
  $('[data-act="settings"]').setAttribute('aria-label', localize('settings'))
  $('[data-act="close"]').setAttribute('aria-label', localize('close'))
  $('[data-filters]').setAttribute('aria-label', localize('categories'))
  $('[data-nav]').setAttribute('aria-label', localize('shop'))
  $('[data-comic]').hidden = !['mug', 'box', 'pump'].some(findItem)
  $$('.pp-pin').forEach((button) => {
    const item = findItem(button.dataset.id)
    button.hidden = !item
    if (item) button.setAttribute('aria-label', `${localize('view')} · ${itemName(item)}`)
  })
  $$('.pp-scene [data-pop-art]').forEach((character) => {
    const id = character.dataset.popArt === 'bin' ? 'box' : character.dataset.popArt
    character.toggleAttribute('hidden', !findItem(id))
  })
  $('[data-wholesale]').hidden = !products.length
  $$('[data-act="quote"]').forEach((button) => { button.disabled = !products.length })
  renderFeatured()
  showProducts()
  countBag()
}

function localPoint(element) {
  const bounds = root.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top }
}

function sparkle(source) {
  if (reducedMotion.matches) return
  const point = localPoint(source)
  const angles = [-150, -115, -75, -35, 8, 160]
  angles.forEach((angle, index) => {
    const spark = document.createElement('span')
    spark.className = 'pp-spark'
    spark.setAttribute('aria-hidden', 'true')
    spark.textContent = index % 2 ? '✦' : '✧'
    spark.style.left = `${point.x - 7}px`
    spark.style.top = `${point.y - 10}px`
    root.append(spark)
    const radians = angle * Math.PI / 180
    const dx = Math.cos(radians) * (28 + index * 3)
    const dy = Math.sin(radians) * (25 + index * 2)
    spark.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${dx * .5}px,${dy * .5}px) scale(1.15)`, opacity: 1, offset: .42 }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0 }], { duration: 420 + 18 * index, easing: 'ease-out' }).finished.then(() => spark.remove())
  })
}

function flyToBag(source) {
  if (reducedMotion.matches) return
  const bag = $('[data-cart]')
  const from = localPoint(source)
  const to = localPoint(bag)
  const dx = to.x - from.x
  const dy = to.y - from.y
  const star = document.createElement('span')
  star.className = 'pp-fly'
  star.setAttribute('aria-hidden', 'true')
  star.textContent = '✦'
  star.style.left = `${from.x - 19}px`
  star.style.top = `${from.y - 19}px`
  root.append(star)
  star.animate([{ transform: 'scale(.7)' }, { transform: `translate(${dx * .43 + 14}px,${dy * .4 - 38}px) rotate(60deg) scale(1.03)`, offset: .53 }, { transform: `translate(${dx}px,${dy}px) rotate(150deg) scale(.26)`, opacity: .15 }], { duration: 490, easing: 'cubic-bezier(.25,.62,.35,1)' }).finished.then(() => {
    star.remove()
    bag.classList.remove('pp-bump')
    void bag.offsetWidth
    bag.classList.add('pp-bump')
  })
}

function renderBag() {
  const entries = Object.entries(state.bag)
  if (!entries.length) {
    panelBody.innerHTML = `<p>${localize('empty')}</p>`
    return
  }
  const words = commerceText[state.lang]
  const items = products.filter(({ id }) => Object.hasOwn(state.bag, id))
  if (!items.length) {
    panelBody.innerHTML = `<p>${words.gone}</p><a class="pp-btn pp-ink pp-checkout" href="/shop/checkout.html">${words.checkout}</a>`
    return
  }
  const total = items.reduce((sum, item) => sum + item.price[state.country] * state.bag[item.id], 0)
  panelBody.innerHTML = `<ul class="pp-lines">${items.map((item) => {
    const name = escapeMarkup(itemName(item))
    return `<li><div><strong>${name}</strong><div>${price(item.price[state.country])}</div></div><div class="pp-step"><button type="button" class="pp-btn pp-paper cursor-interaction" data-act="less" data-id="${item.id}" aria-label="${localize('remove')} · ${name}">−</button><span>${state.bag[item.id]}</span><button type="button" class="pp-btn pp-paper cursor-interaction" data-act="more" data-id="${item.id}" aria-label="${localize('add')} · ${name}">+</button></div></li>`
  }).join('')}</ul><p class="pp-total"><span>${localize('total')}</span><span>${price(total)}</span></p>
    <a class="pp-btn pp-ink pp-checkout" href="/shop/checkout.html">${words.checkout}</a>`
}

function placeDialog() {
  const first = trigger.getBoundingClientRect().top + scrollY
  const limit = root.getBoundingClientRect().bottom + scrollY
  const height = dialog.open ? dialog.offsetHeight : 350
  dialog.style.setProperty('--top', `${Math.round(Math.max(10, Math.min(first, limit - height - 12)))}px`)
}

function open(kind, source, item) {
  if (kind === 'quote' && !products.length) return
  if (!dialog.open) trigger = source
  activePanel = kind
  dialog.toggleAttribute('data-inquiry', kind === 'quote')
  $('[data-panel-title]').textContent = localize(kind)
  if (kind === 'bag') renderBag()
  if (kind === 'settings') {
    panelBody.innerHTML = `<form class="pp-fields" data-form="settings"><label>${localize('language')}<select name="language">${Object.entries(languageNames).map(([id, label]) => `<option lang="${id}" value="${id}"${selected(id, state.lang)}>${label}</option>`).join('')}</select></label><label>${localize('country')}<select name="country">${Object.entries(countries).map(([id, market]) => `<option value="${id}"${selected(id, state.country)}>${market.names[state.lang]} · ${market.currency}</option>`).join('')}</select></label><button type="button" data-act="apply" class="pp-btn pp-ink cursor-interaction">${localize('apply')}</button></form>`
  }
  if (kind === 'quote') {
    renderInquiryForm(item)
  }
  if (kind !== 'quote') placeDialog()
  if (!dialog.open) dialog.showModal()
  if (kind !== 'quote') placeDialog()
  $('[data-act="close"]').focus({ preventScroll: true })
}

function renderInquiryForm(item) {
  const words = inquiryText[state.lang]
  const options = products.map((product) =>
    `<option value="${product.id}"${selected(product.id, item?.id)}>${escapeMarkup(itemName(product))}</option>`
  ).join('')
  const destinations = Object.entries(countries).map(([id, market]) =>
    `<option value="${id}"${selected(id, state.country)}>${market.names[state.lang]}</option>`
  ).join('')
  panelBody.innerHTML = `
    <form class="pp-fields" data-form="quote">
      <label>${localize('product')}<select required name="sku"><option value="">${localize('choose')}</option>${options}</select></label>
      <label>${localize('cases')}<input name="cases" type="number" value="1" min="1" max="9999" required></label>
      <label>${localize('country')}<select name="country">${destinations}</select></label>
      <label>${words.contact}<input name="contactName" autocomplete="name" maxlength="100" required></label>
      <label>${words.email}<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
      <label>${words.note}<textarea name="message" rows="2" maxlength="1000"></textarea></label>
      <button type="submit" class="pp-btn pp-ink cursor-interaction">${words.send}</button>
      <p role="status" class="pp-confirm" hidden></p>
    </form>`
}

function apply(form) {
  if (!form || form.dataset.form !== activePanel || !form.reportValidity()) return
  const fields = new FormData(form)
  if (activePanel === 'settings') {
    state.lang = fields.get('language')
    state.country = fields.get('country')
    dialog.close()
    render()
    remember()
    loadAnnouncements()
  }
  if (activePanel === 'quote') submitInquiry(form, fields)
}

async function submitInquiry(form, fields) {
  const button = form.querySelector('[type="submit"]')
  if (submitting || button.disabled) return
  const words = inquiryText[state.lang]
  const status = form.querySelector('[role="status"]')
  const data = {
    sku: fields.get('sku'),
    cases: Number(fields.get('cases')),
    country: fields.get('country'),
    contactName: fields.get('contactName').trim(),
    email: fields.get('email').trim(),
    message: fields.get('message').trim()
  }
  if (!data.contactName) {
    form.elements.contactName.focus()
    return
  }
  submitting = true
  button.disabled = true
  status.hidden = true
  let sent = false
  try {
    const payload = JSON.stringify(data)
    if (submission?.payload !== payload) {
      submission = { payload, id: newRequestId() }
    }
    const response = await fetch('/api/storefront/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, requestId: submission.id })
    })
    if (!response.ok) {
      status.textContent = response.status === 404 ? words.unavailable
        : response.status === 429 ? words.limited : words.failed
    } else {
      const receipt = await response.json()
      status.textContent = `${words.sent} · #${receipt.id}`
      submission = undefined
      sent = true
    }
  } catch {
    status.textContent = words.failed
  } finally {
    status.toggleAttribute('data-error', !sent)
    status.hidden = false
    button.disabled = sent
    submitting = false
  }
}

function changeBag(item, delta) {
  const oldQuantity = Object.hasOwn(state.bag, item.id) ? state.bag[item.id] : 0
  const quantity = Math.min(99, oldQuantity + delta)
  if (quantity > 0) state.bag[item.id] = quantity
  else delete state.bag[item.id]
  countBag()
  if (delta > 0) $('[data-live]').textContent = `${localize('added')} · ${itemName(item)} (${quantity})`
  remember()
}

$$('.pp-scene [data-pop-art]').forEach((character) => character.classList.add('cursor-interaction'))

root.addEventListener('click', (event) => {
  const character = event.target.closest('[data-pop-art]')
  const characterId = character?.dataset.popArt === 'bin' ? 'box' : character?.dataset.popArt
  const button = characterId ? $(`.pp-pin[data-id="${characterId}"]`) : event.target.closest('button')
  if (!button || button.hidden || !root.contains(button)) return
  const { act, filter, id } = button.dataset
  const item = findItem(id)
  if (filter && filter !== state.filter) {
    state.filter = filter
    $('[data-live]').textContent = `${localize('shown')} · ${showProducts()}`
    remember()
  }
  if (act === 'shop') $('[data-shop]').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' })
  if (act === 'crew-play' && performance.now() - lastSwipe > 400) playCrew()
  if (act === 'crew-prev') stepCrew(-1)
  if (act === 'crew-next') stepCrew(1)
  if (act === 'crew-select') {
    if (state.featured === id) playCrew()
    else selectCrew(id, featuredSkus.indexOf(id) > featuredSkus.indexOf(state.featured) ? 1 : -1)
  }
  if (act === 'detail' && item) {
    window.location.assign(productUrl(item.id))
    return
  }
  if (['settings', 'bag', 'quote'].includes(act)) open(act, button, item)
  if (act === 'close') dialog.close()
  if (act === 'apply') apply(button.form)
  if (act === 'add' && item) {
    changeBag(item, 1)
    if (dialog.open) open('bag', button, item)
    else {
      sparkle(button)
      flyToBag(button)
    }
  }
  if (['more', 'less'].includes(act) && item) {
    changeBag(item, act === 'more' ? 1 : -1)
    renderBag();
    (panelBody.querySelector(`[data-act="${act}"][data-id="${id}"]`) || $('[data-act="close"]')).focus({ preventScroll: true })
  }
})
root.addEventListener('submit', (event) => { event.preventDefault(); apply(event.target) })
root.addEventListener('keydown', (event) => {
  if (event.target.closest('[data-crew-keys]') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    stepCrew(event.key === 'ArrowLeft' ? -1 : 1)
    crewRoster.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
    return
  }
})
crewStage.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || !event.isPrimary) return
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY }
})
crewStage.addEventListener('pointercancel', () => { swipeStart = undefined })
crewStage.addEventListener('pointerup', (event) => {
  if (!swipeStart || event.pointerId !== swipeStart.id) return
  const dx = event.clientX - swipeStart.x
  const dy = event.clientY - swipeStart.y
  swipeStart = undefined
  if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.6) return
  lastSwipe = performance.now()
  stepCrew(dx < 0 ? 1 : -1)
})
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return
  const { left, top, right, bottom } = dialog.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close()
})
dialog.addEventListener('close', () => {
  if (dialog.open) return
  activePanel = ''
  if (trigger?.isConnected) trigger.focus({ preventScroll: true })
})
window.addEventListener('pageshow', event => {
  if (!event.persisted) return
  const previousLanguage = state.lang
  restore()
  render()
  loadFeatured()
  if (dialog.open && activePanel === 'bag') renderBag()
  if (state.lang !== previousLanguage) loadAnnouncements()
})
restore()
render()
loadCatalog()
loadFeatured()
loadAnnouncements()
