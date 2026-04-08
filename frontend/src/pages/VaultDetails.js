import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import ThresholdVisualization from '@/components/ThresholdVisualization';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Users, Activity, CheckCircle2, Clock, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VaultDetails = () => {
  const { id } = useParams();
  const [vault, setVault] = useState(null);
  const [guardians, setGuardians] = useState([]);
  const [oracles, setOracles] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddGuardian, setShowAddGuardian] = useState(false);
  const [newGuardian, setNewGuardian] = useState({ name: '', email: '' });

  useEffect(() => {
    if (id) {
      fetchVaultData();
    }
  }, [id]);

  const fetchVaultData = async () => {
    try {
      const [vaultRes, guardiansRes, oraclesRes, executionsRes] = await Promise.all([
        axios.get(`${API}/vaults/${id}`),
        axios.get(`${API}/guardians/${id}`),
        axios.get(`${API}/oracles/${id}`),
        axios.get(`${API}/executions/${id}`)
      ]);
      setVault(vaultRes.data);
      setGuardians(guardiansRes.data);
      setOracles(oraclesRes.data);
      setExecutions(executionsRes.data);
    } catch (error) {
      console.error('Error fetching vault data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addGuardian = async () => {
    try {
      await axios.post(`${API}/guardians`, {
        vault_id: id,
        ...newGuardian
      });
      toast.success('Guardian added successfully');
      setNewGuardian({ name: '', email: '' });
      setShowAddGuardian(false);
      fetchVaultData();
    } catch (error) {
      console.error('Error adding guardian:', error);
      toast.error('Failed to add guardian');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFCFB]">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2D3B31]"></div>
        </div>
      </div>
    );
  }

  if (!vault) {
    return (
      <div className="min-h-screen bg-[#FDFCFB]">
        <Navbar />
        <div className="max-w-7xl mx-auto p-6 md:p-8 lg:p-12">
          <h1 className="text-3xl font-medium text-[#1C1A17]">Vault not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6 md:p-8 lg:p-12">
        {/* Header */}
        <div className="mb-8" data-testid="vault-header">
          <div className="flex items-center space-x-4 mb-2">
            <Shield className="w-12 h-12 text-[#2D3B31]" />
            <div>
              <h1 className="text-4xl sm:text-5xl font-medium text-[#1C1A17] tracking-tight" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {vault.owner_name}'s Vault
              </h1>
              <div className="flex items-center space-x-3 mt-2">
                <Badge className="bg-[#5A7247] text-white" data-testid="vault-status">{vault.status}</Badge>
                <span className="text-sm text-[#5C5750]">Created {formatDate(vault.created_at)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-[#F4F1ED] border border-[#E5E0D8]">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="guardians" data-testid="tab-guardians">Guardians</TabsTrigger>
            <TabsTrigger value="oracles" data-testid="tab-oracles">Oracles</TabsTrigger>
            <TabsTrigger value="threshold" data-testid="tab-threshold">Threshold Crypto</TabsTrigger>
            <TabsTrigger value="executions" data-testid="tab-executions">Executions</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Beneficiaries */}
              <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="beneficiaries-card">
                <CardHeader>
                  <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Beneficiaries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {vault.beneficiaries.map((beneficiary, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8]" data-testid={`beneficiary-item-${idx}`}>
                        <div>
                          <p className="font-medium text-[#1C1A17]">{beneficiary.name}</p>
                          <p className="text-sm text-[#5C5750] font-mono">{beneficiary.address.substring(0, 10)}...{beneficiary.address.substring(beneficiary.address.length - 8)}</p>
                        </div>
                        <Badge className="bg-[#4A6B82] text-white">{beneficiary.percentage}%</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Assets */}
              <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="assets-card">
                <CardHeader>
                  <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Assets
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {vault.assets.map((asset, idx) => (
                      <div key={idx} className="p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8]" data-testid={`asset-item-${idx}`}>
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="border-[#E5E0D8]">{asset.chain}</Badge>
                          <p className="font-mono font-bold text-[#1C1A17]">{asset.amount} {asset.asset_type}</p>
                        </div>
                        {asset.token_address && (
                          <p className="text-xs text-[#5C5750] font-mono">{asset.token_address.substring(0, 10)}...{asset.token_address.substring(asset.token_address.length - 8)}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings */}
            <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="settings-card">
              <CardHeader>
                <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Vault Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 bg-[#FDFCFB] rounded-xl">
                    <div className="flex items-center space-x-3 mb-2">
                      <Clock className="w-5 h-5 text-[#5C5750]" />
                      <p className="text-sm text-[#5C5750]">Inactivity Timelock</p>
                    </div>
                    <p className="text-2xl font-bold text-[#1C1A17]">{vault.timelock_days} days</p>
                  </div>
                  <div className="p-4 bg-[#FDFCFB] rounded-xl">
                    <div className="flex items-center space-x-3 mb-2">
                      <Users className="w-5 h-5 text-[#5C5750]" />
                      <p className="text-sm text-[#5C5750]">Guardian Threshold</p>
                    </div>
                    <p className="text-2xl font-bold text-[#1C1A17]">{vault.guardian_threshold}</p>
                  </div>
                  <div className="p-4 bg-[#FDFCFB] rounded-xl">
                    <div className="flex items-center space-x-3 mb-2">
                      <Shield className="w-5 h-5 text-[#5C5750]" />
                      <p className="text-sm text-[#5C5750]">Owner Address</p>
                    </div>
                    <p className="text-sm font-mono text-[#1C1A17]">{vault.owner_address.substring(0, 10)}...{vault.owner_address.substring(vault.owner_address.length - 8)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guardians Tab */}
          <TabsContent value="guardians" className="space-y-6">
            <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Guardian Network
                  </CardTitle>
                  <Button
                    onClick={() => setShowAddGuardian(!showAddGuardian)}
                    className="bg-[#2D3B31] text-white hover:bg-[#3E5043]"
                    data-testid="add-guardian-btn"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Add Guardian
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {showAddGuardian && (
                  <div className="p-6 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8] space-y-4" data-testid="add-guardian-form">
                    <div className="space-y-2">
                      <Label>Guardian Name</Label>
                      <Input
                        placeholder="Enter guardian name"
                        value={newGuardian.name}
                        onChange={(e) => setNewGuardian({ ...newGuardian, name: e.target.value })}
                        className="bg-[#FDFCFB] border-[#E5E0D8]"
                        data-testid="guardian-name-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        placeholder="guardian@example.com"
                        value={newGuardian.email}
                        onChange={(e) => setNewGuardian({ ...newGuardian, email: e.target.value })}
                        className="bg-[#FDFCFB] border-[#E5E0D8]"
                        data-testid="guardian-email-input"
                      />
                    </div>
                    <Button
                      onClick={addGuardian}
                      className="bg-[#2D3B31] text-white hover:bg-[#3E5043]"
                      data-testid="submit-guardian-btn"
                      disabled={!newGuardian.name || !newGuardian.email}
                    >
                      Add Guardian
                    </Button>
                  </div>
                )}

                {guardians.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-[#5C5750] mx-auto mb-4" />
                    <p className="text-[#5C5750]">No guardians added yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {guardians.map((guardian) => (
                      <div key={guardian.id} className="flex items-center justify-between p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8]" data-testid={`guardian-${guardian.id}`}>
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-full bg-[#5A7247] flex items-center justify-center">
                            <Users className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-[#1C1A17]">{guardian.name}</p>
                            <p className="text-sm text-[#5C5750]">{guardian.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          {guardian.key_share_assigned && (
                            <Badge className="bg-[#5A7247] text-white">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Key Share
                            </Badge>
                          )}
                          <Badge className="bg-[#4A6B82] text-white">{guardian.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Oracles Tab */}
          <TabsContent value="oracles" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {oracles.map((oracle) => (
                <Card key={oracle.id} className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid={`oracle-${oracle.oracle_type}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Activity className="w-8 h-8 text-[#4A6B82]" />
                      <Badge className={oracle.status === 'Verified' ? 'bg-[#5A7247] text-white' : 'bg-[#5C5750] text-white'}>
                        {oracle.status}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-medium text-[#1C1A17] mb-2">{oracle.oracle_type}</h3>
                    <p className="text-sm text-[#5C5750]">
                      {oracle.verified_at ? `Verified: ${formatDate(oracle.verified_at)}` : 'Awaiting verification'}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Threshold Crypto Tab */}
          <TabsContent value="threshold">
            <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl">
              <CardContent className="p-6 md:p-8">
                <ThresholdVisualization />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Executions Tab */}
          <TabsContent value="executions" className="space-y-6">
            <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="executions-card">
              <CardHeader>
                <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Cross-Chain Execution History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {executions.length === 0 ? (
                  <div className="text-center py-12">
                    <Activity className="w-16 h-16 text-[#5C5750] mx-auto mb-4" />
                    <p className="text-[#5C5750]">No executions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {executions.map((execution) => (
                      <div key={execution.id} className="flex items-center justify-between p-4 bg-[#FDFCFB] rounded-xl border border-[#E5E0D8]">
                        <div>
                          <div className="flex items-center space-x-3 mb-1">
                            <Badge variant="outline" className="border-[#E5E0D8]">{execution.chain}</Badge>
                            <p className="text-sm text-[#5C5750]">{formatDate(execution.timestamp)}</p>
                          </div>
                          <p className="text-sm font-mono text-[#1C1A17]">{execution.tx_hash}</p>
                        </div>
                        <Badge className={execution.status === 'Success' ? 'bg-[#5A7247] text-white' : execution.status === 'Pending' ? 'bg-[#4A6B82] text-white' : 'bg-[#C96A52] text-white'}>
                          {execution.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VaultDetails;
