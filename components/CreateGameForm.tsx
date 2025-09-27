// components/CreateGameForm.tsx
'use client';
import { useState } from 'react';

// Define the props interface for type safety
interface CreateGameFormProps {
    onCreate: (opponent: string, stake: number) => void;
}

export const CreateGameForm: React.FC<CreateGameFormProps> = ({ onCreate }) => {
    const [opponent, setOpponent] = useState('');
    const [stake, setStake] = useState(0.1); // Default stake of 0.1 SOL

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault(); // Prevent default form submission
        if (!opponent || stake <= 0) {
            alert('Please provide a valid opponent address and stake amount.');
            return;
        }
        onCreate(opponent, stake);
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-md mt-8 flex flex-col gap-4 bg-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl font-bold text-white text-center">Create a New Game</h2>
            <div>
                <label htmlFor="opponent" className="block text-sm font-medium text-gray-300">
                    Opponent's Address
                </label>
                <input
                    id="opponent"
                    type="text"
                    value={opponent}
                    onChange={(e) => setOpponent(e.target.value)}
                    placeholder="Enter opponent's Solana address"
                    className="mt-1 w-full p-2 rounded-md bg-gray-700 border border-gray-600 text-white"
                    required
                />
            </div>
            <div>
                <label htmlFor="stake" className="block text-sm font-medium text-gray-300">
                    Stake Amount (SOL)
                </label>
                <input
                    id="stake"
                    type="number"
                    value={stake}
                    onChange={(e) => setStake(parseFloat(e.target.value))}
                    step="0.1"
                    min="0"
                    className="mt-1 w-full p-2 rounded-md bg-gray-700 border border-gray-600 text-white"
                    required
                />
            </div>
            <button
                type="submit"
                className="w-full py-2 px-4 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
            >
                Create Game & Stake
            </button>
        </form>
    );
};