import { Route, Routes, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ClientsPage from './pages/ClientsPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/clients" replace />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="*" element={<div style={{ padding: 24 }}>404</div>} />
      </Routes>
    </Layout>
  )
}
