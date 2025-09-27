// app/page.tsx
'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation'; // Import the router
import { useAnchorProvider } from '@/hooks/useAnchorProvider';
import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { Contract } from '@/lib/contract';
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js';
import idl from '@/lib/contract.json';
import { CreateGameForm } from '@/components/CreateGameForm';

const PROGRAM_ID = "DNZxPFmGYe8K17RQ4g2VaAcasvBwGUeq8CYLDshCDGnB";

const WalletMultiButtonDynamic = dynamic(
    async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
    { ssr: false }
);

export default function Home() {
    const provider = useAnchorProvider();
    const router = useRouter(); // Initialize the router

    const program = useMemo(() => {
        if (provider) {
            return new Program<Contract>(idl as any, provider);
        }
        return null;
    }, [provider]);

    const createGame = async (opponent: string, stake: number) => {
        if (!provider || !program) {
            alert("Wallet not connected!");
            return;
        }
        try {
            const gameKeypair = Keypair.generate();
            const opponentPublicKey = new PublicKey(opponent);
            const stakeAmount = new anchor.BN(stake * 1e9);

            await program.methods
                .initializeGame(opponentPublicKey, stakeAmount)
                .accounts({
                    game: gameKeypair.publicKey,
                    playerOne: provider.wallet.publicKey,
                    systemProgram: SystemProgram.programId,
                })
                .signers([gameKeypair])
                .rpc();
            
            // Redirect to the new game page
            router.push(`/game/${gameKeypair.publicKey.toBase58()}`);

        } catch (error) {
            console.error("Error creating game:", error);
            alert("Failed to create game. See console for details.");
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900">
            <div className="absolute top-4 right-4"><WalletMultiButtonDynamic /></div>
            <h1 className="text-5xl font-bold text-white mb-8">SolMate</h1>
            <CreateGameForm onCreate={createGame} />
        </main>
    );
}