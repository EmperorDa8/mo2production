import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ reply: "I'm the Mo2Production order helper! I can help you find the right products and configure your order. (AI key not configured in this demo — set ANTHROPIC_API_KEY to enable.)" })
    }

    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic()

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      system: `You are the Mo2Production order helper. Help customers find and configure products.
Products available:
- Photo prints (6x4", 7x5", 8x6", A4) - from 9p each, bulk discounts
- Gallery canvas (12x12", 16x20", 20x30") - from £45
- Leaflets & flyers (various paper weights, single/double sided) - from £15
- British/US/EU passport photos (AI-checked compliance) - £9.99
- Document printing (A4/A3, B&W/colour, binding options) - 10p/page

When the user asks about products, help them choose the right one and suggest clicking through to that product page. Keep responses concise and helpful. Format product links as: [Product Name](/product/product-slug).`,
      messages: messages.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
    })

    const reply = response.content[0].type === 'text' ? response.content[0].text : ''
    return NextResponse.json({ reply })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg, reply: "Sorry, I couldn't process your request. Please try again." }, { status: 500 })
  }
}
