import React from 'react';
import { useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react';
import { Button } from '@/components/ui/button';

export function ConnectWalletButton() {
  const { address, isConnected } = useAppKitAccount();
  const { caipNetwork } = useAppKitNetwork();

  return (
    <div className="flex items-center space-x-2">
      {isConnected && caipNetwork && (
        <Button
          variant="outline"
          className="border-[#E5E0D8]"
          data-testid="network-badge"
        >
          {caipNetwork.name}
        </Button>
      )}
      <appkit-button data-testid="connect-wallet-btn" />
    </div>
  );
}
