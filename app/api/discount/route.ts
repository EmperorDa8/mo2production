import { NextRequest, NextResponse } from 'next/server'
import { applyDiscountCode } from '@/lib/cart'

export async function POST(req: NextRequest) {
  const { code, subtotal } = await req.json()
  const result = await applyDiscountCode(code, subtotal)
  return NextResponse.json(result)
}
