import React, { useState } from 'react';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, ArrowRight, ArrowLeft, CheckCircle2, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { useAccount } from 'wagmi';
import { WalletAssets } from '@/components/WalletAssets';
import { SupportedWalletsInfo } from '@/components/NetworkInfo';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreateVault = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const [step, setStep] = useState(1);
  const [walletAssets, setWalletAssets] = useState([]);
  const [formData, setFormData] = useState({
    owner_name: '',
    owner_address: '',
    beneficiaries: [{ name: '', address: '', percentage: 0 }],
    assets: [],
    timelock_days: 90,
    guardian_threshold: '3/5'
  });

  // Update owner address when wallet connects (uses ref to avoid dep on formData)
  const ownerAddressRef = React.useRef(formData.owner_address);
  ownerAddressRef.current = formData.owner_address;

  React.useEffect(() => {
    if (isConnected && address && !ownerAddressRef.current) {
      setFormData(prev => ({ ...prev, owner_address: address }));
    }
  }, [isConnected, address]);

  const handleAssetsLoaded = React.useCallback((assets) => {
    setWalletAssets(assets);
  }, []); // Memoized to prevent infinite loops

  const importWalletAssets = () => {
    setFormData(prev => ({ ...prev, assets: walletAssets }));
    toast.success('Wallet assets imported!');
  };

  const addBeneficiary = () => {
    setFormData({
      ...formData,
      beneficiaries: [...formData.beneficiaries, { name: '', address: '', percentage: 0 }]
    });
  };

  const removeBeneficiary = (index) => {
    const newBeneficiaries = formData.beneficiaries.filter((_, i) => i !== index);
    setFormData({ ...formData, beneficiaries: newBeneficiaries });
  };

  const updateBeneficiary = (index, field, value) => {
    const newBeneficiaries = [...formData.beneficiaries];
    newBeneficiaries[index][field] = value;
    setFormData({ ...formData, beneficiaries: newBeneficiaries });
  };

  const addAsset = () => {
    setFormData({
      ...formData,
      assets: [...formData.assets, { chain: 'Ethereum', asset_type: '', amount: '', token_address: '' }]
    });
  };

  const removeAsset = (index) => {
    const newAssets = formData.assets.filter((_, i) => i !== index);
    setFormData({ ...formData, assets: newAssets });
  };

  const updateAsset = (index, field, value) => {
    const newAssets = [...formData.assets];
    newAssets[index][field] = value;
    setFormData({ ...formData, assets: newAssets });
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        beneficiaries: formData.beneficiaries.map(b => ({
          ...b,
          percentage: parseFloat(b.percentage)
        }))
      };
      
      const response = await axios.post(`${API}/vaults`, payload);
      toast.success('Vault created successfully!');
      navigate(`/vault/${response.data.id}`);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') console.error('Error creating vault:', error);
      toast.error('Failed to create vault');
    }
  };

  const progressPercent = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      <Navbar />
      
      <div className="max-w-4xl mx-auto p-6 md:p-8 lg:p-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-medium text-[#1C1A17] tracking-tight mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Create Inheritance Vault
          </h1>
          <p className="text-base text-[#5C5750] leading-relaxed">
            Set up your cross-chain digital inheritance in three simple steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8" data-testid="vault-creation-progress">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-[#1C1A17]">Step {step} of 3</span>
            <span className="text-sm text-[#5C5750]">{Math.round(progressPercent)}% Complete</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Step 1: Owner Information */}
        {step === 1 && (
          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="owner-info-step">
            <CardHeader>
              <CardTitle className="text-2xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Owner Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="owner_name">Full Name</Label>
                <Input
                  id="owner_name"
                  data-testid="owner-name-input"
                  placeholder="John Doe"
                  value={formData.owner_name}
                  onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                  className="bg-[#FDFCFB] border-[#E5E0D8]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner_address">Wallet Address</Label>
                <Input
                  id="owner_address"
                  data-testid="owner-address-input"
                  placeholder="0x..."
                  value={formData.owner_address}
                  onChange={(e) => setFormData({ ...formData, owner_address: e.target.value })}
                  className="bg-[#FDFCFB] border-[#E5E0D8]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timelock_days">Inactivity Timelock (days)</Label>
                <Input
                  id="timelock_days"
                  data-testid="timelock-input"
                  type="number"
                  placeholder="90"
                  value={formData.timelock_days}
                  onChange={(e) => setFormData({ ...formData, timelock_days: parseInt(e.target.value) })}
                  className="bg-[#FDFCFB] border-[#E5E0D8]"
                />
                <p className="text-sm text-[#5C5750]">Number of days of inactivity before vault can be triggered</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="guardian_threshold">Guardian Threshold</Label>
                <Select
                  value={formData.guardian_threshold}
                  onValueChange={(value) => setFormData({ ...formData, guardian_threshold: value })}
                >
                  <SelectTrigger className="bg-[#FDFCFB] border-[#E5E0D8]" data-testid="guardian-threshold-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2/3">2 of 3</SelectItem>
                    <SelectItem value="3/5">3 of 5</SelectItem>
                    <SelectItem value="4/7">4 of 7</SelectItem>
                    <SelectItem value="5/9">5 of 9</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-[#5C5750]">Number of guardian signatures required for verification</p>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={() => setStep(2)}
                  className="bg-[#2D3B31] text-white hover:bg-[#3E5043]"
                  data-testid="next-to-beneficiaries"
                  disabled={!formData.owner_name || !formData.owner_address}
                >
                  Next: Beneficiaries
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Beneficiaries */}
        {step === 2 && (
          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="beneficiaries-step">
            <CardHeader>
              <CardTitle className="text-2xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Beneficiaries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {formData.beneficiaries.map((beneficiary, index) => (
                <div key={index} className="p-6 bg-[#FDFCFB] border border-[#E5E0D8] rounded-xl space-y-4" data-testid={`beneficiary-${index}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-[#1C1A17]">Beneficiary {index + 1}</h3>
                    {formData.beneficiaries.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeBeneficiary(index)}
                        data-testid={`remove-beneficiary-${index}`}
                      >
                        <Trash2 className="w-4 h-4 text-[#C96A52]" />
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      placeholder="Beneficiary name"
                      value={beneficiary.name}
                      onChange={(e) => updateBeneficiary(index, 'name', e.target.value)}
                      className="bg-[#FDFCFB] border-[#E5E0D8]"
                      data-testid={`beneficiary-name-${index}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Wallet Address</Label>
                    <Input
                      placeholder="0x..."
                      value={beneficiary.address}
                      onChange={(e) => updateBeneficiary(index, 'address', e.target.value)}
                      className="bg-[#FDFCFB] border-[#E5E0D8]"
                      data-testid={`beneficiary-address-${index}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Percentage (%)</Label>
                    <Input
                      type="number"
                      placeholder="50"
                      value={beneficiary.percentage}
                      onChange={(e) => updateBeneficiary(index, 'percentage', e.target.value)}
                      className="bg-[#FDFCFB] border-[#E5E0D8]"
                      data-testid={`beneficiary-percentage-${index}`}
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addBeneficiary}
                className="w-full border-[#E5E0D8]"
                data-testid="add-beneficiary-btn"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Beneficiary
              </Button>
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="border-[#E5E0D8]"
                  data-testid="back-to-owner"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  className="bg-[#2D3B31] text-white hover:bg-[#3E5043]"
                  data-testid="next-to-assets"
                >
                  Next: Assets
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Assets */}
        {step === 3 && (
          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="assets-step">
            <CardHeader>
              <CardTitle className="text-2xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Assets
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Wallet Assets Import */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-[#1C1A17]">Import from Connected Wallet</h3>
                  {walletAssets.length > 0 && (
                    <Button
                      onClick={importWalletAssets}
                      variant="outline"
                      className="border-[#E5E0D8]"
                      data-testid="import-wallet-assets-btn"
                    >
                      <Wallet className="w-4 h-4 mr-2" />
                      Import {walletAssets.length} Asset{walletAssets.length !== 1 ? 's' : ''}
                    </Button>
                  )}
                </div>
                <WalletAssets onAssetsLoaded={handleAssetsLoaded} />
                <SupportedWalletsInfo />
              </div>

              {/* Manual Asset Entry */}
              <div className="border-t border-[#E5E0D8] pt-6">
                <h3 className="font-medium text-[#1C1A17] mb-4">Or Add Manually</h3>
                {formData.assets.map((asset, index) => (
                  <div key={index} className="p-6 bg-[#FDFCFB] border border-[#E5E0D8] rounded-xl space-y-4 mb-4" data-testid={`asset-${index}`}>
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-[#1C1A17]">Asset {index + 1}</h3>
                      {formData.assets.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeAsset(index)}
                          data-testid={`remove-asset-${index}`}
                        >
                          <Trash2 className="w-4 h-4 text-[#C96A52]" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>Blockchain</Label>
                      <Select
                        value={asset.chain}
                        onValueChange={(value) => updateAsset(index, 'chain', value)}
                      >
                        <SelectTrigger className="bg-[#FDFCFB] border-[#E5E0D8]" data-testid={`asset-chain-${index}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Ethereum">Ethereum</SelectItem>
                          <SelectItem value="Bitcoin">Bitcoin</SelectItem>
                          <SelectItem value="Solana">Solana</SelectItem>
                          <SelectItem value="Polygon">Polygon</SelectItem>
                          <SelectItem value="Arbitrum">Arbitrum</SelectItem>
                          <SelectItem value="Optimism">Optimism</SelectItem>
                          <SelectItem value="Base">Base</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Asset Type</Label>
                      <Input
                        placeholder="ETH, BTC, SOL, USDC"
                        value={asset.asset_type}
                        onChange={(e) => updateAsset(index, 'asset_type', e.target.value)}
                        className="bg-[#FDFCFB] border-[#E5E0D8]"
                        data-testid={`asset-type-${index}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Amount</Label>
                      <Input
                        placeholder="0.0"
                        value={asset.amount}
                        onChange={(e) => updateAsset(index, 'amount', e.target.value)}
                        className="bg-[#FDFCFB] border-[#E5E0D8]"
                        data-testid={`asset-amount-${index}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Token Address (optional)</Label>
                      <Input
                        placeholder="0x... for ERC-20 tokens"
                        value={asset.token_address || ''}
                        onChange={(e) => updateAsset(index, 'token_address', e.target.value)}
                        className="bg-[#FDFCFB] border-[#E5E0D8]"
                        data-testid={`asset-token-address-${index}`}
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={addAsset}
                  className="w-full border-[#E5E0D8]"
                  data-testid="add-asset-btn"
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Add Asset
                </Button>
              </div>
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="border-[#E5E0D8]"
                  data-testid="back-to-beneficiaries"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="bg-[#2D3B31] text-white hover:bg-[#3E5043]"
                  data-testid="create-vault-submit"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Create Vault
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CreateVault;
