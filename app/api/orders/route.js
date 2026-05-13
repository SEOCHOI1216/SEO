/**
 * POST /api/orders
 * ─────────────────────────────────────────────────────────────
 * 결제 위젯 호출 직전, 클라이언트가 카트 정보를 보내면
 * 서버가 금액을 다시 계산해서 서명된 주문ID를 발급합니다.
 */

import { NextResponse } from 'next/server';
import { createSignedOrderId, calculateAmount } from '../../../lib/order.js';

export async function POST(request) {
  try {
    const { items, totalAmount } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: '장바구니가 비어있습니다' }, { status: 400 });
    }

    // 🔒 서버 측 금액 재계산 (클라이언트 값 신뢰 금지)
    const amount = calculateAmount(items);

    if (amount !== totalAmount) {
      return NextResponse.json(
        { error: '금액이 일치하지 않습니다', expected: amount, received: totalAmount },
        { status: 400 }
      );
    }

    const orderId = createSignedOrderId(amount);

    console.log(`[Order Created] ${orderId} / ₩${amount.toLocaleString()}`);
    return NextResponse.json({ orderId, amount });
  } catch (err) {
    console.error('[Order Creation Error]', err);
    return NextResponse.json({ error: '주문 생성 실패', message: err.message }, { status: 500 });
  }
}
