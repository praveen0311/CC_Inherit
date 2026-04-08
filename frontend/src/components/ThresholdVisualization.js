import React from 'react';
import { Shield, Users, UserCheck, Database } from 'lucide-react';

const ThresholdVisualization = ({ guardianCount = 5, threshold = 3 }) => {
  return (
    <div className="w-full" data-testid="threshold-visualization">
      <div className="relative py-12">
        {/* Central Vault */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-2xl bg-[#2D3B31] flex items-center justify-center shadow-lg">
              <Shield className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-organic-surface px-4 py-1 rounded-full border border-organic text-sm font-medium text-organic-primary">
              Inheritance Vault
            </div>
          </div>
        </div>

        {/* Key Distribution Label */}
        <div className="text-center my-8">
          <p className="text-sm uppercase tracking-[0.2em] font-bold text-organic-secondary">Threshold Cryptography</p>
          <p className="text-lg text-organic-primary mt-2">
            <span className="font-bold">{threshold} of {guardianCount}</span> key shares required
          </p>
        </div>

        {/* Nodes Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
          {/* Guardian Nodes */}
          <div className="flex flex-col items-center space-y-3" data-testid="guardian-node">
            <div className="w-24 h-24 rounded-xl bg-[#5A7247] flex items-center justify-center">
              <Users className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <p className="font-medium text-organic-primary">Guardian</p>
              <p className="text-xs text-organic-secondary">Trusted 3rd Parties</p>
              <div className="mt-2 px-3 py-1 bg-accent-success text-white text-xs rounded-full">
                Key Share ✓
              </div>
            </div>
          </div>

          {/* Protocol Nodes */}
          <div className="flex flex-col items-center space-y-3" data-testid="protocol-node">
            <div className="w-24 h-24 rounded-xl bg-[#4A6B82] flex items-center justify-center">
              <Shield className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <p className="font-medium text-organic-primary">Protocol</p>
              <p className="text-xs text-organic-secondary">Decentralized Ops</p>
              <div className="mt-2 px-3 py-1 bg-accent-info text-white text-xs rounded-full">
                Key Share ✓
              </div>
            </div>
          </div>

          {/* Beneficiary Nodes */}
          <div className="flex flex-col items-center space-y-3" data-testid="beneficiary-node">
            <div className="w-24 h-24 rounded-xl bg-[#C96A52] flex items-center justify-center">
              <UserCheck className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <p className="font-medium text-organic-primary">Beneficiary</p>
              <p className="text-xs text-organic-secondary">Heir's Client</p>
              <div className="mt-2 px-3 py-1 bg-accent-warning text-white text-xs rounded-full">
                Key Share ✓
              </div>
            </div>
          </div>

          {/* Recovery Nodes */}
          <div className="flex flex-col items-center space-y-3" data-testid="recovery-node">
            <div className="w-24 h-24 rounded-xl bg-[#5C5750] flex items-center justify-center">
              <Database className="w-12 h-12 text-white" />
            </div>
            <div className="text-center">
              <p className="font-medium text-organic-primary">Recovery</p>
              <p className="text-xs text-organic-secondary">Backup/Cold Storage</p>
              <div className="mt-2 px-3 py-1 bg-[#5C5750] text-white text-xs rounded-full">
                Key Share ✓
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-organic-surface p-6 rounded-2xl border border-organic">
          <p className="text-sm text-organic-secondary leading-relaxed">
            Your vault uses threshold cryptography to distribute encrypted key shares across multiple nodes. 
            When verified by oracles, {threshold} of {guardianCount} shares are combined through secure multi-party 
            computation to sign and execute cross-chain asset transfers to your beneficiaries.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ThresholdVisualization;
