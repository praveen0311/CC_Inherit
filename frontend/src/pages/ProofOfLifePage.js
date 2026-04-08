import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, AlertCircle, CheckCircle2, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProofOfLifePage = () => {
  const [vaults, setVaults] = useState([]);
  const [polData, setPolData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const vaultsRes = await axios.get(`${API}/vaults`);
      setVaults(vaultsRes.data);

      const polPromises = vaultsRes.data.map(vault =>
        axios.get(`${API}/proof-of-life/${vault.id}`).catch(() => null)
      );
      const polResults = await Promise.all(polPromises);
      setPolData(polResults.map(res => res?.data).filter(Boolean));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (vaultId) => {
    try {
      await axios.post(`${API}/proof-of-life/checkin`, { vault_id: vaultId });
      toast.success('Check-in successful! Your deadline has been extended.');
      fetchData();
    } catch (error) {
      console.error('Error checking in:', error);
      toast.error('Failed to check in');
    }
  };

  const calculateTimeRemaining = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate - now;

    if (diff <= 0) return { text: 'Expired', percent: 0, warning: true };

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    const totalHours = days * 24 + hours;
    const percent = Math.min(100, (totalHours / (30 * 24)) * 100);
    const warning = days < 7;

    return {
      text: `${days}d ${hours}h remaining`,
      percent,
      warning
    };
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

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6 md:p-8 lg:p-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-medium text-[#1C1A17] tracking-tight mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Proof of Life
          </h1>
          <p className="text-base text-[#5C5750] leading-relaxed">
            Regular check-ins prevent your vault from triggering the deadman switch
          </p>
        </div>

        {/* Explanation Card */}
        <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl mb-8" data-testid="proof-of-life-info">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 rounded-full bg-[#4A6B82] flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-[#1C1A17] mb-2">How It Works</h3>
                <p className="text-sm text-[#5C5750] leading-relaxed">
                  The Proof of Life module monitors your activity through periodic check-ins. If you don't check in before the deadline, 
                  the protocol's oracles (Activity Oracle, Guardian Consensus, Death Certificate) will begin verification. Once verified, 
                  your threshold cryptography key shares are combined to execute cross-chain asset transfers to your beneficiaries.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vault Check-in Cards */}
        <div className="space-y-6" data-testid="vault-checkin-list">
          {vaults.length === 0 ? (
            <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl p-12 text-center">
              <Heart className="w-16 h-16 text-[#5C5750] mx-auto mb-4" />
              <h3 className="text-xl font-medium text-[#1C1A17] mb-2">No active vaults</h3>
              <p className="text-[#5C5750]">Create a vault to start your proof of life monitoring</p>
            </Card>
          ) : (
            vaults.map((vault) => {
              const pol = polData.find(p => p.vault_id === vault.id);
              if (!pol) return null;

              const timeInfo = calculateTimeRemaining(pol.next_deadline);

              return (
                <Card key={vault.id} className={`border-[#E5E0D8] rounded-2xl ${timeInfo.warning ? 'bg-[#FDF5F3] border-[#C96A52]' : 'bg-[#F4F1ED]'}`} data-testid={`vault-checkin-${vault.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {vault.owner_name}'s Vault
                        </CardTitle>
                        <p className="text-sm text-[#5C5750] mt-1">ID: {vault.id.substring(0, 8)}...</p>
                      </div>
                      <Badge className={timeInfo.warning ? 'bg-[#C96A52] text-white' : 'bg-[#5A7247] text-white'}>
                        {pol.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Deadman Switch Timer */}
                    <div className="p-6 bg-white rounded-xl border border-[#E5E0D8]" data-testid={`deadman-timer-${vault.id}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Timer className={`w-6 h-6 ${timeInfo.warning ? 'text-[#C96A52]' : 'text-[#4A6B82]'}`} />
                          <div>
                            <p className="text-sm uppercase tracking-[0.2em] font-bold text-[#5C5750]">Deadman Switch</p>
                            <p className={`text-2xl font-bold ${timeInfo.warning ? 'text-[#C96A52]' : 'text-[#1C1A17]'}`}>
                              {timeInfo.text}
                            </p>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleCheckIn(vault.id)}
                          className={`${timeInfo.warning ? 'bg-[#C96A52] hover:bg-[#B35942]' : 'bg-[#2D3B31] hover:bg-[#3E5043]'} text-white`}
                          data-testid={`checkin-btn-${vault.id}`}
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          Check In Now
                        </Button>
                      </div>
                      <Progress value={timeInfo.percent} className="h-2" />
                    </div>

                    {/* Activity Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-xl">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle2 className="w-5 h-5 text-[#5A7247]" />
                          <p className="text-sm text-[#5C5750]">Last Check-in</p>
                        </div>
                        <p className="font-medium text-[#1C1A17]">{formatDate(pol.last_checkin)}</p>
                      </div>
                      <div className="p-4 bg-white rounded-xl">
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertCircle className={`w-5 h-5 ${timeInfo.warning ? 'text-[#C96A52]' : 'text-[#4A6B82]'}`} />
                          <p className="text-sm text-[#5C5750]">Next Deadline</p>
                        </div>
                        <p className="font-medium text-[#1C1A17]">{formatDate(pol.next_deadline)}</p>
                      </div>
                    </div>

                    {/* Warning Message */}
                    {timeInfo.warning && (
                      <div className="flex items-start space-x-3 p-4 bg-[#C96A52] bg-opacity-10 rounded-xl border border-[#C96A52]">
                        <AlertCircle className="w-5 h-5 text-[#C96A52] flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-[#C96A52] mb-1">Warning: Approaching Deadline</p>
                          <p className="text-sm text-[#5C5750]">
                            Check in now to reset your deadman switch timer. If the deadline passes without check-in, 
                            oracle verification will begin.
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ProofOfLifePage;
