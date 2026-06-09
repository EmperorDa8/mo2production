import { NextRequest, NextResponse } from 'next/server'
import { createAdmin } from '@/lib/supabase/server'

// Simulated AI passport compliance check.
// In V2 this would use @imgly/background-removal + face landmark detection.
export async function POST(req: NextRequest) {
  try {
    const { printJobId, countryCode } = await req.json()
    if (!printJobId) return NextResponse.json({ error: 'Missing printJobId' }, { status: 400 })

    // Simulate AI processing delay
    await new Promise((r) => setTimeout(r, 1200))

    // In a real implementation, we'd run:
    // 1. @imgly/background-removal to check/remove background
    // 2. A face landmark model to measure head ratio, eye line, expression
    // 3. Compare against passport_specs for countryCode

    // For the demo, we simulate a compliance score based on the print job
    const faceDetected = true
    const backgroundOk = Math.random() > 0.3 // 70% chance of ok background
    const complianceScore = backgroundOk ? 0.72 + Math.random() * 0.25 : 0.45 + Math.random() * 0.25
    const passed = faceDetected && complianceScore >= 0.7

    const issues: string[] = []
    if (!backgroundOk) issues.push('Background may not be plain — try retaking against a white wall')
    if (complianceScore < 0.85) issues.push('Head size is close to the minimum — ensure your full head is visible')

    const db = createAdmin()
    const { data: spec } = await db
      .from('passport_specs')
      .select('id')
      .eq('country_code', countryCode)
      .maybeSingle()

    if (spec) {
      await db.from('passport_checks').insert({
        print_job_id: printJobId,
        spec_id: spec.id,
        face_detected: faceDetected,
        background_ok: backgroundOk,
        compliance_score: complianceScore,
        output_type: 'printed',
      })
    }

    return NextResponse.json({ faceDetected, backgroundOk, complianceScore, passed, issues })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
