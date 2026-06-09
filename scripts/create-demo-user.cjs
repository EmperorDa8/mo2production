// One-off: create a demo auth user and assign some seeded orders to it.
const fs = require('fs')
const path = require('path')
const { createClient } = require('@supabase/supabase-js')

// load .env.local
const env = {}
fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8').split('\n').forEach((l) => {
  const m = l.match(/^([A-Z_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].trim()
})

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
})

const EMAIL = 'demo@client.test'
const PASSWORD = 'pixorademo123'

;(async () => {
  // create (or find) the demo user
  let userId
  const { data: created, error } = await supabase.auth.admin.createUser({
    email: EMAIL,
    password: PASSWORD,
    email_confirm: true,
  })
  if (error && !/already/i.test(error.message)) throw error
  if (created?.user) {
    userId = created.user.id
    console.log('created demo user', userId)
  } else {
    // find existing
    const { data: list } = await supabase.auth.admin.listUsers()
    const u = list.users.find((x) => x.email === EMAIL)
    userId = u.id
    console.log('demo user exists', userId)
  }

  // profile row
  await supabase.from('profiles').upsert({ id: userId, full_name: 'Demo Customer' })

  // assign the 3 most recent non-cart orders to the demo user so account has history
  const { data: orders } = await supabase
    .from('orders')
    .select('id')
    .neq('status', 'cart')
    .is('user_id', null)
    .order('created_at', { ascending: false })
    .limit(3)
  if (orders?.length) {
    await supabase.from('orders').update({ user_id: userId }).in('id', orders.map((o) => o.id))
    console.log('assigned', orders.length, 'orders to demo user')
  }
  console.log('DONE — login with', EMAIL, '/', PASSWORD)
})().catch((e) => { console.error(e); process.exit(1) })
