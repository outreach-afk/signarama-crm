import { Suspense } from 'react'
import FlowClient from './FlowClient'

export default function Page() {
  return <Suspense fallback={<div style={{ padding: 32, color: 'var(--text-secondary)' }}>Loading…</div>}><FlowClient /></Suspense>
}
