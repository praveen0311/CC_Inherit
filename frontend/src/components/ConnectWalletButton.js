import React from 'react';
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react';
import { useAppKit } from '@reown/appkit/react';
import { Button } from '@/components/ui/button';
import { ArrowLeftRight } from 'lucide-react';

export function ConnectWalletButton() {
  const { isConnected } = useAppKitAccount();
  const { caipNetwork } = useAppKitNetwork();
  const { open } = useAppKit();

  return (
    <div className="flex items-center space-x-2">
      {isConnected && caipNetwork && (
        <Button
          variant="outline"
          className="border-[#E5E0D8] text-sm"
          onClick={() => open({ view: 'Networks' })}
          data-testid="network-switch-btn"
        >
          <ArrowLeftRight className="w-3 h-3 mr-1.5" />
          {caipNetwork.name}
        </Button>
      )}
      <appkit-button data-testid="connect-wallet-btn" />
    </div>
  );
}
