// ── Reference.jsx ──
import React, { useState, useEffect } from 'react'
// import axios from 'axios'
import PageLayout from '../../Components/PageLayout'
import {
  Copy, Check, Gift, Users, TrendingUp,
  Share2, DollarSign, Package,
  BadgeCheck, Sparkles, Zap, RefreshCw, AlertTriangle, WifiOff
} from 'lucide-react'

/* ── Brand tokens ── */
const NAVY   = '#0f1f5c'
const ACCENT = '#1d4ed8'
const GOLD   = '#f59e0b'
const LIGHT  = '#f0f4ff'

/* ── Coin conversion: 1 coin = $0.25 → 200 coins = $50 ── */
const COIN_TO_USD = 0.25

/* ── Static data packages ── */
 

/* ── API base (from env) ── */
// const API_BASE_URL = import.meta.env.VITE_API_URL
import { getReferralStats, submitReferral } from '../../api'

/* ─────────────────────────────────────────── */
function CoinBadge({ value, size = 'md' }) {
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' }
  return (
    <span
      className={`inline-flex items-center gap-1 font-extrabold rounded-full ${sizes[size]}`}
      style={{ background: 'linear-gradient(135deg,#fef3c7,#fde68a)', color: '#92400e', border: '1px solid #fcd34d' }}
    >
      <img src="/images/Coin_CHS.png" alt="coin" className="w-4 h-4 object-contain" /> {Number(value).toLocaleString()}
    </span>
  )
}

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  return (
    <div
      className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow"
      style={{ animation: `fadeUp .5s ease ${delay}s both` }}
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + '18' }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <p className="text-[11px] text-gray-400 uppercase tracking-wider font-bold mb-0.5">{label}</p>
        <p className="text-2xl font-black text-gray-800 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function Skeleton({ h = 'h-24', className = '' }) {
  return <div className={`${h} bg-white rounded-2xl border border-blue-100 animate-pulse ${className}`} />
}

