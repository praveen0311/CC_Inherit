import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import CreateVault from "@/pages/CreateVault";
import VaultDetails from "@/pages/VaultDetails";
import ProofOfLifePage from "@/pages/ProofOfLifePage";
import BeneficiaryPortal from "@/pages/BeneficiaryPortal";
import { Toaster } from "@/components/ui/sonner";
import { WalletProviders } from "@/components/WalletProviders";

function App() {
  return (
    <WalletProviders>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create-vault" element={<CreateVault />} />
            <Route path="/vault/:id" element={<VaultDetails />} />
            <Route path="/proof-of-life" element={<ProofOfLifePage />} />
            <Route path="/beneficiary" element={<BeneficiaryPortal />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </div>
    </WalletProviders>
  );
}

export default App;
