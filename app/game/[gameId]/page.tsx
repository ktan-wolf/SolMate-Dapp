// app/game/[gameId]/page.tsx
'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useMemo } from 'react';
import { useAnchorProvider } from '@/hooks/useAnchorProvider';
import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { Contract } from '@/lib/contract';
import { PublicKey } from '@solana/web3.js';
import idl from '@/lib/contract.json';
import { useWallet } from '@solana/wallet-adapter-react';

const PROGRAM_ID = "DNZxPFmGYe8K17RQ4g2VaAcasvBwGUeq8CYLDshCDGnB";

const WalletMultiButtonDynamic = dynamic(
    async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
    { ssr: false }
);
const ChessboardDynamic = dynamic(
    async () => (await import('react-chessboard')).Chessboard,
    { ssr: false }
);

// This component receives the gameId from the URL params
export default function GamePage({ params }: { params: { gameId: string } }) {
    const [gameAccount, setGameAccount] = useState<any | null>(null);
    const provider = useAnchorProvider();
    const { publicKey } = useWallet();

    // The game's public key is now derived from the URL
    const gamePublicKey = useMemo(() => {
        try {
            return new PublicKey(params.gameId);
        } catch {
            return null;
        }
    }, [params.gameId]);

    const program = useMemo(() => {
        if (provider) {
            return new Program<Contract>(idl as any, provider);
        }
        return null;
    }, [provider]);

    useEffect(() => {
        if (gamePublicKey && program) {
            const fetchGame = async () => {
                try {
                    const account = await program.account.game.fetch(gamePublicKey);
                    setGameAccount(account);
                } catch (err) {
                    console.error("Error fetching game:", err);
                }
            };
            fetchGame();
            const interval = setInterval(fetchGame, 2000);
            return () => clearInterval(interval);
        }
    }, [gamePublicKey, program]);

    const joinGame = async () => {
        if (!program || !gamePublicKey || !provider?.wallet?.publicKey) return;
        try {
            await (program.methods as any)
                .joinGame()
                .accounts({ game: gamePublicKey, playerTwo: provider.wallet.publicKey })
                .rpc();
        } catch (error) { console.error("Error joining game:", error); }
    };

    const makeMove = async (moveUci: string) => {
        if (!program || !gamePublicKey || !provider?.wallet?.publicKey) return;
        try {
            await program.methods
                .makeMove(moveUci)
                .accounts({ game: gamePublicKey, player: provider.wallet.publicKey })
                .rpc();
        } catch (error) { console.error("Error making move:", error); }
    };

    const onPieceDrop = (sourceSquare: string, targetSquare: string) => {
        makeMove(`${sourceSquare}${targetSquare}`);
        return true;
    };

    const playerRole = useMemo(() => {
        if (!publicKey || !gameAccount) return "spectator";
        if (publicKey.equals(gameAccount.players[0])) return "player1";
        if (publicKey.equals(gameAccount.players[1])) return "player2";
        return "spectator";
    }, [publicKey, gameAccount]);

    if (!gamePublicKey) return <div>Invalid Game ID in URL.</div>;

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-900">
            <div className="absolute top-4 right-4"><WalletMultiButtonDynamic /></div>
            <h1 className="text-5xl font-bold text-white mb-8">SolMate</h1>

            {!gameAccount ? (
                <div>Loading Game...</div>
            ) : (
                <div className="w-full max-w-[400px] flex flex-col items-center gap-4">
                    <div className="text-center bg-gray-800 p-3 rounded-lg w-full text-sm">
                        <p>Game State: <span className="font-bold text-cyan-400">{Object.keys(gameAccount.state)[0]}</span></p>
                        <p>Turn: <span className="font-bold text-green-400">{gameAccount.turn === 1 ? 'White' : 'Black'}</span></p>
                    </div>

                    {gameAccount.state.hasOwnProperty('pending') && playerRole === 'player2' && (
                        <button onClick={joinGame} className="w-full py-2 px-4 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-600 transition-colors">
                            Join Game
                        </button>
                    )}

                    <ChessboardDynamic
                        id="SolMateChessboard"
                        position={gameAccount.board}
                        onPieceDrop={onPieceDrop}
                        isDraggablePiece={({ piece }) => {
                            if (gameAccount.state.hasOwnProperty('active') || gameAccount.state.hasOwnProperty('check')) {
                                const isWhiteTurn = gameAccount.turn === 1;
                                if (playerRole === 'player1' && isWhiteTurn && piece.startsWith('w')) return true;
                                if (playerRole === 'player2' && !isWhiteTurn && piece.startsWith('b')) return true;
                            }
                            return false;
                        }}
                    />
                </div>
            )}
        </main>
    );
}