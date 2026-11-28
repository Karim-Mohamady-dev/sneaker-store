import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Clock, MagnifyingGlass, Minus, Plus, ShoppingBag, Sneaker, Timer, Trash, X } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Cat = 'running' | 'basketball' | 'lifestyle' | 'skate'
type Brand = 'VOLT' | 'STRIDE' | 'KINETIC'
type ColorOpt = { en: string; ar: string; main: string; accent: string; sole: string }
type SizeOpt = { label: string; out: boolean }
type Product = { id: string; nameKey: string; descKey: string; cat: Cat; brand: Brand; price: number; colors: ColorOpt[]; sizes: SizeOpt[]; featured: boolean }
type CartItem = { id: string; size: string; colorName: string; colorMain: string; qty: number; price: number }

const SIZES = (out: string[]): SizeOpt[] => ['40', '41', '42', '43', '44', '45', '46'].map((label) => ({ label, out: out.includes(label) }))

const PRODUCTS: Product[] = [
  { id: 'aero-run', nameKey: 'p1Name', descKey: 'p1Desc', cat: 'running', brand: 'VOLT', price: 120, featured: true, sizes: SIZES(['44']), colors: [
    { en: 'Volt Lime', ar: 'ليموني فولت', main: '#c8f31d', accent: '#111118', sole: '#ffffff' },
    { en: 'Crimson', ar: 'قرمزي', main: '#e63946', accent: '#ffffff', sole: '#111118' },
    { en: 'Ocean', ar: 'محيطي', main: '#2563eb', accent: '#ffffff', sole: '#f4f1ec' } ] },
  { id: 'court-king', nameKey: 'p2Name', descKey: 'p2Desc', cat: 'basketball', brand: 'VOLT', price: 185, featured: true, sizes: SIZES(['40', '46']), colors: [
    { en: 'Royal', ar: 'ملكي', main: '#1d4ed8', accent: '#ff4d00', sole: '#ffffff' },
    { en: 'Black / Volt', ar: 'أسود / فولت', main: '#111118', accent: '#c8f31d', sole: '#c8f31d' } ] },
  { id: 'cloud-walk', nameKey: 'p3Name', descKey: 'p3Desc', cat: 'lifestyle', brand: 'STRIDE', price: 95, featured: false, sizes: SIZES(['42']), colors: [
    { en: 'Sand', ar: 'رملي', main: '#d9c7a7', accent: '#8a6b3f', sole: '#ffffff' },
    { en: 'Sage', ar: 'مريمي', main: '#9caf88', accent: '#2f4a38', sole: '#f4f1ec' },
    { en: 'Blush', ar: 'وردي', main: '#f2b8c6', accent: '#7c2d3e', sole: '#ffffff' } ] },
  { id: 'street-deck', nameKey: 'p4Name', descKey: 'p4Desc', cat: 'skate', brand: 'KINETIC', price: 85, featured: false, sizes: SIZES(['45']), colors: [
    { en: 'Checker', ar: 'مربعات', main: '#111118', accent: '#ffffff', sole: '#ffffff' },
    { en: 'Ember', ar: 'جمر', main: '#ff4d00', accent: '#111118', sole: '#111118' },
    { en: 'Teal', ar: 'تركوازي', main: '#0d9488', accent: '#ffffff', sole: '#f4f1ec' } ] },
  { id: 'tempo-pro', nameKey: 'p5Name', descKey: 'p5Desc', cat: 'running', brand: 'STRIDE', price: 150, featured: true, sizes: SIZES(['41', '43']), colors: [
    { en: 'Solar', ar: 'شمسي', main: '#f59e0b', accent: '#111118', sole: '#ffffff' },
    { en: 'Midnight', ar: 'منتصف الليل', main: '#1e293b', accent: '#38bdf8', sole: '#ffffff' } ] },
  { id: 'high-top', nameKey: 'p6Name', descKey: 'p6Desc', cat: 'basketball', brand: 'KINETIC', price: 165, featured: false, sizes: SIZES(['40']), colors: [
    { en: 'Cream / Gum', ar: 'كريمي / صمغي', main: '#f4ead8', accent: '#b4532a', sole: '#c98a4b' },
    { en: 'Forest', ar: 'غابي', main: '#2f4a38', accent: '#c8f31d', sole: '#ffffff' },
    { en: 'Burgundy', ar: 'عنابي', main: '#7f1d2e', accent: '#ffffff', sole: '#f4f1ec' } ] },
  { id: 'retro-court', nameKey: 'p7Name', descKey: 'p7Desc', cat: 'lifestyle', brand: 'VOLT', price: 110, featured: false, sizes: SIZES(['46']), colors: [
    { en: 'Triple White', ar: 'أبيض كامل', main: '#ffffff', accent: '#111118', sole: '#ffffff' },
    { en: 'Navy / Red', ar: 'كحلي / أحمر', main: '#1e3a5f', accent: '#e63946', sole: '#ffffff' } ] },
  { id: 'trail-rush', nameKey: 'p8Name', descKey: 'p8Desc', cat: 'running', brand: 'STRIDE', price: 220, featured: true, sizes: SIZES(['42', '45']), colors: [
    { en: 'Moss', ar: 'طحلبي', main: '#5b6236', accent: '#ff4d00', sole: '#111118' },
    { en: 'Slate', ar: 'رمادي', main: '#475569', accent: '#c8f31d', sole: '#ffffff' },
    { en: 'Rust', ar: 'صدئ', main: '#b4532a', accent: '#111118', sole: '#f4f1ec' } ] },
]

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.min(255, Math.max(0, (n >> 16) + amt))
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt))
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt))
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/** Original side-profile sneaker illustration, recolored by colourway. */
function SneakerArt({ color, large }: { color: ColorOpt; large?: boolean }) {
  const dark = shade(color.main, -32)
  const light = shade(color.main, 26)
  const w = large ? 340 : 260
  return (
    <svg viewBox="0 0 340 150" width={w} height={large ? 150 : 122} role="img" aria-label="sneaker illustration">
      {/* sole */}
      <path d="M18 118 Q14 132 34 132 L306 132 Q330 132 328 118 L324 108 L24 108 Z" fill={color.sole} stroke="#111118" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 118 L324 118" stroke="#111118" strokeWidth="2" opacity="0.25" />
      <path d="M250 108 L324 108 L328 118 Q330 132 306 132 L262 132 Q246 120 250 108 Z" fill={color.accent} opacity="0.9" />
      {/* upper */}
      <path d="M28 108 C22 78 44 62 78 56 L128 46 C150 22 176 14 196 18 C214 22 222 40 232 56 C258 62 292 74 312 92 C322 100 324 104 324 108 Z" fill={color.main} stroke="#111118" strokeWidth="3" strokeLinejoin="round" />
      {/* heel + collar */}
      <path d="M28 108 C22 78 44 62 78 56 L88 72 C60 78 48 90 46 108 Z" fill={dark} opacity="0.55" />
      <path d="M128 46 C150 22 176 14 196 18 C206 20 212 28 216 36 C196 30 168 34 150 50 Z" fill={light} />
      {/* side stripe */}
      <path d="M96 96 C140 84 190 82 236 92 L228 104 C188 96 146 98 104 108 Z" fill={color.accent} stroke="#111118" strokeWidth="2" strokeLinejoin="round" />
      {/* laces */}
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={158 + i * 16} y1={44 + i * 3} x2={176 + i * 16} y2={50 + i * 3} stroke="#111118" strokeWidth="5" strokeLinecap="round" />
      ))}
      {/* eyelets + toe cap */}
      <circle cx="168" cy="52" r="3" fill="#111118" /><circle cx="184" cy="56" r="3" fill="#111118" /><circle cx="200" cy="60" r="3" fill="#111118" />
      <path d="M292 78 C306 84 318 94 324 108 L292 108 C296 98 294 88 292 78 Z" fill={dark} opacity="0.45" />
    </svg>
  )
}