/* ─────────────────────────────────────────── */
export default function Reference() {
  const [data,          setData]          = useState(null)
  const [loading,       setLoading]       = useState(true)
  const [fetchError,    setFetchError]    = useState('')
  const [copied,        setCopied]        = useState(false)
  const [codeCopied,    setCodeCopied]    = useState(false)
  const [redeemId,      setRedeemId]      = useState(null)
  const [redeemSuccess, setRedeemSuccess] = useState(null)
//   const [redeemErr,     setRedeemErr]     = useState('')

  useEffect(() => { fetchReferralData() }, [])

  /* ── Fetch real data — NO fallback / demo data ── */
  const fetchReferralData = async () => {
    try {
      setLoading(true)
      setFetchError('')
      const token = localStorage.getItem('token')
      const res = await getReferralStats(token)

      if (res.data.success) {
        setData(res.data.data)
      } else {
        setFetchError(res.data.message || 'Failed to load referral data.')
        setData(null)
      }
    } catch (err) {
      setFetchError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Unable to reach server. Please check your connection.'
      )
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(data.referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handleCodeCopy = () => {
    navigator.clipboard.writeText(data.referralCode)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: 'Join & get $50 in rewards!', url: data.referralLink })
    } else {
      handleCopy()
    }
  }

  const handleRedeem = async (pkg) => {
    if (data.coins < pkg.coins) return
    try {
      setRedeemId(pkg.id)
      setRedeemErr('')
      const token = localStorage.getItem('token')
      const res = await submitReferral({ packageId: pkg.id }, token)

      if (res.data.success) {
        setData(prev => ({ ...prev, coins: prev.coins - pkg.coins }))
        setRedeemSuccess(pkg.name)
        setTimeout(() => setRedeemSuccess(null), 4000)
      } else {
        setRedeemErr(res.data.message || 'Redeem failed.')
      }
    } catch (e) {
      setRedeemErr(e.response?.data?.message || 'Redeem failed.')
    } finally {
      setRedeemId(null)
    }
  }

  /* ══════════════ LOADING ══════════════ */
  if (loading) return (
    <PageLayout>
      <div className="min-h-screen" style={{ background: '#f5f7ff', fontFamily: "'Outfit','Segoe UI',sans-serif" }}>
        <style>{styles}</style>
        <div className="h-52 animate-pulse" style={{ background: `linear-gradient(135deg,${NAVY},${ACCENT})`, opacity: 0.8 }} />
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Skeleton /><Skeleton /><Skeleton />
          </div>
          <Skeleton h="h-36" />
          <Skeleton h="h-32" />
          <Skeleton h="h-48" />
        </div>
      </div>
    </PageLayout>
  )

  /* ══════════════ ERROR ══════════════ */
  if (fetchError || !data) return (
    <PageLayout>
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f5f7ff', fontFamily: "'Outfit','Segoe UI',sans-serif" }}>
        <style>{styles}</style>
        <div className="bg-white rounded-3xl border border-red-100 shadow-sm p-10 max-w-md w-full mx-4 text-center" style={{ animation: 'fadeUp .4s ease both' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: '#fef2f2' }}>
            <WifiOff size={28} className="text-red-400" />
          </div>
          <h2 className="text-xl font-extrabold text-gray-800 mb-2">Could not load data</h2>
          <p className="text-sm text-gray-400 mb-6 leading-relaxed">{fetchError || 'Something went wrong loading your referral stats.'}</p>
          <button
            onClick={fetchReferralData}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-sm mx-auto transition-all hover:scale-[1.02]"
            style={{ background: `linear-gradient(90deg,${NAVY},${ACCENT})` }}
          >
            <RefreshCw size={15}/> Try Again
          </button>
        </div>
      </div>
    </PageLayout>
  )

  /* ══════════════ DATA LOADED ══════════════ */
  const usdVal         = (data.coins * COIN_TO_USD).toFixed(2)
  const totalEarnedUSD = (data.totalEarned * COIN_TO_USD).toFixed(2)
  const coinsPerRef    = data.coinsPerReferral ?? 200

  return (
    <PageLayout>
      <div className="min-h-screen" style={{ background: '#f5f7ff', fontFamily: "'Outfit','Segoe UI',sans-serif" }}>
        <style>{styles}</style>

        {/* ── Redeem Success Toast ── */}
        {redeemSuccess && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-green-600 text-white px-5 py-3.5 rounded-2xl shadow-2xl" style={{ animation: 'fadeUp .3s ease both' }}>
            <BadgeCheck size={20}/>
            <div>
              <p className="font-bold text-sm">Package Redeemed!</p>
              <p className="text-xs text-green-100">{redeemSuccess} is now active.</p>
            </div>
          </div>
        )}

        {/* ═══════ HERO ═══════ */}
        <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg,${NAVY} 0%,#1e3a8a 55%,${ACCENT} 100%)` }}>
          <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '36px 36px' }} />
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-25" style={{ background: 'radial-gradient(circle,#60a5fa,transparent 70%)' }} />
          <div className="absolute -bottom-12 -left-12 w-60 h-60 rounded-full opacity-15" style={{ background: 'radial-gradient(circle,#fbbf24,transparent 70%)' }} />

          <div className="relative max-w-7xl mx-auto px-6 py-14">
            <div className="flex flex-wrap items-center justify-between gap-8">
              <div style={{ animation: 'fadeUp .45s ease both' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-yellow-300 text-xs font-extrabold tracking-[0.18em] uppercase">Referral Rewards</span>
                  <Sparkles size={13} className="text-yellow-300" />
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-3">
                  Refer &amp; Earn<br/>
                  <span style={{ color: '#fbbf24' }}>Coins</span>
                </h1>
                <p className="text-blue-200 text-sm max-w-md leading-relaxed">
                  Share your unique referral code. Every friend who joins earns you{' '}
                  <strong className="text-yellow-300"><img src="/images/Coin_CHS.png" alt="coin" className="inline w-4 h-4 object-contain align-middle" /> {coinsPerRef} coins</strong>{' '}
                  worth <strong className="text-yellow-300">${(coinsPerRef * COIN_TO_USD).toFixed(2)}</strong>.
                </p>
              </div>

              <div className="rounded-3xl p-6 min-w-[220px] text-center" style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)', animation: 'fadeUp .55s ease both' }}>
                <p className="text-blue-200 text-xs font-bold uppercase tracking-widest mb-2">Your Coin Balance</p>
                <div className="text-5xl font-black text-white mb-1 flex items-center justify-center gap-2"><img src="/images/Coin_CHS.png" alt="coin" className="w-15 h-15 object-contain" /> {data.coins.toLocaleString()}</div>
                <p className="text-yellow-300 text-xs font-bold mt-2">≈ ${usdVal} USD</p>
                <div className="mt-4 flex gap-2 justify-center text-[11px]">
                  <span className="bg-white/15 text-white px-2.5 py-1 rounded-full font-bold">{data.totalReferred} referrals</span>
                  <span className="bg-white/15 text-white px-2.5 py-1 rounded-full font-bold flex items-center gap-1"><img src="/images/Coin_CHS.png" alt="coin" className="inline w-3.5 h-3.5 object-contain" /> {data.totalEarned.toLocaleString()} earned</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════ MAIN CONTENT ═══════ */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard icon={Gift}       label="Current Balance" value={<span className="flex items-center gap-1.5"><img src="/images/Coin_CHS.png" alt="coin" className="w-6 h-6 object-contain" />{data.coins.toLocaleString()}</span>}      color={GOLD}    delay={0}    />
            <StatCard icon={Users}      label="Total Referred"  value={data.totalReferred} sub="people joined"   color={ACCENT}  delay={0.05} />
            <StatCard icon={DollarSign} label="USD Value"       value={`$${usdVal}`}        sub="1 coin = $0.25" color="#16a34a" delay={0.1}  />
          </div>

          {/* Referral Code + Link */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden" style={{ animation: 'fadeUp .5s ease .2s both' }}>
            <div className="px-6 py-4 border-b border-blue-50 flex items-center gap-3" style={{ background: 'linear-gradient(90deg,#f0f4ff,#fff)' }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: LIGHT }}>
                <Share2 size={17} style={{ color: ACCENT }} />
              </div>
              <div>
                <p className="font-extrabold text-gray-800 text-sm">Your Referral Link &amp; Code</p>
                <p className="text-xs text-gray-400">Share to earn <img src="/images/Coin_CHS.png" alt="coin" className="inline w-3.5 h-3.5 object-contain align-middle" />{coinsPerRef} coins (${(coinsPerRef * COIN_TO_USD).toFixed(0)}) per sign-up</p>
              </div>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl border-2 border-yellow-300" style={{ background: 'linear-gradient(135deg,#fffbeb,#fef3c7)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: GOLD + '22' }}>
                  <Zap size={20} className="text-yellow-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-yellow-700 font-extrabold uppercase tracking-[0.15em]">Your Referral Code</p>
                  <p className="text-2xl font-black text-yellow-900 tracking-widest truncate">{data.referralCode}</p>
                </div>
                <button
                  onClick={handleCodeCopy}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all flex-shrink-0"
                  style={codeCopied
                    ? { background: '#dcfce7', color: '#16a34a', borderColor: '#86efac' }
                    : { background: '#fffbeb', color: '#92400e', borderColor: '#fcd34d' }
                  }
                >
                  {codeCopied ? <><Check size={13}/> Copied!</> : <><Copy size={13}/> Copy Code</>}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border border-blue-200 min-w-0" style={{ background: '#f8faff' }}>
                  <span className="text-xs font-bold text-blue-400 flex-shrink-0">🔗</span>
                  <span className="text-sm text-gray-600 font-mono truncate">{data.referralLink}</span>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-bold transition-all flex-shrink-0 border"
                  style={copied
                    ? { background: '#dcfce7', color: '#16a34a', borderColor: '#86efac' }
                    : { background: LIGHT, color: ACCENT, borderColor: '#bfdbfe' }
                  }
                >
                  {copied ? <><Check size={15}/> Copied!</> : <><Copy size={15}/> Copy</>}
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-bold text-white flex-shrink-0 transition-all hover:scale-[1.02]"
                  style={{ background: `linear-gradient(90deg,${NAVY},${ACCENT})` }}
                >
                  <Share2 size={15}/> Share
                </button>
              </div>
            </div>
          </div>

          {/* Coin Value Breakdown */}
          <div className="rounded-3xl overflow-hidden border border-blue-100 shadow-sm" style={{ animation: 'fadeUp .5s ease .25s both' }}>
            <div className="px-6 py-4 flex items-center gap-3 border-b border-blue-50" style={{ background: 'linear-gradient(90deg,#f0f4ff,#fff)' }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: LIGHT }}>
                <TrendingUp size={17} style={{ color: ACCENT }} />
              </div>
              <div>
                <p className="font-extrabold text-gray-800 text-sm">Coin Value Breakdown</p>
                <p className="text-xs text-gray-400">Your balance converted to USD</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 bg-white">
              <div className="px-6 py-5 text-center">
                <p className="text-3xl font-black text-gray-800 mb-1 flex items-center justify-center gap-2"><img src="/images/Coin_CHS.png" alt="coin" className="w-7 h-7 object-contain" /> {data.coins.toLocaleString()}</p>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Coins</p>
                <p className="text-[11px] text-gray-300 mt-1">1 coin = $0.25 USD</p>
              </div>
              <div className="px-6 py-5 text-center" style={{ background: '#f0fdf4' }}>
                <div className="flex items-center justify-center gap-1 mb-1">
                  <DollarSign size={20} className="text-green-600" />
                  <p className="text-3xl font-black text-green-700">{usdVal}</p>
                </div>
                <p className="text-xs text-green-600 font-bold uppercase tracking-wider">US Dollars</p>
                <p className="text-[11px] text-green-400 mt-1">Rate: 1 coin = $0.25 · 200 coins = $50</p>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="rounded-3xl border border-blue-100 bg-white shadow-sm px-6 py-6" style={{ animation: 'fadeUp .5s ease .3s both' }}>
            <h2 className="text-base font-extrabold text-gray-800 mb-5 flex items-center gap-2">
              <Sparkles size={17} style={{ color: GOLD }} /> How It Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { step: '01', icon: Share2, title: 'Share Your Code',  desc: `Copy your code (${data.referralCode}) and share it with friends or on social media.` },
                { step: '02', icon: Users,  title: 'Friend Registers', desc: `When someone enters your code during registration, you earn ${coinsPerRef} coins instantly.` },
                { step: '03', icon: Gift,   title: 'Earn $50 Value',   desc: '200 coins = $50 in value. Use coins to unlock premium data packages.' },
              ].map(({ step, icon: Icon, title, desc }) => (
                <div key={step} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-black" style={{ background: `linear-gradient(135deg,${NAVY},${ACCENT})` }}>
                      {step}
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm mb-1">{title}</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          

          {/* Referred Users */}
          {data.referredUsers?.length > 0 ? (
            <div style={{ animation: 'fadeUp .5s ease .4s both' }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h2 className="text-lg font-extrabold text-gray-800 flex items-center gap-2">
                  <Users size={19} style={{ color: ACCENT }} /> People You Referred
                  <span className="text-sm font-normal text-gray-400">({data.referredUsers.length})</span>
                </h2>
                <button
                  onClick={fetchReferralData}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-blue-200 text-blue-700 hover:bg-blue-50 transition"
                  style={{ background: LIGHT }}
                >
                  <RefreshCw size={12}/> Refresh
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
                <div className="grid grid-cols-[1fr_auto_auto] items-center px-5 py-2.5 bg-gray-50 border-b border-gray-100">
                  <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">User</span>
                  <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest text-center w-28">Coins Earned</span>
                  <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest text-right w-24">Status</span>
                </div>

                <div className="divide-y divide-gray-50">
                  {data.referredUsers.map((u, i) => (
                    <div
                      key={u.id}
                      className="grid grid-cols-[1fr_auto_auto] items-center px-5 py-4 hover:bg-blue-50/30 transition-colors"
                      style={{ animation: `fadeUp ${.3 + i * .05}s ease both` }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-black flex-shrink-0"
                          style={{ background: `linear-gradient(135deg,${NAVY},${ACCENT})` }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{u.name}</p>
                          <p className="text-xs text-gray-400 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-center w-28 gap-0.5">
                        <CoinBadge value={u.coins} size="sm" />
                        <p className="text-[10px] text-gray-400">${(u.coins * COIN_TO_USD).toFixed(2)}</p>
                      </div>
                      <div className="flex justify-end w-24">
                        <span
                          className="text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide"
                          style={u.status === 'active'
                            ? { background: '#dcfce7', color: '#16a34a' }
                            : { background: '#fef9c3', color: '#854d0e' }
                          }
                        >
                          {u.status === 'active' ? '✓ Active' : '⏳ Pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    Total earned from referrals: <strong className="text-gray-700 inline-flex items-center gap-1"><img src="/images/Coin_CHS.png" alt="coin" className="inline w-3.5 h-3.5 object-contain align-middle" /> {data.totalEarned.toLocaleString()}</strong>
                  </p>
                  <p className="text-xs text-gray-400">≈ ${totalEarnedUSD} USD</p>
                </div>
              </div>
            </div>

          ) : (
            /* Empty state — real DB has 0 referrals */
            <div
              className="bg-white rounded-3xl border-2 border-dashed border-blue-100 flex flex-col items-center justify-center py-16 px-6 text-center"
              style={{ animation: 'fadeUp .5s ease .4s both' }}
            >
              <div className="mb-4"><img src="/images/Coin_CHS.png" alt="coin" className="w-14 h-14 object-contain mx-auto" /></div>
              <h3 className="font-extrabold text-gray-700 text-lg mb-2">No referrals yet</h3>
              <p className="text-sm text-gray-400 max-w-sm mb-6">
                Share your code <strong className="text-yellow-700">{data.referralCode}</strong> — earn <img src="/images/Coin_CHS.png" alt="coin" className="inline w-3.5 h-3.5 object-contain align-middle" />{coinsPerRef} coins (${(coinsPerRef * COIN_TO_USD).toFixed(0)}) for every friend who joins!
              </p>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-sm transition-all hover:scale-[1.02]"
                style={{ background: `linear-gradient(90deg,${NAVY},${ACCENT})` }}
              >
                <Share2 size={16}/> Share My Code Now
              </button>
            </div>
          )}

        </main>
      </div>
    </PageLayout>
  )
}

/* ── CSS ── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
  * { box-sizing: border-box; }
`