const bannerText = {
  zh: { title: '首页轮播', image: '轮播图', prev: '上一张', next: '下一张', pause: '暂停轮播', play: '播放轮播' },
  en: { title: 'Featured banners', image: 'Banner', prev: 'Previous image', next: 'Next image', pause: 'Pause carousel', play: 'Play carousel' },
  de: { title: 'Startseitenbanner', image: 'Banner', prev: 'Vorheriges Bild', next: 'Nächstes Bild', pause: 'Karussell pausieren', play: 'Karussell starten' },
  ru: { title: 'Баннеры магазина', image: 'Баннер', prev: 'Предыдущее фото', next: 'Следующее фото', pause: 'Остановить показ', play: 'Запустить показ' }
}

export function createFeaturedBanner(section, reducedMotion) {
  const photo = section.querySelector('img')
  const controls = section.querySelector('[data-banner-controls]')
  const previous = section.querySelector('[data-banner-prev]')
  const next = section.querySelector('[data-banner-next]')
  const play = section.querySelector('[data-banner-play]')
  const position = section.querySelector('[data-banner-position]')
  let images = []
  let index = 0
  let words = bannerText.zh
  let paused = reducedMotion.matches
  let hovering = false
  let timer

  function setPosition(offset) {
    index = (index + offset + images.length) % images.length
    render()
  }

  function render() {
    section.hidden = !images.length
    if (section.hidden) return
    section.setAttribute('aria-label', words.title)
    if (photo.getAttribute('src') !== images[index]) photo.src = images[index]
    photo.alt = `${words.image} ${index + 1}`
    controls.hidden = images.length < 2
    previous.setAttribute('aria-label', words.prev)
    next.setAttribute('aria-label', words.next)
    play.setAttribute('aria-label', paused ? words.play : words.pause)
    play.textContent = paused ? '▶' : 'Ⅱ'
    position.textContent = `${index + 1} / ${images.length}`
  }

  function schedule() {
    clearInterval(timer)
    if (!paused && !hovering && !document.hidden && images.length > 1) {
      timer = setInterval(() => setPosition(1), 5000)
    }
  }

  function setPaused(value) {
    paused = value
    render()
    schedule()
  }

  play.addEventListener('click', () => setPaused(!paused))
  previous.addEventListener('click', () => {
    setPosition(-1)
    schedule()
  })
  next.addEventListener('click', () => {
    setPosition(1)
    schedule()
  })
  section.addEventListener('focusin', event => {
    if (!section.contains(event.relatedTarget) && event.target !== play) setPaused(true)
  })
  section.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return
    hovering = true
    schedule()
  })
  section.addEventListener('pointerleave', () => {
    hovering = false
    schedule()
  })
  reducedMotion.addEventListener('change', event => setPaused(event.matches))
  document.addEventListener('visibilitychange', schedule)

  return {
    show(urls, language) {
      words = bannerText[language]
      if (urls.length !== images.length || urls.some((url, position) => images[position] !== url)) {
        images = urls
        index = 0
        schedule()
      }
      render()
    }
  }
}
