import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import WalletSetup from './components/WalletSetup.jsx'
import BottomNav from './components/BottomNav.jsx'
import Analytics from './pages/Analytics.jsx'
import Transactions from './pages/Transactions.jsx'
import MultiSig from './pages/MultiSig.jsx'

export default function App() {
  return (
    <WalletSetup>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <div className="flex flex-col h-full bg-vault-black font-mono">
          <div className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/" element={<Navigate to="/analytics" replace />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/multisig" element={<MultiSig />} />
            </Routes>
          </div>
          <BottomNav />
        </div>
      </BrowserRouter>
    </WalletSetup>
  )
}
