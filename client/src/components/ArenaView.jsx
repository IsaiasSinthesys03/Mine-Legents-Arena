import React from 'react';
import { Sword, Heart, Activity, RotateCcw } from 'lucide-react';
import SkinViewer from './SkinViewer';
import QTEBar from './QTEBar';
import BattleResult from './BattleResult';

const ArenaView = ({ combat, animState, handleAttackInit, handleHeal, resolvePlayerAttack, battleResult, setView, fetchHeroes, playSound }) => {
    if (!combat) return null;

    return (
        <div className="min-h-screen bg-[#121212] text-white p-4 flex flex-col items-center justify-center relative overflow-hidden select-none font-minecraft">
            {/* Fondo pixelado o patrón simple */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>

            <BattleResult result={battleResult} onExit={() => { setView('FORGE'); fetchHeroes(); playSound('click'); }} />

            {/* ESCENARIO */}
            <div className="w-full max-w-6xl flex justify-between items-end h-[70vh] relative z-10 pb-4">
                {/* JUGADOR */}
                <div className="w-1/3 h-full flex flex-col items-center justify-start relative pt-10">
                    <div className="w-[600px] h-[600px] relative transition-transform duration-300">

                        {/* Panel de Nombre y Vida (Arriba) */}
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-80 text-center mc-panel p-2 z-20">
                            <div className="text-2xl text-[#3f3f3f] drop-shadow-sm tracking-wide mb-1">{combat.player.name}</div>
                            <div className="w-full mc-bar-bg h-6 relative">
                                <div
                                    className="bg-[#ff0000] h-full transition-all duration-0 border-r-2 border-[#5e0000]"
                                    style={{ width: `${(combat.player.currentHp / combat.player.hp_max) * 100}%`, boxShadow: 'inset 0 2px 0 #ff6666' }}
                                ></div>
                                <div className="absolute inset-0 flex items-center justify-center text-sm text-white drop-shadow-md z-10">
                                    {combat.player.currentHp} / {combat.player.hp_max}
                                </div>
                            </div>
                        </div>

                        {/* Contenedor Skin (Abajo y Centrado) */}
                        <div className="w-full h-full absolute top-[50px] left-0 flex items-center justify-center">
                            <SkinViewer
                                skinUrl={combat.player.skin_url}
                                action={animState.player}
                                zoom={3.0}
                                offsetY={-60}
                            />
                        </div>
                    </div>
                </div>

                {/* LOGS - Estilo Chat de Minecraft */}
                <div className="w-1/3 h-full flex flex-col justify-start pt-10 items-center">
                    <div className="text-8xl text-[#e94560] italic tracking-widest mb-8 drop-shadow-[4px_4px_0_#000]">VS</div>
                    <div className="w-full bg-[#000000]/50 p-2 rounded-none text-lg h-48 overflow-hidden border-2 border-white/20 flex flex-col-reverse font-minecraft leading-tight">
                        {combat.logs.map((l, i) => (
                            <div key={i} className={`mb-1 ${i === 0 ? 'text-yellow-400' : 'text-gray-400'}`}>
                                {i === 0 && <span className="mr-1">{'>'}</span>} {l}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ENEMIGO */}
                <div className="w-1/3 h-full flex flex-col items-center justify-start relative pt-10">
                    <div className="w-[600px] h-[600px] relative">

                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-80 text-center mc-panel p-2 z-20">
                            <div className="text-2xl text-[#3f3f3f] drop-shadow-sm tracking-wide mb-1">{combat.enemy.name}</div>
                            <div className="w-full mc-bar-bg h-6 relative">
                                <div
                                    className="bg-[#ff0000] h-full transition-all duration-0 border-r-2 border-[#5e0000]"
                                    style={{ width: `${(combat.enemy.currentHp / combat.enemy.hp_max) * 100}%`, boxShadow: 'inset 0 2px 0 #ff6666' }}
                                ></div>
                                <div className="absolute inset-0 flex items-center justify-center text-sm text-white drop-shadow-md z-10">
                                    {combat.enemy.currentHp}
                                </div>
                            </div>
                        </div>

                        {/* Contenedor Skin (Abajo y Centrado) */}
                        <div className="w-full h-full absolute top-[50px] left-0 flex items-center justify-center">
                            <SkinViewer
                                skinUrl={combat.enemy.skin_url}
                                action={animState.enemy}
                                zoom={3.0}
                                offsetY={-60}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* CONTROLES - Estilo Hotbar */}
            <div className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t-4 border-[#555] z-20 flex justify-center gap-4 py-6">
                {combat.turn === 'PLAYER' && !combat.activeQTE && !battleResult ? (
                    <>
                        <button onClick={handleAttackInit} className="mc-button px-8 py-2 text-2xl flex items-center gap-3 active:translate-y-1">
                            <Sword size={24} /> <span>ATACAR</span>
                        </button>
                        <button onClick={handleHeal} disabled={combat.healsLeft <= 0} className="mc-button px-8 py-2 text-2xl flex items-center gap-3 active:translate-y-1">
                            <Heart size={24} className={combat.healsLeft > 0 ? "text-red-600" : "text-gray-500"} />
                            <div className="flex flex-col items-start leading-none">
                                <span>COMER</span>
                                <span className="text-sm opacity-60">x{combat.healsLeft}</span>
                            </div>
                        </button>
                    </>
                ) : (
                    !battleResult && (
                        <div className="text-gray-400 text-2xl flex items-center gap-3 bg-[#000]/50 px-8 py-2 border-2 border-gray-700">
                            {combat.activeQTE ? <Activity className="animate-spin text-yellow-500" /> : <RotateCcw className="animate-spin text-blue-500" />}
                            {combat.activeQTE ? <span className="text-yellow-400">¡PREPÁRATE!</span> : 'ESPERANDO...'}
                        </div>
                    )
                )}
            </div>
            <QTEBar isActive={combat.activeQTE} onHit={resolvePlayerAttack} />
        </div>
    );
};

export default ArenaView;