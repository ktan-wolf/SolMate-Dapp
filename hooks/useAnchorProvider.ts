// hooks/useAnchorProvider.ts
'use client';

// CHANGE: Import from '@coral-xyz/anchor' instead of '@project-serum/anchor'
import { AnchorProvider } from '@coral-xyz/anchor';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useMemo } from 'react';

export const useAnchorProvider = () => {
    const { connection } = useConnection();
    const wallet = useWallet();

    const provider = useMemo(() => {
        if (wallet.connected && wallet.publicKey) {
            return new AnchorProvider(connection, wallet as any, AnchorProvider.defaultOptions());
        }
        return null;
    }, [connection, wallet]);

    return provider;
};