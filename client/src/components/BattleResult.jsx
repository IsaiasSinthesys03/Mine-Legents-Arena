import React from 'react';
import { Trophy, Skull } from 'lucide-react';

const BattleResult = ({ result, onExit }) => {
    if (!result) return null;

    return (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="text-center space-y-6">
                {result === 'WIN' ? (
                    <>
                        <Trophy size={120} className="text-yellow-400 mx-auto animate-bounce" />
                        <h2 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">¡VICTORIA!</h2>
                    </>
                ) : (
                    <>
                        <Skull size={120} className="text-gray-500 mx-auto animate-pulse" />
                        <h2 className="text-6xl font-black text-gray-600">DERROTA</h2>
                    </>
                )}
                <button onClick={onExit} className="mt-8 px-8 py-3 bg-white text-black font-bold text-xl rounded hover:scale-105 transition-transform">VOLVER AL MENÚ</button>
            </div>
        </div>
    );
};

export default BattleResult;