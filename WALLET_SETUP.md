# Wallet Integration Setup Guide

## Getting Your WalletConnect Project ID

The application currently uses a demo project ID which causes some 403 warnings in the console (though everything still works). For production use, you should get your own project ID:

### Steps to Get Project ID:

1. **Visit Reown Dashboard**
   - Go to https://cloud.reown.com
   - Sign in or create a new account

2. **Create a New Project**
   - Click on "Create" or the "+" icon
   - Select "AppKit" as the product type
   - Enter your project name: "ChainLegacy Digital Inheritance"
   - Add your domain: `chain-legacy.preview.emergentagent.com`

3. **Copy Your Project ID**
   - After creating the project, you'll see your Project ID
   - Copy this ID

4. **Update Environment Variable**
   - Open `/app/frontend/.env.local`
   - Replace `demo-project-id` with your actual Project ID:
   ```
   REACT_APP_WALLETCONNECT_PROJECT_ID=your_actual_project_id_here
   ```

5. **Restart Frontend**
   ```bash
   sudo supervisorctl restart frontend
   ```

## Supported Wallets

### EVM Chains (Ethereum, Polygon, Arbitrum, Optimism, Base, Sepolia)
- **MetaMask** - Browser extension wallet
- **Coinbase Wallet** - Mobile and browser
- **WalletConnect** - Connect any WalletConnect-compatible wallet
- **Trust Wallet** - Mobile wallet
- **Rainbow** - Mobile wallet

### Solana (Future Support)
- **Phantom** - Browser and mobile
- **Solflare** - Browser and mobile
- **Backpack** - Browser wallet
- **Glow** - Browser wallet

### Bitcoin (Future Support)
- **Xverse** - Browser and mobile
- **Leather** (formerly Hiro) - Browser wallet
- **Phantom** - Bitcoin support

## Testing the Integration

1. **Connect a Wallet**
   - Click "Connect Wallet" button in the navbar
   - Select your wallet provider
   - Approve the connection

2. **View Your Assets**
   - Navigate to "Create Vault"
   - Go to Step 3 (Assets)
   - Your wallet balances should appear automatically

3. **Import Assets**
   - Click "Import X Assets" to auto-fill from your wallet
   - Or manually add assets

## Troubleshooting

### 403 Errors in Console
- These are warnings from using demo project ID
- App still works correctly with local defaults
- Get a real project ID to eliminate warnings

### Wallet Not Connecting
- Check that you have a compatible wallet installed
- Try refreshing the page
- Clear browser cache and cookies

### Assets Not Showing
- Ensure wallet is connected to the correct network
- Check that you have a non-zero balance
- Some testnets may not show all tokens

## Security Notes

- Never commit your Project ID to version control if it's sensitive
- Use environment variables for all API keys
- Test with testnet wallets first (Sepolia for Ethereum)
- Always verify transaction details before signing
