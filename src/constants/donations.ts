/**
 * Public address of the wallet for donations. Payments cannot be taken back, so a change here also needs
 * a new `public/donation-qr.png`, which holds the same address.
 */
export const DONATION_ADDRESS = '0x0d7519b8db4e2f921d91de6e0317a28d28697e81';

/** The address as a QR code, in `public/`. */
export const DONATION_QR_FILE = 'donation-qr.png';

export const DONATION_COINS = ['USDT', 'USDC', 'ETH', 'BNB'] as const;

/** Networks on which the address can receive the coins. */
export const DONATION_NETWORKS = [
  'Ethereum',
  'BNB Smart Chain',
  'Polygon',
  'Base',
  'Arbitrum',
] as const;
