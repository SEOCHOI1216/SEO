'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, X, Plus, Minus, ArrowRight, Search, Menu, Check, AlertCircle } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// 🔑 토스페이먼츠 클라이언트 키
// ─────────────────────────────────────────────────────────────
// .env.local 에 NEXT_PUBLIC_TOSS_CLIENT_KEY 설정 (없으면 토스 문서 테스트키 사용)
const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY
  || 'test_gck_docs_OaPz8L5KdmQXkzRz3y47BMw6';
// ─────────────────────────────────────────────────────────────

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400;1,9..144,500&display=swap');
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');

.font-serif-display { font-family: 'Fraunces', 'Pretendard', serif; }
.font-sans-kr { font-family: 'Pretendard', -apple-system, sans-serif; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
.fade-up { animation: fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }

.product-card:hover .product-image { transform: scale(1.03); }
.product-card .product-image { transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1); }

.btn-primary:hover { background: #1f1d1a; }
.btn-primary:active { transform: scale(0.98); }

.drawer-enter-active { transform: translateX(0); transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1); }

.scrollbar-thin::-webkit-scrollbar { width: 4px; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(10,9,8,0.15); border-radius: 2px; }
`;

const products = [
  { id: 1, name: '오버사이즈 울 코트', nameEn: 'Oversized Wool Coat', price: 289000, category: 'OUTER',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&q=80&auto=format&fit=crop',
    colors: ['카멜', '차콜', '아이보리'], description: '시간이 지나도 변하지 않는 클래식. 이탈리아산 울 100% 소재.' },
  { id: 2, name: '플리츠 미디 스커트', nameEn: 'Pleated Midi Skirt', price: 128000, category: 'BOTTOM',
    image: 'https://images.unsplash.com/photo-1583496661160-fb5886a13d44?w=900&q=80&auto=format&fit=crop',
    colors: ['블랙', '베이지'], description: '걸을 때마다 자연스럽게 흩날리는 정교한 플리츠.' },
  { id: 3, name: '캐시미어 라운드 니트', nameEn: 'Cashmere Round Knit', price: 198000, category: 'TOP',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80&auto=format&fit=crop',
    colors: ['오트', '그레이', '네이비'], description: '몽골산 캐시미어 100%.' },
  { id: 4, name: '레더 토트백', nameEn: 'Leather Tote Bag', price: 248000, category: 'ACC',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80&auto=format&fit=crop',
    colors: ['블랙', '브라운'], description: '미니멀한 실루엣과 실용적인 수납.' },
  { id: 5, name: '실크 블라우스', nameEn: 'Silk Blouse', price: 168000, category: 'TOP',
    image: 'https://images.unsplash.com/photo-1551048632-24e444b48a3e?w=900&q=80&auto=format&fit=crop',
    colors: ['아이보리', '블랙'], description: '광택감이 살아있는 100% 실크.' },
  { id: 6, name: '미니멀 골드 이어링', nameEn: 'Minimal Gold Earring', price: 89000, category: 'ACC',
    image: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?w=900&q=80&auto=format&fit=crop',
    colors: ['골드', '실버'], description: '14K 도금. 매일 착용해도 부담스럽지 않은 깔끔한 디자인.' },
];

const formatKRW = (n) => `₩ ${n.toLocaleString('ko-KR')}`;

const generateCustomerKey = () => {
  const rand = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : Math.random().toString(36).substring(2);
  return `cust-${rand}`;
};

export default function Shop() {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [view, setView] = useState('shop');
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderFail, setOrderFail] = useState(null);
  const [filter, setFilter] = useState('ALL');

  // 결제 후 successUrl/failUrl에서 돌아왔을 때 처리
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    if (!status) return;

    if (status === 'success') {
      const paymentKey = params.get('paymentKey');
      const orderId = params.get('orderId');
      const amount = params.get('amount');
      if (!paymentKey || !orderId || !amount) return;

      fetch('/api/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
      })
        .then(r => r.ok ? r.json() : r.json().then(e => Promise.reject(e)))
        .then(() => { setOrderComplete(true); setCart([]); })
        .catch(err => {
          console.error('[Confirm Failed]', err);
          setOrderFail({ code: err.code || 'CONFIRM_FAILED', message: err.error || err.message || '결제 승인에 실패했습니다' });
        })
        .finally(() => {
          window.history.replaceState({}, '', window.location.pathname);
        });
    } else if (status === 'fail') {
      setOrderFail({
        code: params.get('code') || 'UNKNOWN',
        message: params.get('message') || '결제에 실패했습니다',
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const addToCart = (product, size = 'M', color = null) => {
    const chosenColor = color || product.colors[0];
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id && i.size === size && i.color === chosenColor);
      if (ex) return prev.map(i => i.id === product.id && i.size === size && i.color === chosenColor ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, size, color: chosenColor, qty: 1 }];
    });
    setDetail(null);
    setCartOpen(true);
  };
  const updateQty = (id, size, color, d) => setCart(prev => prev.map(i => i.id === id && i.size === size && i.color === color ? { ...i, qty: Math.max(0, i.qty + d) } : i).filter(i => i.qty > 0));
  const removeItem = (id, size, color) => setCart(prev => prev.filter(i => !(i.id === id && i.size === size && i.color === color)));

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 0 && subtotal < 100000 ? 3000 : 0;
  const total = subtotal + shipping;
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const filtered = filter === 'ALL' ? products : products.filter(p => p.category === filter);

  return (
    <div className="min-h-screen font-sans-kr" style={{ background: '#F5F1EA', color: '#0A0908' }}>
      <style>{FONT_CSS}</style>

      <div className="text-center py-2.5 text-[11px] tracking-[0.2em] uppercase border-b" style={{ borderColor: 'rgba(10,9,8,0.08)', background: '#0A0908', color: '#F5F1EA' }}>
        10만원 이상 무료배송 · 토스페이먼츠 안전결제
      </div>

      <nav className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ borderColor: 'rgba(10,9,8,0.08)', background: 'rgba(245,241,234,0.85)' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button className="lg:hidden"><Menu size={20} /></button>
            <div className="hidden lg:flex gap-8 text-[13px] tracking-wider">
              {['NEW', 'OUTER', 'TOP', 'BOTTOM', 'ACC'].map(c => (
                <button key={c} onClick={() => { setFilter(c === 'NEW' ? 'ALL' : c); setView('shop'); }} className="hover:opacity-60">{c}</button>
              ))}
            </div>
          </div>
          <button onClick={() => { setView('shop'); setOrderComplete(false); setOrderFail(null); setFilter('ALL'); }} className="font-serif-display text-2xl lg:text-3xl tracking-tight italic">
            atelier<span className="not-italic">.</span>
          </button>
          <div className="flex items-center gap-5">
            <button className="hover:opacity-60"><Search size={18} /></button>
            <button className="hidden lg:block text-[13px] tracking-wider hover:opacity-60">LOGIN</button>
            <button onClick={() => setCartOpen(true)} className="relative hover:opacity-60">
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium" style={{ background: '#0A0908', color: '#F5F1EA' }}>{cartCount}</span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {view === 'shop' && !orderComplete && !orderFail && (
        <>
          <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 lg:pt-24 pb-16 lg:pb-24">
            <div className="grid grid-cols-12 gap-6 items-end">
              <div className="col-span-12 lg:col-span-7 fade-up">
                <p className="text-[11px] tracking-[0.3em] uppercase mb-6 opacity-60">2026 Spring Collection</p>
                <h1 className="font-serif-display text-5xl md:text-7xl lg:text-[88px] leading-[0.95] tracking-tight">
                  매일 입고 싶은<br/>
                  <span className="italic font-light">조용한 </span>옷
                </h1>
              </div>
              <div className="col-span-12 lg:col-span-4 lg:col-start-9 fade-up" style={{ animationDelay: '0.15s' }}>
                <p className="text-sm leading-relaxed opacity-70 mb-6">과하지 않은 디자인과 정성스러운 소재. 시간이 지나도 옷장 가장 앞에 걸려있는 옷을 만듭니다.</p>
                <button onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center gap-2 text-[13px] tracking-wider border-b pb-1 hover:gap-3 transition-all" style={{ borderColor: '#0A0908' }}>
                  COLLECTION 보기 <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </section>

          <section id="shop" className="max-w-7xl mx-auto px-6 lg:px-10 pb-8">
            <div className="flex items-end justify-between border-b pb-5" style={{ borderColor: 'rgba(10,9,8,0.12)' }}>
              <div>
                <p className="font-serif-display text-3xl lg:text-4xl italic">Shop</p>
                <p className="text-xs opacity-60 mt-1">{filtered.length}개 상품</p>
              </div>
              <div className="flex gap-1 text-[12px] tracking-wider">
                {['ALL', 'OUTER', 'TOP', 'BOTTOM', 'ACC'].map(c => (
                  <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 transition-all ${filter === c ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`} style={filter === c ? { background: '#0A0908', color: '#F5F1EA' } : {}}>{c}</button>
                ))}
              </div>
            </div>
          </section>

          <section className="max-w-7xl mx-auto px-6 lg:px-10 pb-24">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {filtered.map((p, i) => (
                <button key={p.id} onClick={() => setDetail(p)} className="product-card text-left fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="aspect-[3/4] overflow-hidden mb-4 relative" style={{ background: '#ECE3D5' }}>
                    <img src={p.image} alt={p.name} className="product-image w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] tracking-[0.2em] opacity-50 mb-1.5">{p.category}</p>
                      <p className="text-sm leading-snug">{p.name}</p>
                    </div>
                    <p className="text-sm whitespace-nowrap">{formatKRW(p.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {view === 'checkout' && !orderComplete && !orderFail && (
        <TossCheckout cart={cart} total={total} subtotal={subtotal} shipping={shipping} onBack={() => setView('shop')} />
      )}

      {orderComplete && (
        <section className="max-w-2xl mx-auto px-6 py-32 text-center fade-up">
          <div className="w-16 h-16 rounded-full mx-auto mb-8 flex items-center justify-center" style={{ background: '#0A0908', color: '#F5F1EA' }}>
            <Check size={24} />
          </div>
          <h2 className="font-serif-display text-4xl lg:text-5xl mb-5">주문해주셔서 <span className="italic">감사합니다</span></h2>
          <p className="opacity-70 text-sm leading-relaxed mb-10">결제가 정상적으로 완료되었습니다.<br/>주문 확인서가 이메일로 발송되었습니다.</p>
          <button onClick={() => { setView('shop'); setOrderComplete(false); }} className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-[13px] tracking-wider transition-all" style={{ background: '#0A0908', color: '#F5F1EA' }}>
            계속 쇼핑하기 <ArrowRight size={14} />
          </button>
        </section>
      )}

      {orderFail && (
        <section className="max-w-2xl mx-auto px-6 py-32 text-center fade-up">
          <div className="w-16 h-16 rounded-full mx-auto mb-8 flex items-center justify-center" style={{ background: '#B5483A', color: '#F5F1EA' }}>
            <X size={24} />
          </div>
          <h2 className="font-serif-display text-4xl lg:text-5xl mb-5">결제가 <span className="italic">완료되지 않았어요</span></h2>
          <p className="opacity-70 text-sm leading-relaxed mb-2">{orderFail.message}</p>
          <p className="opacity-40 text-xs mb-10">오류 코드: {orderFail.code}</p>
          <button onClick={() => { setOrderFail(null); setView('checkout'); }} className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-[13px] tracking-wider transition-all" style={{ background: '#0A0908', color: '#F5F1EA' }}>
            다시 시도하기 <ArrowRight size={14} />
          </button>
        </section>
      )}

      {detail && <ProductDetailModal product={detail} onClose={() => setDetail(null)} onAdd={addToCart} />}
      {cartOpen && (
        <CartDrawer cart={cart} subtotal={subtotal} shipping={shipping} total={total}
          onClose={() => setCartOpen(false)} onUpdate={updateQty} onRemove={removeItem}
          onCheckout={() => { setCartOpen(false); setView('checkout'); window.scrollTo(0, 0); }} />
      )}
    </div>
  );
}

function ProductDetailModal({ product, onClose, onAdd }) {
  const [size, setSize] = useState('M');
  const [color, setColor] = useState(product.colors[0]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-up" style={{ animationDuration: '0.3s' }}>
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: 'rgba(10,9,8,0.4)' }} onClick={onClose} />
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-thin grid grid-cols-1 md:grid-cols-2" style={{ background: '#F5F1EA' }}>
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center" style={{ background: '#F5F1EA' }}><X size={18} /></button>
        <div className="aspect-square md:aspect-auto md:min-h-[600px] overflow-hidden" style={{ background: '#ECE3D5' }}>
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="p-8 lg:p-12">
          <p className="text-[10px] tracking-[0.3em] opacity-50 mb-3">{product.category}</p>
          <h2 className="font-serif-display text-3xl lg:text-4xl mb-2">{product.name}</h2>
          <p className="text-sm italic opacity-50 mb-6">{product.nameEn}</p>
          <p className="text-xl mb-8">{formatKRW(product.price)}</p>
          <p className="text-sm leading-relaxed opacity-75 mb-8">{product.description}</p>

          <div className="mb-6">
            <p className="text-[11px] tracking-[0.2em] uppercase opacity-60 mb-3">Color</p>
            <div className="flex gap-2 flex-wrap">
              {product.colors.map(c => (
                <button key={c} onClick={() => setColor(c)} className="px-4 py-2 text-xs border transition-all" style={color === c ? { background: '#0A0908', color: '#F5F1EA', borderColor: '#0A0908' } : { borderColor: 'rgba(10,9,8,0.2)' }}>{c}</button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <p className="text-[11px] tracking-[0.2em] uppercase opacity-60 mb-3">Size</p>
            <div className="flex gap-2">
              {['S', 'M', 'L', 'XL'].map(s => (
                <button key={s} onClick={() => setSize(s)} className="w-12 h-12 text-sm border transition-all" style={size === s ? { background: '#0A0908', color: '#F5F1EA', borderColor: '#0A0908' } : { borderColor: 'rgba(10,9,8,0.2)' }}>{s}</button>
              ))}
            </div>
          </div>

          <button onClick={() => onAdd(product, size, color)} className="btn-primary w-full py-4 text-[13px] tracking-[0.2em] transition-all flex items-center justify-center gap-2" style={{ background: '#0A0908', color: '#F5F1EA' }}>
            <ShoppingBag size={15} /> 장바구니에 담기
          </button>
        </div>
      </div>
    </div>
  );
}

function CartDrawer({ cart, subtotal, shipping, total, onClose, onUpdate, onRemove, onCheckout }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0" style={{ background: 'rgba(10,9,8,0.4)' }} onClick={onClose} />
      <div className="relative w-full max-w-md flex flex-col drawer-enter-active" style={{ background: '#F5F1EA' }}>
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'rgba(10,9,8,0.08)' }}>
          <p className="font-serif-display text-2xl italic">Cart <span className="not-italic text-sm opacity-50">({cart.length})</span></p>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {cart.length === 0 ? (
            <div className="p-12 text-center"><p className="opacity-50 text-sm">장바구니가 비어있습니다</p></div>
          ) : (
            <ul>
              {cart.map(item => (
                <li key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 p-6 border-b" style={{ borderColor: 'rgba(10,9,8,0.06)' }}>
                  <div className="w-20 h-24 flex-shrink-0 overflow-hidden" style={{ background: '#ECE3D5' }}>
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm leading-snug">{item.name}</p>
                      <button onClick={() => onRemove(item.id, item.size, item.color)} className="opacity-40 hover:opacity-100"><X size={14} /></button>
                    </div>
                    <p className="text-[11px] opacity-50 mt-1">{item.color} · {item.size}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border" style={{ borderColor: 'rgba(10,9,8,0.15)' }}>
                        <button onClick={() => onUpdate(item.id, item.size, item.color, -1)} className="w-7 h-7 flex items-center justify-center"><Minus size={11} /></button>
                        <span className="w-7 text-center text-xs">{item.qty}</span>
                        <button onClick={() => onUpdate(item.id, item.size, item.color, 1)} className="w-7 h-7 flex items-center justify-center"><Plus size={11} /></button>
                      </div>
                      <p className="text-sm">{formatKRW(item.price * item.qty)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {cart.length > 0 && (
          <div className="border-t p-6 space-y-3" style={{ borderColor: 'rgba(10,9,8,0.08)' }}>
            <div className="flex justify-between text-sm"><span className="opacity-70">상품 금액</span><span>{formatKRW(subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span className="opacity-70">배송비</span><span>{shipping === 0 ? '무료' : formatKRW(shipping)}</span></div>
            <div className="flex justify-between pt-3 border-t" style={{ borderColor: 'rgba(10,9,8,0.08)' }}>
              <span className="text-sm">합계</span>
              <span className="font-serif-display text-xl">{formatKRW(total)}</span>
            </div>
            <button onClick={onCheckout} className="btn-primary w-full py-4 text-[13px] tracking-[0.2em] transition-all flex items-center justify-center gap-2 mt-4" style={{ background: '#0A0908', color: '#F5F1EA' }}>
              결제하기 <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function TossCheckout({ cart, total, subtotal, shipping, onBack }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', postcode: '', address: '', detail: '' });
  const [widgetStatus, setWidgetStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [paying, setPaying] = useState(false);
  const widgetsRef = useRef(null);
  const customerKeyRef = useRef(generateCustomerKey());

  // SDK 로드 + 위젯 초기화
  useEffect(() => {
    const initWidget = async () => {
      try {
        if (!window.TossPayments) throw new Error('SDK가 로드되지 않았습니다');
        const tossPayments = window.TossPayments(TOSS_CLIENT_KEY);
        const widgets = tossPayments.widgets({ customerKey: customerKeyRef.current });

        await widgets.setAmount({ currency: 'KRW', value: total });
        await Promise.all([
          widgets.renderPaymentMethods({ selector: '#payment-methods', variantKey: 'DEFAULT' }),
          widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
        ]);

        widgetsRef.current = widgets;
        setWidgetStatus('ready');
      } catch (err) {
        console.error('[Toss Widget Init Error]', err);
        setErrorMsg(err.message || '결제위젯을 불러올 수 없습니다');
        setWidgetStatus('error');
      }
    };

    if (window.TossPayments) {
      initWidget();
    } else {
      const scriptId = 'tosspayments-sdk-v2';
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.addEventListener('load', initWidget);
      } else {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://js.tosspayments.com/v2/standard';
        script.async = true;
        script.onload = initWidget;
        script.onerror = () => { setErrorMsg('SDK 스크립트 로드 실패'); setWidgetStatus('error'); };
        document.body.appendChild(script);
      }
    }
  }, []);

  // 금액 변경 시 위젯 업데이트
  useEffect(() => {
    if (widgetsRef.current) {
      widgetsRef.current.setAmount({ currency: 'KRW', value: total }).catch(console.error);
    }
  }, [total]);

  // 결제 요청
  const handlePay = async () => {
    if (!widgetsRef.current) return;
    if (!form.name || !form.phone || !form.email || !form.address) {
      alert('주문자 정보와 배송지를 모두 입력해주세요');
      return;
    }
    setPaying(true);

    // 1️⃣ 서버에 주문 생성 요청 (서명된 orderId 발급)
    let orderId;
    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(i => ({ id: i.id, price: i.price, qty: i.qty })),
          totalAmount: total,
        }),
      });
      if (!orderRes.ok) {
        const err = await orderRes.json();
        throw new Error(err.error || '주문 생성 실패');
      }
      const data = await orderRes.json();
      orderId = data.orderId;
    } catch (err) {
      setPaying(false);
      alert(`주문 생성 실패: ${err.message}`);
      return;
    }

    const orderName = cart[0].name + (cart.length > 1 ? ` 외 ${cart.length - 1}건` : '');

    // 2️⃣ 토스 결제 요청 (이후 successUrl로 리다이렉트됨)
    try {
      await widgetsRef.current.requestPayment({
        orderId,
        orderName,
        successUrl: `${window.location.origin}${window.location.pathname}?status=success`,
        failUrl: `${window.location.origin}${window.location.pathname}?status=fail`,
        customerEmail: form.email,
        customerName: form.name,
        customerMobilePhone: form.phone.replace(/[^0-9]/g, ''),
      });
    } catch (err) {
      setPaying(false);
      console.error('[Payment Request Error]', err);
      if (err.code === 'USER_CANCEL') return;
      alert(`결제 요청 실패: ${err.message || err.code}`);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-6 lg:px-10 py-12 lg:py-16">
      <button onClick={onBack} className="text-[12px] tracking-wider opacity-60 hover:opacity-100 mb-8">← 쇼핑 계속하기</button>
      <h1 className="font-serif-display text-4xl lg:text-5xl mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{ background: '#0A0908', color: '#F5F1EA' }}>1</span>
              <p className="font-serif-display text-xl">주문자 정보</p>
            </div>
            <div className="grid grid-cols-2 gap-4 pl-10">
              <Input label="이름" value={form.name} onChange={v => setForm({...form, name: v})} />
              <Input label="휴대폰" value={form.phone} onChange={v => setForm({...form, phone: v})} placeholder="010-0000-0000" />
              <div className="col-span-2">
                <Input label="이메일" value={form.email} onChange={v => setForm({...form, email: v})} placeholder="hello@email.com" />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{ background: '#0A0908', color: '#F5F1EA' }}>2</span>
              <p className="font-serif-display text-xl">배송지</p>
            </div>
            <div className="space-y-4 pl-10">
              <Input label="우편번호" value={form.postcode} onChange={v => setForm({...form, postcode: v})} />
              <Input label="주소" value={form.address} onChange={v => setForm({...form, address: v})} />
              <Input label="상세주소" value={form.detail} onChange={v => setForm({...form, detail: v})} />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{ background: '#0A0908', color: '#F5F1EA' }}>3</span>
              <p className="font-serif-display text-xl">결제 수단</p>
            </div>
            <div className="pl-10">
              {widgetStatus === 'loading' && (
                <div className="py-12 text-center text-sm opacity-50 border border-dashed" style={{ borderColor: 'rgba(10,9,8,0.15)' }}>결제수단을 불러오는 중...</div>
              )}
              {widgetStatus === 'error' && (
                <div className="p-4 border flex gap-3 text-sm" style={{ borderColor: '#B5483A', background: 'rgba(181,72,58,0.05)' }}>
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" style={{ color: '#B5483A' }} />
                  <div>
                    <p className="font-medium mb-1" style={{ color: '#B5483A' }}>결제위젯 로딩 실패</p>
                    <p className="opacity-80 text-xs">{errorMsg}</p>
                  </div>
                </div>
              )}
              <div id="payment-methods" style={{ display: widgetStatus === 'ready' ? 'block' : 'none' }} />
              <div id="agreement" style={{ display: widgetStatus === 'ready' ? 'block' : 'none' }} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-28 border p-6 space-y-5" style={{ borderColor: 'rgba(10,9,8,0.12)', background: '#FFFFFF' }}>
            <p className="font-serif-display text-xl">주문 요약</p>
            <ul className="space-y-3 max-h-60 overflow-y-auto scrollbar-thin">
              {cart.map(item => (
                <li key={`${item.id}-${item.size}-${item.color}`} className="flex gap-3">
                  <div className="w-14 h-16 flex-shrink-0 overflow-hidden" style={{ background: '#ECE3D5' }}>
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-snug">{item.name}</p>
                    <p className="text-[10px] opacity-50 mt-1">{item.color}/{item.size} · {item.qty}개</p>
                    <p className="text-xs mt-1">{formatKRW(item.price * item.qty)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2 pt-4 border-t text-sm" style={{ borderColor: 'rgba(10,9,8,0.08)' }}>
              <div className="flex justify-between"><span className="opacity-70">상품</span><span>{formatKRW(subtotal)}</span></div>
              <div className="flex justify-between"><span className="opacity-70">배송</span><span>{shipping === 0 ? '무료' : formatKRW(shipping)}</span></div>
            </div>
            <div className="flex justify-between items-end pt-3 border-t" style={{ borderColor: 'rgba(10,9,8,0.08)' }}>
              <span className="text-sm">최종 결제 금액</span>
              <span className="font-serif-display text-2xl">{formatKRW(total)}</span>
            </div>
            <button onClick={handlePay} disabled={widgetStatus !== 'ready' || paying}
              className="btn-primary w-full py-4 text-[13px] tracking-[0.2em] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: '#0A0908', color: '#F5F1EA' }}>
              {paying ? '결제 중...' : `${formatKRW(total)} 결제하기`}
            </button>
            <p className="text-[10px] opacity-50 text-center leading-relaxed">토스페이먼츠로 안전하게 결제됩니다</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Input({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-[11px] tracking-[0.15em] uppercase opacity-60 block mb-1.5">{label}</span>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-0 py-2 bg-transparent border-b focus:outline-none text-sm transition-colors" style={{ borderColor: 'rgba(10,9,8,0.2)' }} />
    </label>
  );
}
