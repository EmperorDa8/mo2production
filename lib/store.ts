'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartStore {
  count: number
  setCount: (n: number) => void
  increment: () => void
  decrement: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      count: 0,
      setCount: (n) => set({ count: n }),
      increment: () => set((s) => ({ count: s.count + 1 })),
      decrement: () => set((s) => ({ count: Math.max(0, s.count - 1) })),
    }),
    { name: 'cart-store' }
  )
)
