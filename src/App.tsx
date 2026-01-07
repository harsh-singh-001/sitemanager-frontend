import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Expenses from './pages/Expenses'
import Materials from './pages/Materials'
import Reports from './pages/Reports'
import PaymentStatus from './pages/PaymentStatus'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="materials" element={<Materials />} />
        <Route path="payment-status" element={<PaymentStatus />} />
        <Route path="reports" element={<Reports />} />
      </Route>
    </Routes>
  )
}

export default App
