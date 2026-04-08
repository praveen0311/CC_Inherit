import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Shield, Heart, Users, Activity, PlusCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [vaults, setVaults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, vaultsRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/vaults`)
      ]);
      setStats(statsRes.data);
      setVaults(vaultsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
      
      <div className="max-w-7xl mx-auto p-6 md:p-8 lg:p-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-medium text-[#1C1A17] tracking-tight" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Protocol Dashboard
          </h1>
          <p className="text-base text-[#5C5750] mt-2 leading-relaxed">
            Monitor your digital inheritance vaults and cross-chain asset protection
          </p>
        </div>

        {/* Stats Grid - Bento Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-8" data-testid="dashboard-stats">
          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl card-hover">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Shield className="w-8 h-8 text-[#2D3B31]" />
                <Badge className="bg-[#5A7247] text-white" data-testid="active-vaults-badge">
                  Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#1C1A17]" data-testid="total-vaults-count">
                {stats?.total_vaults || 0}
              </div>
              <p className="text-sm text-[#5C5750] mt-1">Total Vaults</p>
            </CardContent>
          </Card>

          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl card-hover">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Activity className="w-8 h-8 text-[#4A6B82]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#1C1A17]" data-testid="total-value">
                {stats?.total_value_usd || '$0'}
              </div>
              <p className="text-sm text-[#5C5750] mt-1">Total Value Protected</p>
            </CardContent>
          </Card>

          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl card-hover">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Heart className="w-8 h-8 text-[#C96A52]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold text-[#1C1A17]" data-testid="last-checkin">
                {formatDate(stats?.last_checkin)}
              </div>
              <p className="text-sm text-[#5C5750] mt-1">Last Proof of Life</p>
            </CardContent>
          </Card>

          <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl card-hover">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Users className="w-8 h-8 text-[#5A7247]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#1C1A17]" data-testid="guardians-active">
                {stats?.guardians_active || 0}
              </div>
              <p className="text-sm text-[#5C5750] mt-1">Active Guardians</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Vaults List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl sm:text-3xl font-medium text-[#1C1A17]" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Your Vaults
              </h2>
              <Link to="/create-vault">
                <Button className="bg-[#2D3B31] text-white hover:bg-[#3E5043]" data-testid="create-vault-btn">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Create New
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {vaults.length === 0 ? (
                <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl p-12 text-center">
                  <Shield className="w-16 h-16 text-[#5C5750] mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-[#1C1A17] mb-2">No vaults yet</h3>
                  <p className="text-[#5C5750] mb-6">Create your first inheritance vault to get started</p>
                  <Link to="/create-vault">
                    <Button className="bg-[#2D3B31] text-white hover:bg-[#3E5043]">
                      Create Vault
                    </Button>
                  </Link>
                </Card>
              ) : (
                vaults.map((vault) => (
                  <Card key={vault.id} className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl card-hover" data-testid={`vault-card-${vault.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <Shield className="w-6 h-6 text-[#2D3B31]" />
                            <h3 className="text-xl font-medium text-[#1C1A17]">{vault.owner_name}'s Vault</h3>
                            <Badge className="bg-[#5A7247] text-white">{vault.status}</Badge>
                          </div>
                          <p className="text-sm text-[#5C5750] mb-4">
                            Created {formatDate(vault.created_at)} • {vault.beneficiaries.length} beneficiaries • {vault.assets.length} assets
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {vault.assets.map((asset, idx) => (
                              <Badge key={idx} variant="outline" className="border-[#E5E0D8]">
                                {asset.chain}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Link to={`/vault/${vault.id}`}>
                          <Button variant="ghost" size="icon" data-testid={`view-vault-${vault.id}`}>
                            <ArrowRight className="w-5 h-5" />
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Oracle Status Sidebar */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-medium text-[#1C1A17] mb-6" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Oracle Status
            </h2>
            <div className="space-y-4">
              <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl" data-testid="oracle-status-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-[#5A7247] flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-[#1C1A17]">Activity Oracle</p>
                        <p className="text-xs text-[#5C5750]">Chain monitoring</p>
                      </div>
                    </div>
                    <Badge className="bg-[#5A7247] text-white">Active</Badge>
                  </div>
                  <p className="text-sm text-[#5C5750]">Monitoring wallet activity across all chains</p>
                </CardContent>
              </Card>

              <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-[#4A6B82] flex items-center justify-center">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-[#1C1A17]">Guardian Consensus</p>
                        <p className="text-xs text-[#5C5750]">Social verification</p>
                      </div>
                    </div>
                    <Badge className="bg-[#4A6B82] text-white">Ready</Badge>
                  </div>
                  <p className="text-sm text-[#5C5750]">3 of 5 guardians required for verification</p>
                </CardContent>
              </Card>

              <Card className="bg-[#F4F1ED] border-[#E5E0D8] rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-[#5C5750] flex items-center justify-center">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-[#1C1A17]">Death Certificate</p>
                        <p className="text-xs text-[#5C5750]">Legal verification</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-[#E5E0D8]">Standby</Badge>
                  </div>
                  <p className="text-sm text-[#5C5750]">Connected to government APIs</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
