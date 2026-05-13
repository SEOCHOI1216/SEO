/**
 * POST /api/confirm
 * ─────────────────────────────────────────────────────────────
 * 토스 인증창에서 인증 성공 후, successUrl로 돌아온 클라이언트가 호출.
 * 서버에서 서명된 주문ID를 검증하고 토스 승인 API를 호출해서 결제를 확정합니다.
 *
 * 핵심 보안 단계:
 *   1. orderId의 HMAC 서명 검증 (변조 여부)
 *   2. 클라이언트가 보낸 amount와 서명된 amount 비교
 *   3. 토스 승인 API에는 서명된(신뢰 가능한) amount를 사용
 */

import { NextResponse } from 'next/server';
import { verifySignedOrderId } from '../../../lib/order.js';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const { paymentKey, orderId, amount } = await request.json();

    if (!paymentKey || !orderId || amount == null) {
      return NextResponse.json(
        { error: '필수 파라미터 누락', required: ['paymentKey', 'orderId', 'amount'] },
        { status: 400 }
      );
    }

    // 1️⃣ 주문ID 서명 검증 (금액 변조 방지)
    const verified = verifySignedOrderId(orderId);
    if (!verified) {
      return NextResponse.json(
        { error: '주문ID가 유효하지 않거나 만료되었습니다' },
        { status: 400 }
      );
    }

    // 2️⃣ 클라이언트가 보낸 amount와 서명된 amount 비교
    if (Number(amount) !== verified.amount) {
      console.error(`[Amount Tampered] orderId=${orderId} expected=${verified.amount} received=${amount}`);
      return NextResponse.json(
        { error: '결제 금액이 일치하지 않습니다', expected: verified.amount, received: amount },
        { status: 400 }
      );
    }

    // 3️⃣ 토스 결제 승인 API 호출
    const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY;
    if (!TOSS_SECRET_KEY) {
      console.error('[Config Error] TOSS_SECRET_KEY 환경변수가 설정되지 않았습니다');
      return NextResponse.json({ error: '서버 설정 오류' }, { status: 500 });
    }

    const authHeader = 'Basic ' + Buffer.from(TOSS_SECRET_KEY + ':').toString('base64');

    const tossResponse = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.randomUUID(),
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount: verified.amount, // 서명으로 검증된 신뢰 가능한 amount 사용
      }),
    });

    const data = await tossResponse.json();

    if (!tossResponse.ok) {
      console.error('[Toss Confirm Failed]', data);
      return NextResponse.json(data, { status: tossResponse.status });
    }

    console.log(`[Payment Confirmed] ${orderId} / ${data.method} / ₩${verified.amount.toLocaleString()}`);

    return NextResponse.json({
      ok: true,
      payment: {
        orderId,
        method: data.method,
        amount: data.totalAmount,
        approvedAt: data.approvedAt,
        receipt: data.receipt?.url,
      },
    });
  } catch (err) {
    console.error('[Confirm Error]', err);
    return NextResponse.json({ error: '결제 승인 중 오류 발생', message: err.message }, { status: 500 });
  }
}
