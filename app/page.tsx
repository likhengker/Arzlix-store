'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

const supabase = createClient()

type Profile = { id: string; phone: string; name: string; role: 'user' | 'admin' | 'super' }
type Group = { id: number; name: string; descr: string; img: string }
type Product = {
  id: number; group_id: number; name: string; price: number; descr: string;
  field_label: string; img: string; pinned: boolean; active: boolean;
  is_key: boolean; rating: number; reviews: number;
}
type Voucher = { id: number; code: string; disc: number; group_id: number | null }
type Banner = { id: number; title: string; url: string; type: 'image' | 'video' }
type Order = {
  id: number; user_id: string; product_id: number | null; product_name: string;
  field_label: string; game_id: string; total: number; voucher_code: string | null;
  proof_url: string; status: 'wait' | 'acc' | 'dec'; admin_note: string;
  created_at: string; delivered_key: string | null;
}
type Music = { id: number; title: string; url: string }
type ProductKey = { id: number; product_id: number; key_value: string; status: 'available' | 'used'; created_at: string }
type VisitorLog = { id: number; ip: string; user_agent: string; device: string; path: string; user_id: string | null; battery: number | null; charging: boolean | null; created_at: string }

const fmt = (n: number) => n.toLocaleString('id-ID')

function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current; if (!cv) return
    const ctx = cv.getContext('2d')!
    let W = 0, H = 0, raf = 0
    const particles: any[] = []
    const colors = ['#4d9bff', '#ffd166', '#e63946', '#22c55e', '#ff6b8a', '#a855f7']
    const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight }
    resize(); addEventListener('resize', resize)
    const spawn = (x: number, y: number) => {
      const c = colors[Math.floor(Math.random() * colors.length)]
      const n = 22 + Math.floor(Math.random() * 16)
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.3
        const sp = 1.3 + Math.random() * 3.2
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color: c, size: 1.4 + Math.random() * 1.5 })
      }
    }
    const tick = () => {
      ctx.clearRect(0, 0, W, H)
      if (Math.random() < 0.018) spawn(Math.random() * W, H * 0.15 + Math.random() * H * 0.45)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.008
        if (p.life <= 0) { particles.splice(i, 1); continue }
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize) }
  }, [])
  return <canvas id="fireworks" ref={ref} />
}

function AuthModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'otp'>('login')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setErr(''); setInfo('')
    if (!email || !pw) { setErr('Isi email & password'); return }
    if (!email.includes('@')) { setErr('Format email tidak valid'); return }
    setLoading(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
      if (error) { setErr(error.message); setLoading(false); return }
      setLoading(false); onSuccess(); return
    }

    if (mode === 'register') {
      const { error } = await supabase.auth.signUp({
        email: email.trim(), password: pw,
        options: { data: { name: name || email.split('@')[0] } }
      })
      if (error) { setErr(error.message); setLoading(false); return }
      setLoading(false)
      setMode('otp')
      setInfo('Kode OTP sudah dikirim ke email kamu. Cek inbox / spam.')
      return
    }

    if (mode === 'otp') {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(), token: otp.trim(), type: 'signup'
      })
      if (error) { setErr(error.message); setLoading(false); return }
      const { error: e2 } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
      if (e2) { setErr(e2.message); setLoading(false); return }
      setLoading(false); onSuccess(); return
    }
  }

  return (
    <div className="modal-bg show" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{
            width: 60, height: 60, margin: '0 auto 12px', borderRadius: 16,
            background: 'linear-gradient(145deg,var(--blue3),var(--blue2))',
            border: '2px solid rgba(255,255,255,.8)', display: 'grid', placeItems: 'center',
            fontSize: '1.5rem', fontWeight: 900, color: '#fff',
            boxShadow: '0 8px 24px -4px var(--glow)'
          }}>A</div>
          <div style={{
            fontSize: '1.05rem', fontWeight: 800, letterSpacing: '.14em',
            textTransform: 'uppercase',
            background: 'linear-gradient(180deg,#fff,#a9c8ff)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'
          }}>ARZLIX STORE</div>
        </div>

        {mode !== 'otp' && (
          <>
            <h2>{mode === 'register' ? 'Daftar' : 'Masuk'}</h2>
            <p className="sub">{mode === 'register' ? 'Buat akun baru pakai email.' : 'Login pakai email & password.'}</p>
            <div className="field"><label>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@contoh.com" /></div>
            <div className="field"><label>Password</label>
              <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" /></div>
            {mode === 'register' && (
              <div className="field"><label>Nama</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama kamu" /></div>
            )}
            <button className="btn block" onClick={submit} disabled={loading}>
              {loading ? 'Memproses...' : (mode === 'register' ? 'Daftar' : 'Masuk')}
            </button>
            {err && <div className="err" style={{ display: 'block' }}>{err}</div>}
            <a className="link-under" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr('') }}>
              {mode === 'login' ? 'Daftar di sini' : 'Sudah punya akun? Masuk'}
            </a>
          </>
        )}

        {mode === 'otp' && (
          <>
            <h2>Verifikasi Email</h2>
            <p className="sub">Masukkan kode OTP yang dikirim ke <b style={{ color: 'var(--blue3)' }}>{email}</b></p>
            {info && <div style={{ fontSize: '.78rem', color: 'var(--ok)', marginBottom: 12 }}>{info}</div>}
            <div className="field"><label>Kode OTP (6 digit)</label>
              <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456" maxLength={6} inputMode="numeric"
                style={{ letterSpacing: '.4em', fontSize: '1.2rem', textAlign: 'center', fontWeight: 700 }} /></div>
            <button className="btn block" onClick={submit} disabled={loading}>
              {loading ? 'Memverifikasi...' : 'Verifikasi'}
            </button>
            {err && <div className="err" style={{ display: 'block' }}>{err}</div>}
            <a className="link-under" onClick={() => { setMode('register'); setOtp(''); setErr('') }}>
              Kirim ulang / ganti email
            </a>
          </>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [screen, setScreen] = useState<'shop' | 'admin'>('shop')
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroupId, setOpenGroupId] = useState<number | null>(null)

  const [groups, setGroups] = useState<Group[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [music, setMusic] = useState<Music[]>([])
  const [keys, setKeys] = useState<ProductKey[]>([])
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>([])
  const [payment, setPayment] = useState({ qrUrl: '', bank: '', num: '' })
  const [logoUrl, setLogoUrl] = useState('')
  const [maintenance, setMaintenance] = useState({ enabled: false, message: 'Web dalam perbaikan' })

  const [toastMsg, setToastMsg] = useState('')
  const [search, setSearch] = useState('')
  const [bannerIdx, setBannerIdx] = useState(0)
  const [adminTab, setAdminTab] = useState('products')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [inboxOpen, setInboxOpen] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [grForm, setGrForm] = useState({ name: '', descr: '', img: '' })
  const [spForm, setSpForm] = useState({ group_id: '', name: '', price: '', descr: '', field_label: 'ID', img: '', is_key: false })
  const [batchForm, setBatchForm] = useState({ group_id: '', names: '', prices: '', descr: '', field_label: 'UID', img: '', is_key: false })
  const [vcForm, setVcForm] = useState({ code: '', disc: '', group_id: '' })
  const [bnForm, setBnForm] = useState({ title: '', url: '', type: 'image' as 'image' | 'video' })
  const [payForm, setPayForm] = useState({ qrUrl: '', bank: '', num: '' })
  const [adForm, setAdForm] = useState({ username: '', password: '', name: '' })
  const [msForm, setMsForm] = useState({ title: '', url: '' })
  const [logoForm, setLogoForm] = useState('')
  const [admins, setAdmins] = useState<Profile[]>([])

  const [editing, setEditing] = useState<Product | null>(null)
  const [editForm, setEditForm] = useState({ name: '', price: '', descr: '', field_label: '', img: '' })

  const [coOpen, setCoOpen] = useState(false)
  const [coStep, setCoStep] = useState<1 | 2 | 3>(1)
  const [coProduct, setCoProduct] = useState<Product | null>(null)
  const [coGameId, setCoGameId] = useState('')
  const [coVoucher, setCoVoucher] = useState('')
  const [coVoucherMsg, setCoVoucherMsg] = useState('')
  const [coVoucherValid, setCoVoucherValid] = useState<Voucher | null>(null)
  const [coProof, setCoProof] = useState('')
  const [coUploading, setCoUploading] = useState(false)

  const [verifyOrder, setVerifyOrder] = useState<Order | null>(null)
  const [verifyStatus, setVerifyStatus] = useState<'acc' | 'dec'>('acc')
  const [verifyNote, setVerifyNote] = useState('')

  const [keysProduct, setKeysProduct] = useState<Product | null>(null)
  const [keysInput, setKeysInput] = useState('')

  const toast = (m: string) => { setToastMsg(m); setTimeout(() => setToastMsg(''), 1800) }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user); setAuthChecked(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => { sub.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!user) { setProfile(null); return }
    supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
      if (data) setProfile(data as Profile)
    })
  }, [user])

  useEffect(() => {
    if (screen === 'admin' && profile?.role !== 'admin' && profile?.role !== 'super') setScreen('shop')
  }, [profile, screen])

  // visitor log: kirim IP + device + battery
  useEffect(() => {
    if (typeof window === 'undefined') return
    const log = async () => {
      let battery: number | null = null
      let charging: boolean | null = null
      try {
        // @ts-ignore
        if (navigator.getBattery) {
          // @ts-ignore
          const b: any = await navigator.getBattery()
          battery = b.level * 100
          charging = b.charging
        }
      } catch {}
      const device = [
        navigator.platform || '',
        `${window.screen.width}x${window.screen.height}`,
        navigator.language || '',
      ].filter(Boolean).join(' • ')

      fetch('/api/log-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device, path: location.pathname, battery, charging,
          user_id: user?.id || null,
        }),
      }).catch(() => {})
    }
    log()
  }, [user])

  const loadPublic = async () => {
    const [g, p, v, b, m, s, k] = await Promise.all([
      supabase.from('groups').select('*').order('sort_order').order('id'),
      supabase.from('products').select('*').order('id'),
      supabase.from('vouchers').select('*').order('id'),
      supabase.from('banners').select('*').order('sort_order').order('id'),
      supabase.from('music').select('*').order('id'),
      supabase.from('settings').select('*'),
      supabase.from('product_keys').select('*').order('id'),
    ])
    setGroups((g.data || []) as Group[])
    setProducts((p.data || []) as Product[])
    setVouchers((v.data || []) as Voucher[])
    setBanners((b.data || []) as Banner[])
    setMusic((m.data || []) as Music[])
    setKeys((k.data || []) as ProductKey[])
    const settings = s.data || []
    const pay = settings.find((x: any) => x.key === 'payment')?.value || {}
    const brand = settings.find((x: any) => x.key === 'branding')?.value || {}
    const maint = settings.find((x: any) => x.key === 'maintenance')?.value || {}
    setPayment({ qrUrl: pay.qrUrl || '', bank: pay.bank || '', num: pay.num || '' })
    setLogoUrl(brand.logoUrl || '')
    setMaintenance({ enabled: !!maint.enabled, message: maint.message || 'Web dalam perbaikan' })
  }

  useEffect(() => { loadPublic() }, [])

  useEffect(() => {
    const ch = supabase.channel('arzlix-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'groups' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vouchers' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'banners' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'music' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, loadPublic)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_keys' }, loadPublic)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  useEffect(() => {
    if (!profile) { setOrders([]); return }
    const load = async () => {
      if (profile.role === 'admin' || profile.role === 'super') {
        const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
        setOrders((data || []) as Order[])
      } else {
        const { data } = await supabase.from('orders').select('*').eq('user_id', profile.id).order('created_at', { ascending: false })
        setOrders((data || []) as Order[])
      }
    }
    load()
    const ch = supabase.channel('orders-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [profile])

  // load visitor logs untuk admin
  useEffect(() => {
    if (profile?.role !== 'admin' && profile?.role !== 'super') { setVisitorLogs([]); return }
    const load = async () => {
      const { data } = await supabase.from('visitor_logs').select('*').order('created_at', { ascending: false }).limit(100)
      setVisitorLogs((data || []) as VisitorLog[])
    }
    load()
    const ch = supabase.channel('visitor-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visitor_logs' }, load)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [profile])

  useEffect(() => {
    if (profile?.role !== 'admin' && profile?.role !== 'super') return
    supabase.from('profiles').select('*').eq('role', 'admin').then(({ data }) => {
      setAdmins((data || []) as Profile[])
    })
  }, [profile])

  useEffect(() => { setPayForm(payment); setLogoForm(logoUrl) }, [payment, logoUrl])

  useEffect(() => {
    if (!menuOpen) return
    const h = () => setMenuOpen(false)
    setTimeout(() => document.addEventListener('click', h), 0)
    return () => document.removeEventListener('click', h)
  }, [menuOpen])

  useEffect(() => {
    if (banners.length < 2) return
    const t = setInterval(() => setBannerIdx(i => (i + 1) % banners.length), 5000)
    return () => clearInterval(t)
  }, [banners.length])

  const toggleMusic = () => {
    if (music.length === 0) { toast('Belum ada lagu'); return }
    if (!audioRef.current) {
      const a = new Audio(music[0].url); a.loop = true; a.volume = 0.5
      audioRef.current = a
    }
    if (musicPlaying) { audioRef.current.pause(); setMusicPlaying(false) }
    else { audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => toast('Gagal memutar')) }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setDrawerOpen(false); setProfile(null); setScreen('shop'); setOpenGroupId(null)
    if (audioRef.current) { audioRef.current.pause(); setMusicPlaying(false) }
  }

  const filteredGroups = groups.filter(g => {
    if (!search) return true
    const grProds = products.filter(p => p.group_id === g.id)
    const hay = (g.name + ' ' + g.descr + ' ' + grProds.map(p => p.name).join(' ')).toLowerCase()
    return hay.includes(search.toLowerCase())
  })

  const groupProducts = openGroupId
    ? products
        .filter(p => p.group_id === openGroupId)
        .sort((a, b) => {
          if (a.pinned && !b.pinned) return -1
          if (!a.pinned && b.pinned) return 1
          return a.id - b.id
        })
    : []

  const openCheckout = (p: Product) => {
    if (!p.active) { toast('Produk sedang OFF'); return }
    if (!user) { setAuthOpen(true); toast('Login dulu untuk beli'); return }
    setCoProduct(p); setCoGameId(''); setCoVoucher(''); setCoVoucherMsg('');
    setCoVoucherValid(null); setCoStep(1); setCoProof(''); setCoOpen(true)
  }
  const applyVoucher = (code: string) => {
    setCoVoucher(code)
    const c = code.trim().toUpperCase()
    if (!c || !coProduct) { setCoVoucherValid(null); setCoVoucherMsg(''); return }
    const v = vouchers.find(x => x.code === c && (x.group_id === null || x.group_id === coProduct.group_id))
    if (!v) { setCoVoucherValid(null); setCoVoucherMsg('Voucher tidak valid'); return }
    setCoVoucherValid(v); setCoVoucherMsg(`✓ Voucher ${v.code} (-${v.disc}%) diterapkan`)
  }
  const coFinalPrice = coProduct
    ? (coVoucherValid ? Math.round(coProduct.price * (1 - coVoucherValid.disc / 100)) : coProduct.price)
    : 0
  const goToPayment = () => {
    if (!coProduct) return
    if (!coGameId.trim()) { toast('Isi ' + (coProduct.field_label || 'ID') + ' dulu'); return }
    if (!payment.qrUrl) { toast('Admin belum mengatur QR pembayaran'); return }
    setCoStep(2)
  }

  const uploadProof = async (file: File) => {
    setCoUploading(true)
    const ext = file.name.split('.').pop() || 'jpg'
    const path = `proof-${profile?.id || 'guest'}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('uploads').upload(path, file, { upsert: true })
    if (error) { toast('Upload gagal: ' + error.message); setCoUploading(false); return }
    const { data } = supabase.storage.from('uploads').getPublicUrl(path)
    setCoProof(data.publicUrl)
    toast('Foto terunggah')
    setCoUploading(false)
  }

  const submitProof = async () => {
    if (!coProduct || !profile) return
    if (!coProof.trim()) { toast('Upload bukti bayar dulu'); return }
    const { error } = await supabase.from('orders').insert({
      user_id: profile.id, product_id: coProduct.id,
      product_name: coProduct.name, field_label: coProduct.field_label,
      game_id: coGameId, total: coFinalPrice,
      voucher_code: coVoucherValid?.code || null,
      proof_url: coProof, status: 'wait'
    })
    if (error) { toast('Gagal kirim: ' + error.message); return }
    setCoStep(3)
  }

  const saveGroup = async () => {
    if (!grForm.name.trim()) { toast('Nama kelompok wajib'); return }
    const { error } = await supabase.from('groups').insert(grForm)
    if (error) { toast(error.message); return }
    setGrForm({ name: '', descr: '', img: '' }); toast('Kelompok ditambahkan')
  }
  const delGroup = async (id: number) => { await supabase.from('groups').delete().eq('id', id); toast('Kelompok dihapus') }
  const saveSub = async () => {
    if (!spForm.group_id || !spForm.name || !spForm.price) { toast('Lengkapi data'); return }
    const { error } = await supabase.from('products').insert({
      group_id: parseInt(spForm.group_id), name: spForm.name,
      price: parseInt(spForm.price), descr: spForm.descr,
      field_label: spForm.field_label || 'ID', img: spForm.img,
      pinned: false, active: true, is_key: spForm.is_key
    })
    if (error) { toast(error.message); return }
    setSpForm({ group_id: '', name: '', price: '', descr: '', field_label: 'ID', img: '', is_key: false }); toast('Produk ditambahkan')
  }
  const delSub = async (id: number) => { await supabase.from('products').delete().eq('id', id); toast('Produk dihapus') }

  const saveBatch = async () => {
    const gid = parseInt(batchForm.group_id)
    if (!gid) { toast('Pilih kelompok dulu'); return }
    const names = batchForm.names.split('\n').map(x => x.trim()).filter(Boolean)
    if (names.length === 0) { toast('Isi minimal 1 nama produk'); return }
    const prices = batchForm.prices.split('\n').map(x => x.trim()).filter(Boolean)
    let rows
    if (prices.length === 1 && names.length > 1) {
      const p = parseInt(prices[0])
      if (!p || p <= 0) { toast('Harga tidak valid'); return }
      rows = names.map(n => ({
        group_id: gid, name: n, price: p,
        descr: batchForm.descr, field_label: batchForm.field_label || 'UID',
        img: batchForm.img, pinned: false, active: true, is_key: batchForm.is_key
      }))
    } else if (prices.length === names.length) {
      rows = names.map((n, i) => ({
        group_id: gid, name: n, price: parseInt(prices[i]) || 0,
        descr: batchForm.descr, field_label: batchForm.field_label || 'UID',
        img: batchForm.img, pinned: false, active: true, is_key: batchForm.is_key
      }))
    } else {
      toast('Jumlah baris harga harus 1 atau sama dengan jumlah nama'); return
    }
    const { error } = await supabase.from('products').insert(rows)
    if (error) { toast(error.message); return }
    setBatchForm({ group_id: '', names: '', prices: '', descr: '', field_label: 'UID', img: '', is_key: false })
    toast(`${rows.length} produk ditambahkan`)
  }

  const togglePin = async (p: Product) => {
    const { error } = await supabase.from('products').update({ pinned: !p.pinned }).eq('id', p.id)
    if (error) { toast(error.message); return }
    toast(p.pinned ? 'Pin dilepas' : 'Produk di-pin')
  }
  const toggleActive = async (p: Product) => {
    const { error } = await supabase.from('products').update({ active: !p.active }).eq('id', p.id)
    if (error) { toast(error.message); return }
    toast(p.active ? 'Produk OFF' : 'Produk ON')
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setEditForm({
      name: p.name, price: String(p.price), descr: p.descr,
      field_label: p.field_label || 'ID', img: p.img
    })
  }
  const saveEdit = async () => {
    if (!editing) return
    if (!editForm.name.trim() || !editForm.price) { toast('Nama & harga wajib'); return }
    const { error } = await supabase.from('products').update({
      name: editForm.name.trim(),
      price: parseInt(editForm.price),
      descr: editForm.descr,
      field_label: editForm.field_label || 'ID',
      img: editForm.img
    }).eq('id', editing.id)
    if (error) { toast(error.message); return }
    setEditing(null); toast('Produk diupdate')
  }

  const openKeys = (p: Product) => {
    setKeysProduct(p)
    setKeysInput('')
  }
  const restockKeys = async () => {
    if (!keysProduct) return
    const lines = keysInput.split('\n').map(x => x.trim()).filter(Boolean)
    if (lines.length === 0) { toast('Isi minimal 1 key'); return }
    const rows = lines.map(k => ({
      product_id: keysProduct.id, key_value: k, status: 'available' as const
    }))
    const { error } = await supabase.from('product_keys').insert(rows)
    if (error) { toast(error.message); return }
    setKeysInput(''); toast(`${rows.length} key ditambahkan`)
  }
  const delKey = async (id: number) => {
    await supabase.from('product_keys').delete().eq('id', id); toast('Key dihapus')
  }

  const saveVoucher = async () => {
    if (!vcForm.code || !vcForm.disc) { toast('Lengkapi voucher'); return }
    const { error } = await supabase.from('vouchers').insert({
      code: vcForm.code.trim().toUpperCase(), disc: parseInt(vcForm.disc),
      group_id: vcForm.group_id ? parseInt(vcForm.group_id) : null
    })
    if (error) { toast(error.message); return }
    setVcForm({ code: '', disc: '', group_id: '' }); toast('Voucher ditambahkan')
  }
  const delVoucher = async (id: number) => { await supabase.from('vouchers').delete().eq('id', id); toast('Voucher dihapus') }

  const addBanner = async () => {
    if (!bnForm.title || !bnForm.url) { toast('Judul & URL wajib'); return }
    const { error } = await supabase.from('banners').insert(bnForm)
    if (error) { toast(error.message); return }
    setBnForm({ title: '', url: '', type: 'image' }); toast('Banner ditambahkan')
  }
  const delBanner = async (id: number) => { await supabase.from('banners').delete().eq('id', id); toast('Banner dihapus') }

  const savePayment = async () => {
    const { error } = await supabase.from('settings').upsert({ key: 'payment', value: payForm, updated_at: new Date().toISOString() })
    if (error) { toast(error.message); return }
    toast('Pembayaran tersimpan')
  }
  const saveLogo = async () => {
    const { error } = await supabase.from('settings').upsert({ key: 'branding', value: { logoUrl: logoForm }, updated_at: new Date().toISOString() })
    if (error) { toast(error.message); return }
    toast('Logo tersimpan')
  }
  const saveMaintenance = async (enabled: boolean) => {
    const { error } = await supabase.from('settings').upsert({
      key: 'maintenance',
      value: { enabled, message: maintenance.message },
      updated_at: new Date().toISOString()
    })
    if (error) { toast(error.message); return }
    setMaintenance({ ...maintenance, enabled })
    toast(enabled ? 'Web dimaintenance' : 'Web aktif kembali')
  }
  const addMusic = async () => {
    if (!msForm.title || !msForm.url) { toast('Lengkapi lagu'); return }
    const { error } = await supabase.from('music').insert(msForm)
    if (error) { toast(error.message); return }
    setMsForm({ title: '', url: '' }); toast('Lagu ditambahkan')
  }
  const delMusic = async (id: number) => { await supabase.from('music').delete().eq('id', id); toast('Lagu dihapus') }

  const saveAdmin = async () => {
    if (!adForm.username || !adForm.password) { toast('Lengkapi'); return }
    const { error } = await supabase.auth.signUp({
      email: adForm.username.trim(), password: adForm.password,
      options: { data: { name: adForm.name || adForm.username } }
    })
    if (error) { toast(error.message); return }
    toast('Admin dibuat (minta user login lalu promote)')
    setAdForm({ username: '', password: '', name: '' })
  }
  const delAdmin = async (id: string) => {
    if (admins.length <= 1) { toast('Minimal 1 admin'); return }
    await supabase.from('profiles').update({ role: 'user' }).eq('id', id); toast('Admin dihapus')
  }

  const openVerify = (o: Order) => {
    setVerifyOrder(o); setVerifyStatus(o.status === 'dec' ? 'dec' : 'acc'); setVerifyNote(o.admin_note || '')
  }
  const submitVerify = async () => {
    if (!verifyOrder) return
    const { error } = await supabase.from('orders').update({
      status: verifyStatus, admin_note: verifyNote, updated_at: new Date().toISOString()
    }).eq('id', verifyOrder.id)
    if (error) { toast(error.message); return }
    setVerifyOrder(null); toast('Status diverifikasi')
  }
  const delOrder = async (id: number) => { await supabase.from('orders').delete().eq('id', id); toast('Dihapus') }

  if (!authChecked) {
    return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#5aa9ff' }}>Memuat...</div>
  }

  const isSuper = profile?.role === 'super'
  if (maintenance.enabled && !isSuper) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 500, background: '#05060a', display: 'grid', placeItems: 'center', padding: 30, textAlign: 'center' }}>
        <div style={{ maxWidth: 400 }}>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', background: 'linear-gradient(180deg,#fff,#5aa9ff)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', marginBottom: 12 }}>{maintenance.message}</h1>
          <p style={{ color: 'var(--muted)', fontSize: '.9rem', lineHeight: 1.6 }}>Silakan kembali beberapa saat lagi.</p>
        </div>
      </div>
    )
  }

  const bellCount = profile?.role === 'admin' || profile?.role === 'super'
    ? orders.filter(o => o.status === 'wait').length
    : orders.filter(o => o.status !== 'wait').length
  const userOrders = orders.filter(o => o.user_id === profile?.id)
  const isAdmin = profile?.role === 'admin' || profile?.role === 'super'
  const showAdmin = isAdmin && screen === 'admin'

  return (
    <>
      <Fireworks />

      <div className="app">
        <div className="topbar">
          <div className="tb-left">
            <button className="tb-menu" onClick={() => setDrawerOpen(true)}>☰</button>
            <div className="tb-logo">
              {logoUrl ? <img src={logoUrl} alt="logo" /> : <div className="fallback">A</div>}
            </div>
            <div className="tb-name">ARZLIX STORE</div>
          </div>
          <div className="tb-right">
            <div className="tb-bell" onClick={() => {
              if (!user) { setAuthOpen(true); return }
              if (profile?.role === 'user') setInboxOpen(true)
              else if (isAdmin) { setScreen('admin'); setAdminTab('mailbox') }
            }}>
              🔔{bellCount > 0 && <div className="dot">{bellCount}</div>}
            </div>

            {isAdmin && (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={e => { e.stopPropagation(); setMenuOpen(v => !v) }}
                  style={{
                    width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center',
                    background: 'rgba(255,255,255,.04)', border: '1px solid var(--line)',
                    color: 'var(--txt)', cursor: 'pointer', fontSize: '1.1rem'
                  }}
                >⋯</button>
                {menuOpen && (
                  <div
                    onClick={e => e.stopPropagation()}
                    style={{
                      position: 'absolute', right: 0, top: 48, minWidth: 200, zIndex: 30,
                      background: 'linear-gradient(180deg, rgba(20,28,46,.98), rgba(12,16,24,.98))',
                      border: '1px solid var(--line2)', borderRadius: 12, padding: 6,
                      boxShadow: '0 12px 32px rgba(0,0,0,.6)'
                    }}
                  >
                    <button
                      onClick={() => { setMenuOpen(false); setScreen(showAdmin ? 'shop' : 'admin') }}
                      style={{
                        width: '100%', textAlign: 'left', padding: '10px 12px',
                        background: 'transparent', border: 'none', color: 'var(--txt)',
                        cursor: 'pointer', borderRadius: 8, fontSize: '.85rem', fontWeight: 600,
                        fontFamily: 'inherit'
                      }}
                    >
                      {showAdmin ? '🛍️ Lihat Toko' : '⚙️ Dashboard Admin'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="tb-avatar" onClick={() => user ? setDrawerOpen(true) : setAuthOpen(true)}>
              {user && profile ? (profile.name || profile.phone || 'U')[0].toUpperCase() : '👤'}
            </div>
          </div>
        </div>

        {!showAdmin && (
          <div id="userView" className="fade-in">
            {!openGroupId && (
              <>
                <div className="hero">
                  <div className="hero-box">
                    <div className="hero-track" style={{ transform: `translateX(-${bannerIdx * 100}%)` }}>
                      {banners.length === 0
                        ? <div className="hero-slide"><div className="empty">Belum ada banner</div></div>
                        : banners.map(b => (
                          <div className="hero-slide" key={b.id}>
                            {b.type === 'video'
                              ? <video src={b.url} autoPlay muted loop playsInline />
                              : <img src={b.url} alt="banner" />}
                            {b.title && <div className="cap">{b.title}</div>}
                          </div>
                        ))}
                    </div>
                    <button className="hero-arrow prev" onClick={() => banners.length > 1 && setBannerIdx((bannerIdx - 1 + banners.length) % banners.length)}>‹</button>
                    <button className="hero-arrow next" onClick={() => banners.length > 1 && setBannerIdx((bannerIdx + 1) % banners.length)}>›</button>
                  </div>
                  <div className="hero-dots">
                    {banners.map((_, i) => (
                      <span key={i} className={i === bannerIdx ? 'active' : ''} onClick={() => setBannerIdx(i)} />
                    ))}
                  </div>
                </div>

                <div className="tokocard">
                  <div className="bg-icon">🛒</div>
                  <div className="tk-head">
                    <div className="tk-icon">🛒</div>
                    <div><h2>Toko</h2><p>Pilih kategori game / layanan</p></div>
                  </div>
                  <div className="tk-count"><b>{filteredGroups.length}</b> KATEGORI</div>
                </div>

                <div className="search-wrap" style={{ marginTop: 14 }}>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari kategori / produk..." />
                </div>

                <div className="sec-title">Pilih Kategori</div>
                <div className="prod-grid">
                  {filteredGroups.length === 0 && (
                    <div className="empty-note" style={{ gridColumn: '1/-1' }}>Kategori tidak ditemukan</div>
                  )}
                  {filteredGroups.map(g => {
                    const total = products.filter(p => p.group_id === g.id).length
                    const activeCount = products.filter(p => p.group_id === g.id && p.active).length
                    return (
                      <div className="pcard" key={g.id} onClick={() => setOpenGroupId(g.id)}>
                        {g.img
                          ? <img className="pimg" src={g.img} alt={g.name} />
                          : <div className="pimg-ph">No Image</div>}
                        <div className="pbody">
                          <div className="ptag">KATEGORI</div>
                          <div className="pname">{g.name}</div>
                          <div className="pdesc">{g.descr}</div>
                          <div className="pprice" style={{ fontSize: '.82rem', color: 'var(--blue3)' }}>
                            {total} produk {activeCount !== total ? `(${activeCount} ON)` : ''}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            {openGroupId && (
              <div className="fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px 4px' }}>
                  <button className="btn sm ghost" onClick={() => setOpenGroupId(null)}>← Kembali</button>
                  <div className="tb-name" style={{ fontSize: '.86rem', textAlign: 'right' }}>
                    {groups.find(g => g.id === openGroupId)?.name}
                    <span>{groupProducts.length} PRODUK</span>
                  </div>
                </div>

                <div className="prod-grid" style={{ paddingTop: 12 }}>
                  {groupProducts.length === 0 && (
                    <div className="empty-note" style={{ gridColumn: '1/-1' }}>Belum ada produk di kategori ini</div>
                  )}
                  {groupProducts.map(p => (
                    <div
                      className="pcard"
                      key={p.id}
                      onClick={() => p.active && openCheckout(p)}
                      style={{ opacity: p.active ? 1 : .55 }}
                    >
                      {p.pinned && <div className="badge-pin">PINNED</div>}
                      {!p.active && (
                        <div style={{
                          position: 'absolute', top: 10, left: 10, zIndex: 2,
                          background: 'rgba(255,92,122,.85)', color: '#fff',
                          fontSize: '.58rem', fontWeight: 800, padding: '3px 9px',
                          borderRadius: 999, letterSpacing: '.06em', textTransform: 'uppercase',
                          border: '1px solid rgba(255,255,255,.4)'
                        }}>STATUS: OFF</div>
                      )}
                      {p.img
                        ? <img className="pimg" src={p.img} alt={p.name} />
                        : <div className="pimg-ph">No Image</div>}
                      <div className="pbody">
                        <div className="ptag">{p.is_key ? '🔑 KEY' : 'STATUS: ON'}</div>
                        <div className="pname">{p.name}</div>
                        <div className="pdesc">{p.descr}</div>
                        <div className="prating"><span className="star">★</span>{Number(p.rating).toFixed(1)} ({p.reviews}) Ulasan</div>
                        <div className="pprice">Rp {fmt(p.price)}</div>
                        <div className="pactions">
                          <button
                            className="btn-buy"
                            disabled={!p.active}
                            onClick={e => { e.stopPropagation(); openCheckout(p) }}
                            style={{ opacity: p.active ? 1 : .5, cursor: p.active ? 'pointer' : 'not-allowed' }}
                          >🛒 {p.active ? 'Beli' : 'OFF'}</button>
                          <button className="btn-dl" onClick={e => { e.stopPropagation(); toast('Info produk: ' + p.name) }}>ℹ</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {user && profile?.role === 'user' && !openGroupId && (
              <>
                <div className="sec-title">Kotak Pesan</div>
                <div style={{ padding: '0 16px 20px' }}>
                  {userOrders.length === 0 && <div className="empty-note">Belum ada pesanan</div>}
                  {userOrders.map(o => (
                    <div key={o.id} className={`msg-card ${o.status === 'acc' ? 'acc' : o.status === 'dec' ? 'dec' : 'wait'}`}>
                      <div className="head">
                        <strong>{o.product_name} — Rp {fmt(o.total)}</strong>
                        <span className={`tag ${o.status === 'acc' ? 'ok' : o.status === 'dec' ? 'danger' : 'warn'}`}>
                          {o.status === 'acc' ? '✅ Disetujui' : o.status === 'dec' ? '❌ Ditolak' : '⏳ Menunggu'}
                        </span>
                      </div>
                      <div className="meta" style={{ fontSize: '.72rem', color: 'var(--muted)' }}>
                        {new Date(o.created_at).toLocaleString('id-ID')} • {o.field_label}: {o.game_id}{o.voucher_code ? ' • Voucher: ' + o.voucher_code : ''}
                      </div>
                      {o.admin_note && <div className="note">💬 {o.admin_note}</div>}
                      {o.delivered_key && (
                        <div style={{ marginTop: 8, padding: '10px 12px', borderRadius: 10, background: 'rgba(43,127,255,.1)', border: '1px dashed var(--blue3)', fontFamily: 'monospace', fontSize: '.85rem', wordBreak: 'break-all', color: 'var(--blue3)' }}>🔑 {o.delivered_key}</div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {showAdmin && (
          <div id="adminView" className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 16px 0' }}>
              <div className="sec-title" style={{ margin: 0 }}>Panel Admin</div>
              <button className="btn sm ghost" onClick={() => setScreen('shop')}>← Kembali ke Toko</button>
            </div>
            <div className="admin-tabs" style={{ marginTop: 10 }}>
              {(['products', 'vouchers', 'banner', 'payment', 'mailbox', 'admins', 'music', 'branding', 'visitor', ...(isSuper ? ['super'] : [])] as string[]).map(t => (
                <button key={t} className={`admin-tab ${adminTab === t ? 'active' : ''}`} onClick={() => setAdminTab(t)}>
                  {t}
                </button>
              ))}
            </div>

            {adminTab === 'products' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Tambah Kelompok Produk</h3>
                  <div className="row">
                    <div className="field"><label>Nama Kelompok</label><input value={grForm.name} onChange={e => setGrForm({ ...grForm, name: e.target.value })} placeholder="Free Fire" /></div>
                    <div className="field"><label>Deskripsi</label><input value={grForm.descr} onChange={e => setGrForm({ ...grForm, descr: e.target.value })} placeholder="Top up diamond" /></div>
                  </div>
                  <div className="field"><label>URL Foto</label><input value={grForm.img} onChange={e => setGrForm({ ...grForm, img: e.target.value })} placeholder="https://..." /></div>
                  <button className="btn sm" onClick={saveGroup}>+ Tambah Kelompok</button>
                </div>

                <div className="card">
                  <h3>⚡ Tambah Produk Cepat (Batch)</h3>
                  <p style={{ fontSize: '.76rem', color: 'var(--muted)', marginBottom: 12 }}>
                    Satu form → banyak produk sekaligus. Logo & keterangan dipakai untuk semua.
                  </p>
                  <div className="field"><label>Kelompok</label>
                    <select value={batchForm.group_id} onChange={e => setBatchForm({ ...batchForm, group_id: e.target.value })}>
                      <option value="">— pilih kelompok —</option>
                      {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                  </div>
                  <div className="field"><label>Nama Produk (satu per baris)</label>
                    <textarea rows={4} value={batchForm.names} onChange={e => setBatchForm({ ...batchForm, names: e.target.value })}
                      placeholder={'100 DM\n200 DM\n400 DM'} /></div>
                  <div className="field"><label>Harga (satu per baris, atau 1 harga untuk semua)</label>
                    <textarea rows={3} value={batchForm.prices} onChange={e => setBatchForm({ ...batchForm, prices: e.target.value })}
                      placeholder={'10000\n19000\n35000\natau: 10000'} /></div>
                  <div className="row">
                    <div className="field"><label>Keterangan (1× untuk semua)</label>
                      <input value={batchForm.descr} onChange={e => setBatchForm({ ...batchForm, descr: e.target.value })} placeholder="Murah meriah" /></div>
                    <div className="field"><label>Label Input ID</label>
                      <input value={batchForm.field_label} onChange={e => setBatchForm({ ...batchForm, field_label: e.target.value })} placeholder="UID / ID Game" /></div>
                  </div>
                  <div className="field"><label>URL Logo (1× untuk semua)</label>
                    <input value={batchForm.img} onChange={e => setBatchForm({ ...batchForm, img: e.target.value })} placeholder="https://..." /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.82rem', marginBottom: 12, cursor: 'pointer' }}>
                    <input type="checkbox" checked={batchForm.is_key} onChange={e => setBatchForm({ ...batchForm, is_key: e.target.checked })} style={{ width: 'auto' }} />
                    🔑 Produk Key (stok key dari admin)
                  </label>
                  <button className="btn sm" onClick={saveBatch}>+ Tambah Batch</button>
                </div>

                <div className="card">
                  <h3>Tambah Produk (satuan)</h3>
                  <div className="row">
                    <div className="field"><label>Kelompok</label>
                      <select value={spForm.group_id} onChange={e => setSpForm({ ...spForm, group_id: e.target.value })}>
                        <option value="">— pilih —</option>
                        {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                      </select>
                    </div>
                    <div className="field"><label>Nama Produk</label><input value={spForm.name} onChange={e => setSpForm({ ...spForm, name: e.target.value })} placeholder="100 DM" /></div>
                    <div className="field"><label>Harga (Rp)</label><input type="number" value={spForm.price} onChange={e => setSpForm({ ...spForm, price: e.target.value })} placeholder="10000" /></div>
                  </div>
                  <div className="row">
                    <div className="field"><label>Keterangan</label><input value={spForm.descr} onChange={e => setSpForm({ ...spForm, descr: e.target.value })} placeholder="Proses cepat" /></div>
                    <div className="field"><label>Label Input ID</label><input value={spForm.field_label} onChange={e => setSpForm({ ...spForm, field_label: e.target.value })} placeholder="UID / ID Game" /></div>
                  </div>
                  <div className="field"><label>URL Foto</label><input value={spForm.img} onChange={e => setSpForm({ ...spForm, img: e.target.value })} placeholder="https://..." /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.82rem', marginBottom: 12, cursor: 'pointer' }}>
                    <input type="checkbox" checked={spForm.is_key} onChange={e => setSpForm({ ...spForm, is_key: e.target.checked })} style={{ width: 'auto' }} />
                    🔑 Produk Key (stok key dari admin)
                  </label>
                  <button className="btn sm" onClick={saveSub}>+ Tambah Produk</button>
                </div>

                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Daftar Kelompok & Produk</div>
                {groups.length === 0 && <div className="empty-note">Belum ada kelompok</div>}
                {groups.map(g => {
                  const subs = products.filter(p => p.group_id === g.id)
                  return (
                    <div className="card" key={g.id} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <div><strong>{g.name}</strong><div className="meta" style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: 2 }}>{g.descr}</div></div>
                        <button className="btn sm danger" onClick={() => delGroup(g.id)}>Hapus</button>
                      </div>
                      {subs.length === 0 && <div className="empty-note">Belum ada produk</div>}
                      {subs.map(s => {
                        const keyStock = keys.filter(k => k.product_id === s.id && k.status === 'available').length
                        return (
                          <div className="list-item" key={s.id}>
                            <div>
                              <div>
                                <strong>{s.name}</strong> — Rp {fmt(s.price)}{' '}
                                {s.pinned && <span className="tag">PINNED</span>}{' '}
                                {!s.active && <span className="tag danger">OFF</span>}{' '}
                                {s.is_key && <span className="tag ok">🔑 {keyStock}</span>}
                              </div>
                              <div className="meta">{s.descr} • Field: {s.field_label || 'ID'}</div>
                            </div>
                            <div className="actions">
                              {s.is_key && (
                                <button className="btn sm ghost" onClick={() => openKeys(s)} title="Kelola key">🔑</button>
                              )}
                              <button className="btn sm ghost" onClick={() => openEdit(s)} title="Edit">✏️</button>
                              <button className={`btn sm ${s.pinned ? '' : 'ghost'}`} onClick={() => togglePin(s)} title="Pin">📌</button>
                              <button className={`btn sm ${s.active ? 'ok' : 'ghost'}`} onClick={() => toggleActive(s)} title="Aktif/Nonaktif">{s.active ? 'ON' : 'OFF'}</button>
                              <button className="btn sm danger" onClick={() => delSub(s.id)}>Hapus</button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )}

            {adminTab === 'vouchers' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Tambah Voucher</h3>
                  <div className="row">
                    <div className="field"><label>Kode</label><input value={vcForm.code} onChange={e => setVcForm({ ...vcForm, code: e.target.value })} placeholder="HEMAT10" /></div>
                    <div className="field"><label>Diskon (%)</label><input type="number" value={vcForm.disc} onChange={e => setVcForm({ ...vcForm, disc: e.target.value })} placeholder="10" /></div>
                  </div>
                  <div className="field"><label>Khusus Produk (kosong = semua)</label>
                    <select value={vcForm.group_id} onChange={e => setVcForm({ ...vcForm, group_id: e.target.value })}>
                      <option value="">— Semua Produk —</option>
                      {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                  </div>
                  <button className="btn sm" onClick={saveVoucher}>+ Tambah Voucher</button>
                </div>
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Daftar Voucher</div>
                {vouchers.length === 0 && <div className="empty-note">Belum ada voucher</div>}
                {vouchers.map(v => {
                  const gr = v.group_id ? groups.find(g => g.id === v.group_id)?.name : 'Semua Produk'
                  return (
                    <div className="list-item" key={v.id}>
                      <div><strong style={{ color: 'var(--blue3)' }}>{v.code}</strong> — Diskon {v.disc}% <span className="tag">{gr}</span></div>
                      <button className="btn sm danger" onClick={() => delVoucher(v.id)}>Hapus</button>
                    </div>
                  )
                })}
              </div>
            )}

            {adminTab === 'banner' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Tambah Banner</h3>
                  <div className="field"><label>Judul / Berita</label><input value={bnForm.title} onChange={e => setBnForm({ ...bnForm, title: e.target.value })} placeholder="Promo minggu ini..." /></div>
                  <div className="field"><label>URL Foto / Video (mp4)</label><input value={bnForm.url} onChange={e => setBnForm({ ...bnForm, url: e.target.value })} placeholder="https://..." /></div>
                  <div className="field"><label>Tipe</label>
                    <select value={bnForm.type} onChange={e => setBnForm({ ...bnForm, type: e.target.value as any })}>
                      <option value="image">Foto</option><option value="video">Video</option>
                    </select>
                  </div>
                  <button className="btn sm" onClick={addBanner}>+ Tambah Banner</button>
                </div>
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Daftar Banner</div>
                {banners.length === 0 && <div className="empty-note">Belum ada banner</div>}
                {banners.map(b => (
                  <div className="list-item" key={b.id}>
                    <div><strong>{b.title || '(tanpa judul)'}</strong><div className="meta">{b.type} • {b.url}</div></div>
                    <button className="btn sm danger" onClick={() => delBanner(b.id)}>Hapus</button>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'payment' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>QR Pembayaran</h3>
                  <div className="field"><label>URL Foto QR</label><input value={payForm.qrUrl} onChange={e => setPayForm({ ...payForm, qrUrl: e.target.value })} placeholder="https://..." /></div>
                  <div className="field"><label>Nama Bank / E-Wallet</label><input value={payForm.bank} onChange={e => setPayForm({ ...payForm, bank: e.target.value })} placeholder="BCA / Dana / QRIS" /></div>
                  <div className="field"><label>Nomor Tujuan (opsional)</label><input value={payForm.num} onChange={e => setPayForm({ ...payForm, num: e.target.value })} placeholder="08xxxxxxxxxx" /></div>
                  <button className="btn sm" onClick={savePayment}>Simpan</button>
                  {payForm.qrUrl && (
                    <div className="qr-box" style={{ marginTop: 14 }}>
                      <img src={payForm.qrUrl} alt="QR" style={{ width: 160, height: 160 }} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {adminTab === 'mailbox' && (
              <div className="admin-panel active">
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0, marginTop: 6 }}>Kotak Masuk Bukti Bayar</div>
                {orders.length === 0 && <div className="empty-note">Belum ada bukti bayar</div>}
                {orders.map(o => (
                  <div key={o.id} style={{
                    background: 'linear-gradient(180deg, rgba(20,28,46,.9), rgba(12,16,24,.9))',
                    border: `1px solid ${o.status === 'acc' ? 'rgba(52,211,153,.4)' : o.status === 'dec' ? 'rgba(255,92,122,.4)' : 'rgba(251,191,36,.35)'}`,
                    borderRadius: 14, padding: 14, marginBottom: 10,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: '.92rem' }}>{o.product_name}</strong>
                        <span className={`tag ${o.status === 'acc' ? 'ok' : o.status === 'dec' ? 'danger' : 'warn'}`}>
                          {o.status === 'acc' ? 'ACC' : o.status === 'dec' ? 'DITOLAK' : 'MENUNGGU'}
                        </span>
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--blue3)', fontSize: '.95rem' }}>Rp {fmt(o.total)}</div>
                    </div>
                    <div style={{ fontSize: '.74rem', color: 'var(--muted)', marginBottom: 8, lineHeight: 1.5 }}>
                      {new Date(o.created_at).toLocaleString('id-ID')} • {o.field_label}: <b style={{ color: 'var(--txt)' }}>{o.game_id}</b>
                      {o.voucher_code ? ` • Voucher: ${o.voucher_code}` : ''}
                    </div>
                    {o.proof_url && (
                      <div style={{ marginBottom: 10 }}>
                        <a href={o.proof_url} target="_blank" rel="noreferrer">
                          <img src={o.proof_url} alt="bukti" style={{ maxWidth: '100%', maxHeight: 160, borderRadius: 10, border: '1px solid var(--line2)' }} />
                        </a>
                      </div>
                    )}
                    {o.delivered_key && (
                      <div style={{ marginBottom: 10, padding: '8px 10px', borderRadius: 8, background: 'rgba(43,127,255,.1)', border: '1px dashed var(--blue3)', fontFamily: 'monospace', fontSize: '.78rem', color: 'var(--blue3)' }}>
                        🔑 {o.delivered_key}
                      </div>
                    )}
                    {o.admin_note && (
                      <div style={{ marginBottom: 10, fontSize: '.78rem', color: 'var(--muted)', fontStyle: 'italic' }}>💬 {o.admin_note}</div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn sm" onClick={() => openVerify(o)}>Verifikasi</button>
                      <button className="btn sm danger" onClick={() => delOrder(o.id)}>Hapus</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'admins' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Tambah Admin Baru</h3>
                  <div className="row">
                    <div className="field"><label>Email</label><input value={adForm.username} onChange={e => setAdForm({ ...adForm, username: e.target.value })} placeholder="admin@contoh.com" /></div>
                    <div className="field"><label>Password</label><input type="password" value={adForm.password} onChange={e => setAdForm({ ...adForm, password: e.target.value })} placeholder="••••••••" /></div>
                  </div>
                  <div className="field"><label>Nama</label><input value={adForm.name} onChange={e => setAdForm({ ...adForm, name: e.target.value })} placeholder="Nama admin" /></div>
                  <button className="btn sm" onClick={saveAdmin}>+ Tambah Admin</button>
                </div>
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Daftar Admin</div>
                {admins.map(a => (
                  <div className="list-item" key={a.id}>
                    <div><strong>{a.name || '-'}</strong><div className="meta">{a.phone}</div></div>
                    <button className="btn sm danger" onClick={() => delAdmin(a.id)}>Hapus</button>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'music' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Tambah Lagu</h3>
                  <div className="field"><label>Judul Lagu</label><input value={msForm.title} onChange={e => setMsForm({ ...msForm, title: e.target.value })} placeholder="Judul" /></div>
                  <div className="field"><label>URL Audio (mp3)</label><input value={msForm.url} onChange={e => setMsForm({ ...msForm, url: e.target.value })} placeholder="https://...mp3" /></div>
                  <button className="btn sm" onClick={addMusic}>+ Tambah Lagu</button>
                </div>
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Daftar Lagu</div>
                {music.length === 0 && <div className="empty-note">Belum ada lagu</div>}
                {music.map(m => (
                  <div className="list-item" key={m.id}>
                    <div><strong>{m.title}</strong><div className="meta">{m.url}</div></div>
                    <button className="btn sm danger" onClick={() => delMusic(m.id)}>Hapus</button>
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'branding' && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>Logo Website</h3>
                  <div className="field"><label>URL Logo</label><input value={logoForm} onChange={e => setLogoForm(e.target.value)} placeholder="https://... (kosongkan = default)" /></div>
                  <button className="btn sm" onClick={saveLogo}>Simpan Logo</button>
                </div>
              </div>
            )}

            {adminTab === 'visitor' && (
              <div className="admin-panel active">
                <div className="sec-title" style={{ marginLeft: 0, marginRight: 0, marginTop: 6 }}>Live Visitor Log</div>
                <p style={{ fontSize: '.76rem', color: 'var(--muted)', padding: '0 0 12px', lineHeight: 1.5 }}>
                  Log 100 kunjungan terakhir. IP diambil dari header request server, battery kalau user kasih izin.
                </p>
                {visitorLogs.length === 0 && <div className="empty-note">Belum ada log kunjungan</div>}
                {visitorLogs.map(v => (
                  <div key={v.id} style={{
                    background: 'rgba(5,8,15,.55)', border: '1px solid var(--line)',
                    borderRadius: 10, padding: '10px 12px', marginBottom: 8,
                    fontFamily: 'monospace', fontSize: '.74rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                      <span style={{ color: 'var(--blue3)', fontWeight: 700 }}>{v.ip}</span>
                      <span style={{ color: 'var(--muted)' }}>{new Date(v.created_at).toLocaleString('id-ID')}</span>
                    </div>
                    <div style={{ color: 'var(--txt)', marginBottom: 2 }}>{v.device || '-'}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '.68rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>UA: {v.user_agent || '-'}</div>
                    {v.battery != null && (
                      <div style={{ color: 'var(--muted)', fontSize: '.68rem', marginTop: 2 }}>
                        Battery: {v.battery.toFixed(0)}% {v.charging ? '(charging)' : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {adminTab === 'super' && isSuper && (
              <div className="admin-panel active">
                <div className="card">
                  <h3>🚨 Maintenance Mode (Kill Switch)</h3>
                  <p style={{ fontSize: '.78rem', color: 'var(--muted)', marginBottom: 12 }}>
                    Kalau ON, semua user & admin biasa lihat halaman "dalam perbaikan". Cuma Super User yang bisa akses.
                  </p>
                  <div className="field"><label>Pesan Maintenance</label>
                    <input value={maintenance.message} onChange={e => setMaintenance({ ...maintenance, message: e.target.value })} /></div>
                  <button
                    className={`btn sm ${maintenance.enabled ? 'danger' : 'ok'}`}
                    onClick={() => saveMaintenance(!maintenance.enabled)}
                  >{maintenance.enabled ? '❌ Matikan Maintenance (Aktifkan Web)' : '🚨 Aktifkan Maintenance'}</button>
                  <div style={{ marginTop: 12, fontSize: '.76rem', color: 'var(--muted)' }}>
                    Status: <b style={{ color: maintenance.enabled ? 'var(--danger)' : 'var(--ok)' }}>{maintenance.enabled ? 'ON — Web mati' : 'OFF — Web aktif'}</b>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`drawer-bg ${drawerOpen ? 'show' : ''}`} onClick={() => setDrawerOpen(false)} />
      <div className={`drawer ${drawerOpen ? 'show' : ''}`}>
        <h3>Menu</h3>
        {user && profile && (
          <div className="d-user">
            <div className="tb-avatar">{(profile.name || profile.phone || 'U')[0].toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '.9rem' }}>{profile.name || profile.phone}</div>
              <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>{profile.role === 'super' ? 'owner' : profile.role}</div>
            </div>
          </div>
        )}
        {!user && (
          <button className="d-item" onClick={() => { setDrawerOpen(false); setAuthOpen(true) }}>🔑 Login / Daftar</button>
        )}
        {user && profile?.role === 'user' && (
          <button className="d-item" onClick={() => { setDrawerOpen(false); setInboxOpen(true) }}>📬 Kotak Pesan</button>
        )}
        {isAdmin && (
          <button className="d-item" onClick={() => { setDrawerOpen(false); setScreen(showAdmin ? 'shop' : 'admin') }}>
            {showAdmin ? '🛍️ Lihat Toko' : '⚙️ Dashboard Admin'}
          </button>
        )}
        <button className="d-item" onClick={() => { setDrawerOpen(false); toggleMusic() }}>🎵 Musik ({musicPlaying ? 'On' : 'Off'})</button>
        {user && <button className="d-item danger" onClick={logout}>🚪 Keluar</button>}
      </div>

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onSuccess={() => { setAuthOpen(false); toast('Berhasil masuk') }}
        />
      )}

      {editing && (
        <div className="modal-bg show" onClick={() => setEditing(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Edit Produk</h2>
            <p className="sub">{editing.name}</p>
            <div className="field"><label>Nama Produk</label>
              <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></div>
            <div className="field"><label>Harga (Rp)</label>
              <input type="number" value={editForm.price} onChange={e => setEditForm({ ...editForm, price: e.target.value })} /></div>
            <div className="field"><label>Keterangan</label>
              <textarea rows={2} value={editForm.descr} onChange={e => setEditForm({ ...editForm, descr: e.target.value })} /></div>
            <div className="field"><label>Label Input ID</label>
              <input value={editForm.field_label} onChange={e => setEditForm({ ...editForm, field_label: e.target.value })} /></div>
            <div className="field"><label>URL Foto</label>
              <input value={editForm.img} onChange={e => setEditForm({ ...editForm, img: e.target.value })} /></div>
            <div className="row">
              <button className="btn ghost" onClick={() => setEditing(null)}>Batal</button>
              <button className="btn ok" onClick={saveEdit}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {keysProduct && (
        <div className="modal-bg show" onClick={() => setKeysProduct(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>🔑 Kelola Key</h2>
            <p className="sub">{keysProduct.name}</p>
            <div className="field"><label>Tambah Key (satu per baris)</label>
              <textarea rows={4} value={keysInput} onChange={e => setKeysInput(e.target.value)}
                placeholder={'KEY-AAAA\nKEY-BBBB\nKEY-CCCC'} /></div>
            <button className="btn sm" onClick={restockKeys}>+ Tambah Key</button>

            <div className="sec-title" style={{ marginLeft: 0, marginRight: 0 }}>Stok Key</div>
            {keys.filter(k => k.product_id === keysProduct.id).length === 0 && (
              <div className="empty-note">Belum ada key</div>
            )}
            {keys.filter(k => k.product_id === keysProduct.id).map(k => (
              <div className="list-item" key={k.id}>
                <div>
                  <div><strong style={{ fontFamily: 'monospace' }}>{k.key_value}</strong></div>
                  <div className="meta">
                    <span className={`tag ${k.status === 'used' ? 'warn' : 'ok'}`}>{k.status.toUpperCase()}</span>
                  </div>
                </div>
                {k.status === 'available' && (
                  <button className="btn sm danger" onClick={() => delKey(k.id)}>Hapus</button>
                )}
              </div>
            ))}
            <button className="btn block ghost" style={{ marginTop: 12 }} onClick={() => setKeysProduct(null)}>Tutup</button>
          </div>
        </div>
      )}

      {coOpen && coProduct && (
        <div className="modal-bg show" onClick={() => setCoOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {coStep === 1 && (
              <>
                <span className="step-badge">Langkah 1</span>
                <h2>{coProduct.name}</h2>
                <p className="sub">{groups.find(g => g.id === coProduct.group_id)?.name} • {coProduct.descr}</p>
                <div className="field"><label>{coProduct.field_label || 'ID'}</label>
                  <input value={coGameId} onChange={e => setCoGameId(e.target.value)} placeholder="Masukkan ID" /></div>
                <div className="field"><label>Kode Voucher (opsional)</label>
                  <input value={coVoucher} onChange={e => applyVoucher(e.target.value)} placeholder="Masukkan kode voucher" />
                  <div style={{ fontSize: '.72rem', marginTop: 6, color: coVoucherMsg.startsWith('✓') ? 'var(--ok)' : 'var(--danger)' }}>{coVoucherMsg}</div>
                </div>
                <div className="total-box">
                  <div className="lbl">Total</div>
                  <div className="val">
                    {coVoucherValid && <small>Rp {fmt(coProduct.price)}</small>}
                    Rp {fmt(coFinalPrice)}
                  </div>
                </div>
                <div className="row">
                  <button className="btn ghost" onClick={() => setCoOpen(false)}>Batal</button>
                  <button className="btn" onClick={goToPayment}>Lanjut Bayar</button>
                </div>
              </>
            )}
            {coStep === 2 && (
              <>
                <span className="step-badge">Langkah 2</span>
                <h2>Pembayaran</h2>
                <p className="sub">Scan QR di bawah untuk membayar.</p>
                <div className="qr-box"><img src={payment.qrUrl} alt="QR" /></div>
                <div style={{ textAlign: 'center', fontSize: '.82rem', color: 'var(--muted)', marginBottom: 10 }}>
                  Bank/E-Wallet: <b style={{ color: 'var(--blue3)' }}>{payment.bank || '-'}</b>
                  {payment.num && <><br />Nomor: <b style={{ color: 'var(--blue3)' }}>{payment.num}</b></>}
                </div>
                <div className="total-box"><div className="lbl">Total Bayar</div><div className="val">Rp {fmt(coFinalPrice)}</div></div>

                <div className="field">
                  <label>Upload Bukti Bayar</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => { const f = e.target.files?.[0]; if (f) uploadProof(f) }}
                    style={{
                      padding: 10, background: 'rgba(5,8,15,.8)',
                      border: '1px solid var(--line)', borderRadius: 11,
                      color: 'var(--txt)', fontSize: '.85rem', width: '100%'
                    }}
                  />
                  {coUploading && <div style={{ fontSize: '.72rem', marginTop: 6, color: 'var(--muted)' }}>Mengunggah...</div>}
                  {coProof && (
                    <div style={{ marginTop: 10, textAlign: 'center' }}>
                      <img src={coProof} alt="bukti" style={{ maxWidth: '100%', maxHeight: 180, borderRadius: 10, border: '1px solid var(--line2)' }} />
                    </div>
                  )}
                </div>

                <div className="row">
                  <button className="btn ghost" onClick={() => setCoStep(1)}>← Kembali</button>
                  <button className="btn ok" onClick={submitProof} disabled={coUploading}>Kirim Bukti</button>
                </div>
              </>
            )}
            {coStep === 3 && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 8 }}>✅</div>
                <h2>Berhasil Dikirim!</h2>
                <p className="sub">Admin akan memverifikasi pembayaran. Cek kotak pesan.</p>
                <button className="btn block" onClick={() => setCoOpen(false)}>Tutup</button>
              </div>
            )}
          </div>
        </div>
      )}

      {verifyOrder && (
        <div className="modal-bg show" onClick={() => setVerifyOrder(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <h2>Verifikasi Pesanan</h2>
            <p className="sub">{verifyOrder.product_name} — ID: {verifyOrder.game_id}</p>
            {verifyOrder.proof_url && (
              <div style={{ textAlign: 'center', marginBottom: 12 }}>
                <a href={verifyOrder.proof_url} target="_blank" rel="noreferrer">
                  <img src={verifyOrder.proof_url} alt="bukti" style={{ maxWidth: '100%', maxHeight: 180, borderRadius: 10, border: '1px solid var(--line2)' }} />
                </a>
              </div>
            )}
            <div className="field"><label>Status</label>
              <select value={verifyStatus} onChange={e => setVerifyStatus(e.target.value as any)}>
                <option value="acc">✅ ACC (Setujui)</option>
                <option value="dec">❌ Tolak</option>
              </select>
            </div>
            <div className="field"><label>Keterangan untuk User</label>
              <textarea rows={3} value={verifyNote} onChange={e => setVerifyNote(e.target.value)} placeholder="Contoh: Pembayaran valid." />
            </div>
            <div className="row">
              <button className="btn ghost" onClick={() => setVerifyOrder(null)}>Batal</button>
              <button className="btn ok" onClick={submitVerify}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {inboxOpen && (
        <div className="modal-bg show" onClick={() => setInboxOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>📬 Kotak Pesan</h2>
            <p className="sub">Status pesanan kamu.</p>
            {userOrders.length === 0 && <div className="empty-note">Belum ada pesan</div>}
            {userOrders.map(o => (
              <div key={o.id} className={`msg-card ${o.status === 'acc' ? 'acc' : o.status === 'dec' ? 'dec' : 'wait'}`}>
                <div className="head">
                  <strong>{o.product_name} — Rp {fmt(o.total)}</strong>
                  <span className={`tag ${o.status === 'acc' ? 'ok' : o.status === 'dec' ? 'danger' : 'warn'}`}>
                    {o.status === 'acc' ? '✅ Disetujui' : o.status === 'dec' ? '❌ Ditolak' : '⏳ Menunggu'}
                  </span>
                </div>
                <div className="meta" style={{ fontSize: '.72rem', color: 'var(--muted)' }}>
                  {new Date(o.created_at).toLocaleString('id-ID')} • {o.field_label}: {o.game_id}
                </div>
                {o.admin_note && <div className="note">💬 {o.admin_note}</div>}
                {o.delivered_key && (
                  <div style={{ marginTop: 8, padding: '10px 12px', borderRadius: 10, background: 'rgba(43,127,255,.1)', border: '1px dashed var(--blue3)', fontFamily: 'monospace', fontSize: '.85rem', wordBreak: 'break-all', color: 'var(--blue3)' }}>🔑 {o.delivered_key}</div>
                )}
              </div>
            ))}
            <button className="btn block ghost" style={{ marginTop: 12 }} onClick={() => setInboxOpen(false)}>Tutup</button>
          </div>
        </div>
      )}

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </>
  )
}
