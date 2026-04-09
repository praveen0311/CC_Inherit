import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Home, PlusCircle, Heart, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConnectWalletButton } from '@/components/ConnectWalletButton';
import { NetworkInfo } from '@/components/NetworkInfo';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-organic-surface border-b border-organic sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3" data-testid="nav-logo">
            <Shield className="w-8 h-8 text-organic-primary" />
            <div>
              <h1 className="text-2xl font-medium text-organic-primary" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                ChainLegacy
              </h1>
              <p className="text-xs text-organic-secondary">Digital Inheritance Protocol</p>
            </div>
          </Link>

          <div className="flex items-center space-x-2">
            <Link to="/" data-testid="nav-dashboard">
              <Button
                variant={isActive('/') ? 'default' : 'ghost'}
                className={isActive('/') ? 'bg-[#2D3B31] text-white hover:bg-[#3E5043]' : ''}
              >
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <Link to="/create-vault" data-testid="nav-create-vault">
              <Button
                variant={isActive('/create-vault') ? 'default' : 'ghost'}
                className={isActive('/create-vault') ? 'bg-[#2D3B31] text-white hover:bg-[#3E5043]' : ''}
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Vault
              </Button>
            </Link>
            <Link to="/proof-of-life" data-testid="nav-proof-of-life">
              <Button
                variant={isActive('/proof-of-life') ? 'default' : 'ghost'}
                className={isActive('/proof-of-life') ? 'bg-[#2D3B31] text-white hover:bg-[#3E5043]' : ''}
              >
                <Heart className="w-4 h-4 mr-2" />
                Proof of Life
              </Button>
            </Link>
            <Link to="/beneficiary" data-testid="nav-beneficiary">
              <Button
                variant={isActive('/beneficiary') ? 'default' : 'ghost'}
                className={isActive('/beneficiary') ? 'bg-[#2D3B31] text-white hover:bg-[#3E5043]' : ''}
              >
                <Users className="w-4 h-4 mr-2" />
                Beneficiary
              </Button>
            </Link>
            <div className="border-l border-[#E5E0D8] h-8 mx-2"></div>
            <NetworkInfo />
            <ConnectWalletButton />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
