import React from 'react';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Shield, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const BeneficiaryPortal = () => {
  // Mock beneficiary data for demonstration
  const beneficiaryData = {
    name: 'Sarah Johnson',
    assignedVaults: [
      {
        id: 'vault-001',
        owner: 'John Doe',
        percentage: 50,
        status: 'Active',
        assets: [
          { chain: 'Ethereum', asset: 'ETH', amount: '2.5' },
          { chain: 'Bitcoin', asset: 'BTC', amount: '0.15' },
        ],
        lastProofOfLife: '2 days ago',
        oracleStatus: 'Monitoring'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6 md:p-8 lg:p-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-medium text-[#1C1A17] tracking-tight mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Beneficiary Portal
          </h1>
          <p className="text-base text-[#5C5750] leading-relaxed">
            View vaults where you are designated as a beneficiary
          </p>
        </div>

        {/* Beneficiary Info */}
        <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl mb-8" data-testid="beneficiary-info">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-[#2D3B31] flex items-center justify-center text-white text-2xl font-bold">
                {beneficiaryData.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-medium text-[#1C1A17]">{beneficiaryData.name}</h2>
                <p className="text-sm text-[#5C5750]">Beneficiary of {beneficiaryData.assignedVaults.length} vault(s)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assigned Vaults */}
        <div className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-medium text-[#1C1A17]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Assigned Inheritance Vaults
          </h2>

          {beneficiaryData.assignedVaults.map((vault) => (
            <Card key={vault.id} className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid={`beneficiary-vault-${vault.id}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-8 h-8 text-[#2D3B31]" />
                    <div>
                      <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {vault.owner}'s Vault
                      </CardTitle>
                      <p className="text-sm text-[#5C5750]">You are entitled to {vault.percentage}% of assets</p>
                    </div>
                  </div>
                  <Badge className="bg-[#5A7247] text-white">{vault.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Assets */}
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] font-bold text-[#5C5750] mb-3">Assigned Assets ({vault.percentage}%)</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {vault.assets.map((asset) => (
                      <div key={`${asset.chain}-${asset.asset}`} className="p-4 bg-white rounded-xl border border-[#E5E0D8]">
                        <div className="flex items-center justify-between">
                          <div>
                            <Badge variant="outline" className="border-[#E5E0D8] mb-2">{asset.chain}</Badge>
                            <p className="font-bold text-[#1C1A17]">{asset.amount} {asset.asset}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="w-5 h-5 text-[#4A6B82]" />
                      <p className="text-sm text-[#5C5750]">Last Proof of Life</p>
                    </div>
                    <p className="font-medium text-[#1C1A17]">{vault.lastProofOfLife}</p>
                  </div>
                  <div className="p-4 bg-white rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle2 className="w-5 h-5 text-[#5A7247]" />
                      <p className="text-sm text-[#5C5750]">Oracle Status</p>
                    </div>
                    <p className="font-medium text-[#1C1A17]">{vault.oracleStatus}</p>
                  </div>
                </div>

                {/* Information Box */}
                <div className="flex items-start space-x-3 p-4 bg-[#4A6B82] bg-opacity-10 rounded-xl border border-[#4A6B82]">
                  <AlertCircle className="w-5 h-5 text-[#4A6B82] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#4A6B82] mb-1">Claim Process</p>
                    <p className="text-sm text-[#5C5750]">
                      When the vault owner's inactivity is verified by multiple oracles (Activity Oracle, Guardian Consensus, or Death Certificate), 
                      you will be notified to initiate the claim process. The threshold cryptography system will combine key shares from guardians 
                      to execute cross-chain transfers to your designated wallet addresses.
                    </p>
                  </div>
                </div>

                {/* Action Button (disabled for now since vault is active) */}
                <Button
                  disabled
                  className="w-full bg-[#5C5750] text-white"
                  data-testid="claim-inheritance-btn"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Claim Inheritance (Awaiting Oracle Verification)
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BeneficiaryPortal;
