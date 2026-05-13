/**
 * ─────────────────────────────────────────────────────────────
 * 주문 ID 서명 유틸리티
 * ─────────────────────────────────────────────────────────────
 *
 * DB 없이도 결제 위변조를 방지하기 위한 stateless 방식입니다.
 *
 * 핵심 아이디어:
 *   - 주문ID 자체에 금액·발행시각을 인코딩하고 HMAC으로 서명
 *   - 결제 승인 시 서명을 검증하면 amount 변조를 막을 수 있음
 *   - 별도 DB 없이도 동작 (서버리스 환경에 이상적)
 *
 * 한계:
 *   - 주문 이력은 토스페이먼츠 대시보드에서만 조회 가능
 *   - 추후 Supabase 등 DB 연결 시 이 유틸은 제거 가능
 */

import crypto from 'crypto';

const SECRET = process.env.ORDER_SIGNING_SECRET || 'CHANGE-THIS-IN-PRODUCTION-PLEASE';
const ORDER_TTL_SEC = 3600; // 1시간 내에 결제 승인 안 되면 만료

/**
 * 금액을 서명한 주문ID 생성
 * 형식: ORD-{amount}-{timestamp}-{nonce}-{sig}
 * 예: ORD-289000-1715500000-a3b7c1-3a2bf91c87df4521
 */
export function createSignedOrderId(amount) {
  const ts = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomBytes(3).toString('hex'); // 6 chars
  const data = `${amount}-${ts}-${nonce}`;
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('hex').slice(0, 16);
  return `ORD-${data}-${sig}`;
}

/**
 * 주문ID 검증 + 인코딩된 금액 추출
 * @returns { amount, ts } or null (서명 실패/만료)
 */
export function verifySignedOrderId(orderId) {
  const match = orderId.match(/^ORD-(\d+)-(\d+)-([a-f0-9]+)-([a-f0-9]+)$/);
  if (!match) return null;

  const [, amountStr, tsStr, nonce, sig] = match;
  const data = `${amountStr}-${tsStr}-${nonce}`;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('hex').slice(0, 16);

  // 타이밍 안전 비교
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;

  const ts = Number(tsStr);
  const now = Math.floor(Date.now() / 1000);
  if (now - ts > ORDER_TTL_SEC) return null; // 만료

  return { amount: Number(amountStr), ts };
}

/**
 * 카트 항목들로 서버 측 금액 계산 (배송비 포함)
 */
export function calculateAmount(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const shipping = subtotal > 0 && subtotal < 100000 ? 3000 : 0;
  return subtotal + shipping;
}
