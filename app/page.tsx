// app/page.tsx
'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useAnchorProvider } from '@/hooks/useAnchorProvider';

// CHANGE: Import everything from '@coral-xyz/anchor'
import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';

import { Contract } from '@/lib/contract';
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js';
import idl from '@/lib/contract.json';
import { CreateGameForm } from '@/components/CreateGameForm';

const PROGRAM_ID = "DNZxPFmGYe8K17RQ4g2VaAcasvBwGUeq8CYLDshCDGnB";

// Wallet button
const WalletMultiButtonDynamic = dynamic(
    async () =>
        (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
    { ssr: false }
);

// Chessboard
const ChessboardDynamic = dynamic(
    async () => (await import('react-chessboard')).Chessboard,
    { ssr: false }
);

export default function Home() {

    // State to hold the public key of the active game
    const [gamePublicKey, setGamePublicKey] = useState<PublicKey | null>(null);
    const provider = useAnchorProvider();

    // The function to call our on-chain `initialize_game` instruction
    const createGame = async (opponent: string, stake: number) => {
        if (!provider) {
            alert("Wallet not connected!");
            return;
        }
        try {
            const program = new Program<Contract>(idl as any,  provider);
            const gameKeypair = Keypair.generate();
            const opponentPublicKey = new PublicKey(opponent);
            const stakeAmount = new anchor.BN(stake * 1e9); // Convert SOL to lamports

            await program.methods
                .initializeGame(opponentPublicKey, stakeAmount)
                .accounts({
                    game: gameKeypair.publicKey,
                    playerOne: provider.wallet.publicKey,
                    systemProgram: SystemProgram.programId,
                })
                .signers([gameKeypair])
                .rpc();

            alert(`Game created! Pubkey: ${gameKeypair.publicKey.toBase58()}`);
            setGamePublicKey(gameKeypair.publicKey);

        } catch (error) {
            console.error("Error creating game:", error);
            alert("Failed to create game. See console for details.");
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900">
            <div className="absolute top-4 right-4">
                <WalletMultiButtonDynamic />
            </div>
            <h1 className="text-5xl font-bold text-white mb-8">SolMate</h1>
            {/* Show the form if no game is active, otherwise show the board */}
            
            {!gamePublicKey ? (
                // If there's no active game, show the form to create one
                <CreateGameForm onCreate={createGame} />
            ) : (
                // If a game has been created, show the board
                <div className="w-full max-w-[400px]">
                    <h2 className="text-white text-center mb-4">Game Created! Waiting for opponent...</h2>
                    <ChessboardDynamic id="BasicChessboard" />
                </div>
            )}
        </main>
    );
}