function loadCart(): CartItem[] {
  try { const raw = localStorage.getItem('sneaker-store-cart'); return raw ? (JSON.parse(raw) as CartItem[]) : [] } catch { return [] }
}

function loadDropTarget(): number {
  try {
    const raw = localStorage.getItem('sneaker-store-drop-target')
    const n = raw ? Number(raw) : NaN
    if (Number.isFinite(n) && n > Date.now()) return n
  } catch { /* ignore */ }
  const target = Date.now() + 7 * 24 * 60 * 60 * 1000
  try { localStorage.setItem('sneaker-store-drop-target', String(target)) } catch { /* ignore */ }
  return target
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [brand, setBrand] = useState<'all' | Brand>('all')
  const [priceBand, setPriceBand] = useState<'any' | 'under120' | '120to170' | 'over170'>('any')
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [query, setQuery] = useState('')
  const [heroColor, setHeroColor] = useState(0)
  const [cardColor, setCardColor] = useState<Record<string, number>>({})
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const [selSize, setSelSize] = useState('')
  const [selColor, setSelColor] = useState(0)
  const [badgePop, setBadgePop] = useState(0)
  const [toast, setToast] = useState('')
  const [step, setStep] = useState<'cart' | 'form' | 'success'>('cart')
  const [orderNo, setOrderNo] = useState('')
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '' })
  const [formErr, setFormErr] = useState('')
  const [news, setNews] = useState('')
  const [newsMsg, setNewsMsg] = useState('')
  const [dropTarget] = useState<number>(loadDropTarget)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('sneaker-store-lang', lang) } catch { /* ignore */ }
  }, [lang])
  useEffect(() => { try { localStorage.setItem('sneaker-store-cart', JSON.stringify(cart)) } catch { /* ignore */ } }, [cart])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 2200); return () => clearTimeout(id) }, [toast])
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])

  const count = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0)
  const shipping = subtotal === 0 || subtotal >= 120 ? 0 : 8

  const remaining = Math.max(0, dropTarget - now)
  const cd = {
    d: Math.floor(remaining / 86400000),
    h: Math.floor((remaining % 86400000) / 3600000),
    m: Math.floor((remaining % 3600000) / 60000),
    s: Math.floor((remaining % 60000) / 1000),
  }

  const visible = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (brand !== 'all' && p.brand !== brand) return false
      if (priceBand === 'under120' && p.price >= 120) return false
      if (priceBand === '120to170' && (p.price < 120 || p.price > 170)) return false
      if (priceBand === 'over170' && p.price <= 170) return false
      if (query.trim()) {
        const q = query.trim().toLowerCase()
        const hay = (t(p.nameKey) + ' ' + t(p.descKey) + ' ' + p.brand + ' ' + p.id).toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    if (sort === 'low') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') return [...list].sort((a, b) => b.price - a.price)
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured))
  }, [brand, priceBand, sort, query, t])

  function openProduct(p: Product) {
    setSelected(p)
    setSelColor(cardColor[p.id] ?? 0)
    const first = p.sizes.find((s) => !s.out)
    setSelSize(first ? first.label : '')
  }

  function addToCart(p: Product, size: string, colorIdx: number) {
    const color = p.colors[colorIdx] ?? p.colors[0]
    const item: CartItem = { id: p.id, size, colorName: lang === 'ar' ? color.ar : color.en, colorMain: color.main, qty: 1, price: p.price }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id && i.size === item.size && i.colorName === item.colorName)
      if (idx >= 0) { const next = [...prev]; next[idx] = { ...next[idx], qty: next[idx].qty + 1 }; return next }
      return [...prev, item]
    })
    setBadgePop((n) => n + 1)
    setToast(t('added'))
  }

  function quickAdd(p: Product) {
    const first = p.sizes.find((s) => !s.out)
    if (!first) return
    addToCart(p, first.label, cardColor[p.id] ?? 0)
  }

  function placeOrder() {
    if (!form.name.trim()) { setFormErr(t('errName')); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setFormErr(t('errEmail')); return }
    if (!form.address.trim()) { setFormErr(t('errAddress')); return }
    if (!form.city.trim()) { setFormErr(t('errCity')); return }
    setFormErr('')
    setOrderNo('KCK-' + String(Math.floor(1000 + Math.random() * 9000)))
    setStep('success')
    setCart([])
  }

  function subscribe() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(news.trim())) { setNewsMsg(t('newsInvalid')); return }
    setNewsMsg(t('newsSuccess')); setNews('')
  }

  const hero = PRODUCTS[0]
  const heroCol = hero.colors[heroColor]

  return (
    <div className="min-h-screen bg-[#f4f1ec] text-[#17171c]">
      <header className="sticky top-0 z-40 bg-[#111118] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center bg-[#ff4d00] text-[#111118]"><Sneaker size={24} weight="bold" /></span>
            <span className="font-display text-2xl font-black tracking-[0.18em]">KICKLAB</span>
            <span className="hidden text-[11px] uppercase tracking-widest text-stone-400 md:block">{t('brandTag')}</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#shop" className="hover:text-[#c8f31d]">{t('navShop')}</a>
            <a href="#drop" className="hover:text-[#c8f31d]">{t('navDrop')}</a>
            <a href="#about" className="hover:text-[#c8f31d]">{t('navAbout')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="rounded-full border border-stone-600 px-3 py-1.5 text-sm font-bold hover:border-[#c8f31d] hover:text-[#c8f31d]">{t('langToggle')}</button>
            <button onClick={() => { setCartOpen(true); setStep('cart') }} className="relative flex items-center gap-2 rounded-full bg-[#ff4d00] px-4 py-2 text-sm font-bold text-white hover:bg-[#e64500]" aria-label={t('navCart')}>
              <ShoppingBag size={20} weight="bold" />
              <span className="hidden sm:inline">{t('navCart')}</span>
              <span key={badgePop} className={`absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-extrabold text-[#111118] ring-2 ring-[#111118] ${badgePop ? 'badge-pop' : ''}`}>{count}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Marquee */}
      <div className="overflow-hidden bg-[#c8f31d] py-2 text-sm font-black uppercase tracking-[0.2em] text-[#111118]" aria-hidden="true">
        <div className="marquee-track flex w-max gap-8 whitespace-nowrap">
          {[0, 1].map((k) => (
            <span key={k}>Free shipping over $120 &nbsp;·&nbsp; 30-day returns &nbsp;·&nbsp; New colourways weekly &nbsp;·&nbsp; Limited drop live &nbsp;·&nbsp; Free shipping over $120 &nbsp;·&nbsp; 30-day returns &nbsp;·&nbsp; New colourways weekly &nbsp;·&nbsp; Limited drop live &nbsp;·&nbsp;</span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section id="top" className="mx-auto grid max-w-7xl gap-8 px-4 pb-10 pt-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-[#ff4d00]">{t('heroKicker')}</p>
          <h1 className="mt-3 font-display text-6xl font-black leading-[0.95] sm:text-7xl">{t('heroTitle')}<br /><span className="text-[#ff4d00]">{t('heroTitle2')}</span></h1>
          <p className="mt-4 max-w-xl text-lg text-neutral-600">{t('heroSub')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#shop" className="rounded-full bg-[#111118] px-6 py-3 font-bold text-white hover:bg-neutral-700">{t('heroCtaShop')}</a>
            <a href="#drop" className="rounded-full border-2 border-[#111118] px-6 py-3 font-bold hover:bg-white">{t('heroCtaDrop')}</a>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[[t('heroStat1'), t('heroStat1Sub')], [t('heroStat2'), t('heroStat2Sub')], [t('heroStat3'), t('heroStat3Sub')]].map(([a, b]) => (
              <div key={a} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="font-display text-lg font-bold sm:text-xl">{a}</p>
                <p className="text-xs text-neutral-500 sm:text-sm">{b}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{t('demoNote')}</p>
        </div>
        <div className="rounded-3xl bg-[#111118] p-6 text-white shadow-xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#c8f31d]">{hero.brand} · {t('catRunning')}</p>
          <h2 className="mt-1 font-display text-3xl font-black">{t(hero.nameKey)} — ${hero.price}</h2>
          <div className="shoe-float mt-4 flex justify-center"><SneakerArt color={heroCol} large /></div>
          <p className="text-center text-sm text-stone-300">{t('colorLabel')}: {lang === 'ar' ? heroCol.ar : heroCol.en}</p>
          <div className="mt-3 flex justify-center gap-2">
            {hero.colors.map((c, i) => (
              <button key={c.main} onClick={() => setHeroColor(i)} aria-label={lang === 'ar' ? c.ar : c.en} className={`h-10 w-10 rounded-full border-4 ${i === heroColor ? 'border-white' : 'border-transparent'} ring-1 ring-stone-500`} style={{ background: c.main }} />
            ))}
          </div>
          <button onClick={() => openProduct(hero)} className="mt-5 w-full rounded-full bg-[#ff4d00] py-3 font-bold text-white hover:bg-[#e64500]">{t('viewDetails')} — ${hero.price}</button>
        </div>
      </section>

      {/* Drop countdown */}
      <section id="drop" className="bg-[#ff4d00] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.3em]"><Timer size={18} weight="bold" />{t('dropTitle')}</p>
            <h2 className="mt-2 font-display text-3xl font-black sm:text-4xl">{t('dropName')}</h2>
            <p className="mt-1 text-white/85">{t('dropSub')}</p>
            <p className="mt-2 font-bold">{t('dropPrice')}</p>
          </div>
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-bold"><Clock size={18} />{t('dropEndsIn')}</p>
            <div className="mt-2 flex gap-2">
              {[[cd.d, t('days')], [cd.h, t('hours')], [cd.m, t('minutes')], [cd.s, t('seconds')]].map(([v, label]) => (
                <div key={String(label)} className="w-20 rounded-2xl bg-[#111118] px-2 py-3">
                  <p className="font-display text-3xl font-black tabular-nums">{String(v).padStart(2, '0')}</p>
                  <p className="text-[11px] uppercase tracking-widest text-stone-400">{label}</p>
                </div>
              ))}
            </div>
            <a href="#shop" className="mt-4 inline-block rounded-full bg-white px-6 py-2.5 font-bold text-[#111118] hover:bg-stone-100">{t('dropCta')}</a>
          </div>
        </div>
      </section>

      {/* Shop */}
      <section id="shop" className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="font-display text-3xl font-black sm:text-4xl">{t('gridTitle')}</h2>
        <p className="mt-1 text-neutral-600">{t('gridSub')}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {([['all', t('brandAll')], ['VOLT', t('brandVolt')], ['STRIDE', t('brandStride')], ['KINETIC', t('brandKinetic')]] as const).map(([v, label]) => (
              <button key={v} onClick={() => setBrand(v)} className={`rounded-full px-4 py-2 text-sm font-bold ${brand === v ? 'bg-[#111118] text-white' : 'bg-neutral-100 hover:bg-neutral-200'}`}>{label}</button>
            ))}
          </div>
          <select value={priceBand} onChange={(e) => setPriceBand(e.target.value as typeof priceBand)} aria-label={t('priceLabel')} className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#ff4d00]">
            <option value="any">{t('priceAny')}</option>
            <option value="under120">{t('priceUnder120')}</option>
            <option value="120to170">{t('price120to170')}</option>
            <option value="over170">{t('priceOver170')}</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label={t('sortLabel')} className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#ff4d00]">
            <option value="featured">{t('sortFeatured')}</option>
            <option value="low">{t('sortLow')}</option>
            <option value="high">{t('sortHigh')}</option>
          </select>
          <div className="relative ms-auto w-full sm:w-64">
            <MagnifyingGlass size={18} className="absolute start-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchPlaceholder')} className="w-full rounded-full border border-neutral-300 py-2 ps-10 pe-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#ff4d00]" />
          </div>
          <span className="text-sm text-neutral-500">{visible.length} {t('showing')}</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p) => {
            const ci = cardColor[p.id] ?? 0
            const col = p.colors[ci]
            return (
              <article key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                <button onClick={() => openProduct(p)} className="flex w-full justify-center bg-[#e8e2d6] px-2 pt-6" aria-label={t('viewDetails') + ' — ' + t(p.nameKey)}>
                  <SneakerArt color={col} />
                </button>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-[#ff4d00]">{p.brand} · {t(p.cat === 'running' ? 'catRunning' : p.cat === 'basketball' ? 'catBasketball' : p.cat === 'lifestyle' ? 'catLifestyle' : 'catSkate')}</p>
                      <h3 className="font-bold">{t(p.nameKey)}</h3>
                      <p className="text-sm text-neutral-500">{t(p.descKey)}</p>
                    </div>
                    <p className="font-display text-xl font-black">${p.price}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    {p.colors.map((c, i) => (
                      <button key={c.main} onClick={() => setCardColor((prev) => ({ ...prev, [p.id]: i }))} aria-label={lang === 'ar' ? c.ar : c.en} className={`h-6 w-6 rounded-full border-2 ${i === ci ? 'border-[#111118] ring-2 ring-[#ff4d00]' : 'border-neutral-300'}`} style={{ background: c.main }} />
                    ))}
                    <span className="ms-1 text-xs text-neutral-500">{lang === 'ar' ? col.ar : col.en}</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => quickAdd(p)} className="flex-1 rounded-full bg-[#111118] py-2.5 text-sm font-bold text-white hover:bg-neutral-700">{t('quickAdd')}</button>
                    <button onClick={() => openProduct(p)} className="rounded-full border-2 border-[#111118] px-4 py-2.5 text-sm font-bold hover:bg-neutral-100">{t('viewDetails')}</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
        {visible.length === 0 && <p className="py-10 text-center font-bold text-neutral-500">{t('noResults')}</p>}
      </section>

      {/* About + newsletter */}
      <section id="about" className="bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-black">{t('aboutTitle')}</h2>
            <p className="mt-3 text-neutral-600">{t('aboutText')}</p>
            <p className="mt-3 text-sm text-neutral-500">{t('shippingNote')}</p>
          </div>
          <div className="rounded-2xl bg-[#111118] p-6 text-white">
            <h3 className="font-display text-2xl font-black">{t('newsTitle')}</h3>
            <p className="mt-1 text-sm text-stone-300">{t('newsSub')}</p>
            <div className="mt-4 flex gap-2">
              <input value={news} onChange={(e) => { setNews(e.target.value); setNewsMsg('') }} placeholder={t('newsPlaceholder')} type="email" className="min-w-0 flex-1 rounded-full bg-stone-800 px-4 py-2.5 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#ff4d00]" />
              <button onClick={subscribe} className="rounded-full bg-[#ff4d00] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#e64500]">{t('newsButton')}</button>
            </div>
            {newsMsg && <p className="mt-2 text-sm font-bold text-[#c8f31d]">{newsMsg}</p>}
          </div>
        </div>
      </section>

      <footer className="bg-[#111118] py-8 text-stone-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-sm">
          <p className="font-display text-xl font-black tracking-[0.18em] text-white">KICKLAB</p>
          <p>{t('footerShop')} · {t('footerShipping')} · {t('footerHelp')} · {t('footerContact')}</p>
          <p>© 2026 KICKLAB — {t('footerRights')}</p>
        </div>
        <p className="mx-auto mt-4 max-w-7xl px-4 text-xs text-stone-500">{t('footerNote')}</p>
      </footer>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={() => setSelected(null)}>
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#ff4d00]">{selected.brand} · {t(selected.cat === 'running' ? 'catRunning' : selected.cat === 'basketball' ? 'catBasketball' : selected.cat === 'lifestyle' ? 'catLifestyle' : 'catSkate')}</p>
                <h3 className="font-display text-3xl font-black">{t(selected.nameKey)}</h3>
                <p className="font-display text-2xl font-black text-[#ff4d00]">${selected.price}</p>
              </div>
              <button onClick={() => setSelected(null)} className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200" aria-label={t('close')}><X size={20} /></button>
            </div>
            <div className="mt-4 flex justify-center rounded-2xl bg-[#e8e2d6] py-4">
              <SneakerArt color={selected.colors[selColor]} large />
            </div>
            <p className="mt-4 text-neutral-600">{t(selected.descKey)}</p>
            <div className="mt-5">
              <p className="font-bold">{t('sizeLabel')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.sizes.map((s) => (
                  <button key={s.label} disabled={s.out} onClick={() => setSelSize(s.label)} className={`h-11 min-w-11 rounded-xl border-2 px-2 font-bold ${s.out ? 'cursor-not-allowed border-neutral-200 text-neutral-300 line-through' : selSize === s.label ? 'border-[#111118] bg-[#111118] text-white' : 'border-neutral-300 hover:border-[#111118]'}`}>{s.label}{s.out ? ` (${t('soldOut')})` : ''}</button>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <p className="font-bold">{t('colorLabel')}: {lang === 'ar' ? selected.colors[selColor].ar : selected.colors[selColor].en}</p>
              <div className="mt-2 flex gap-2">
                {selected.colors.map((c, i) => (
                  <button key={c.main} onClick={() => setSelColor(i)} aria-label={lang === 'ar' ? c.ar : c.en} className={`h-10 w-10 rounded-full border-4 ${i === selColor ? 'border-[#111118]' : 'border-transparent'} ring-1 ring-neutral-300`} style={{ background: c.main }} />
                ))}
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-xl bg-neutral-100 p-3"><dt className="font-bold">{t('specLabel')}</dt><dd className="text-neutral-600">{t('specCushion')}</dd></div>
              <div className="rounded-xl bg-neutral-100 p-3"><dt className="font-bold">{t('specLabel')}</dt><dd className="text-neutral-600">{t('specUpper')}</dd></div>
              <div className="rounded-xl bg-neutral-100 p-3"><dt className="font-bold">{t('specLabel')}</dt><dd className="text-neutral-600">{t('specWeight')}</dd></div>
            </dl>
            {!selSize && <p className="mt-3 text-sm font-bold text-red-600">{t('selectSizeFirst')}</p>}
            <button
              disabled={!selSize}
              onClick={() => { if (selected && selSize) { addToCart(selected, selSize, selColor); setSelected(null) } }}
              className="mt-5 w-full rounded-full bg-[#ff4d00] py-3.5 font-bold text-white hover:bg-[#e64500] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
            >{t('addToCart')} — ${selected.price}</button>
          </div>
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setCartOpen(false)}>
          <aside className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b p-4">
              <h3 className="font-display text-2xl font-black">{step === 'success' ? t('orderSuccessTitle') : step === 'form' ? t('checkoutTitle') : t('cartTitle')}</h3>
              <button onClick={() => setCartOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100" aria-label={t('close')}><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {step === 'success' ? (
                <div className="text-center">
                  <p className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700"><Check size={32} weight="bold" /></p>
                  <p className="mt-4 font-bold">{t('orderNumber')}: {orderNo}</p>
                  <p className="mt-2 text-neutral-600">{t('orderSuccessText')}</p>
                  <button onClick={() => { setCartOpen(false); setStep('cart') }} className="mt-6 w-full rounded-full bg-[#111118] py-3 font-bold text-white">{t('backToShop')}</button>
                </div>
              ) : step === 'form' ? (
                <div className="space-y-3">
                  {([['name', t('checkoutName'), 'text'], ['email', t('checkoutEmail'), 'email'], ['address', t('checkoutAddress'), 'text'], ['city', t('checkoutCity'), 'text']] as const).map(([k, label, type]) => (
                    <label key={k} className="block">
                      <span className="text-sm font-bold">{label}</span>
                      <input type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#ff4d00]" />
                    </label>
                  ))}
                  {formErr && <p className="text-sm font-bold text-red-600">{formErr}</p>}
                  <button onClick={placeOrder} className="w-full rounded-full bg-[#ff4d00] py-3 font-bold text-white hover:bg-[#e64500]">{t('placeOrder')} — ${subtotal + shipping}</button>
                  <button onClick={() => setStep('cart')} className="w-full rounded-full border-2 border-[#111118] py-2.5 font-bold">{t('continueShopping')}</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-10 text-center">
                  <ShoppingBag size={48} className="mx-auto text-neutral-300" />
                  <p className="mt-4 font-bold">{t('cartEmpty')}</p>
                  <p className="text-neutral-500">{t('cartEmptyHint')}</p>
                  <button onClick={() => setCartOpen(false)} className="mt-6 rounded-full bg-[#111118] px-6 py-3 font-bold text-white">{t('cartBrowse')}</button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cart.map((item, idx) => {
                      const p = PRODUCTS.find((x) => x.id === item.id)!
                      const col = p.colors.find((c) => c.main === item.colorMain) ?? p.colors[0]
                      return (
                        <li key={idx} className="flex gap-3 rounded-2xl bg-neutral-50 p-3">
                          <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#e8e2d6]"><div style={{ transform: 'scale(0.55)' }}><SneakerArt color={col} /></div></div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold">{t(p.nameKey)}</p>
                            <p className="text-xs text-neutral-500">EU {item.size} · {item.colorName}</p>
                            <p className="font-bold">${item.price}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <button onClick={() => setCart(cart.map((c, i) => i === idx ? { ...c, qty: Math.max(1, c.qty - 1) } : c))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-neutral-300" aria-label="Decrease"><Minus size={14} /></button>
                              <span className="font-bold">{item.qty}</span>
                              <button onClick={() => setCart(cart.map((c, i) => i === idx ? { ...c, qty: c.qty + 1 } : c))} className="grid h-7 w-7 place-items-center rounded-full bg-white ring-1 ring-neutral-300" aria-label="Increase"><Plus size={14} /></button>
                              <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="ms-auto flex items-center gap-1 text-xs font-bold text-red-600"><Trash size={14} />{t('remove')}</button>
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                  <button onClick={() => setCart([])} className="mt-3 text-sm font-bold text-neutral-500 underline">{t('clearCart')}</button>
                  <dl className="mt-4 space-y-1 border-t pt-4 text-sm">
                    <div className="flex justify-between"><dt>{t('subtotal')}</dt><dd className="font-bold">${subtotal}</dd></div>
                    <div className="flex justify-between"><dt>{t('shipping')}</dt><dd className="font-bold">{shipping === 0 ? t('shippingFree') : '$' + shipping}</dd></div>
                    <div className="flex justify-between text-base"><dt className="font-bold">{t('total')}</dt><dd className="font-bold">${subtotal + shipping}</dd></div>
                  </dl>
                  <button onClick={() => setStep('form')} className="mt-4 w-full rounded-full bg-[#ff4d00] py-3 font-bold text-white hover:bg-[#e64500]">{t('checkout')} — ${subtotal + shipping}</button>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {toast && <p className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111118] px-5 py-2.5 font-bold text-white shadow-xl">{toast}</p>}
    </div>
  )
}
