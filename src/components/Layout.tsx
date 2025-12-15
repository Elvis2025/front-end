import type { PropsWithChildren } from 'react'

export default function Layout({ children }: PropsWithChildren) {
  return (
    <div className="container">
      <div className="topbar">
        <div className="brand">
          <b>Clientes Oriontek</b>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>{children}</div>
    </div>
  )
}
