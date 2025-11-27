import React, { useState } from 'react';
import { Activity, Upload, Save, Trophy, Shield, User, Play, CheckCircle2, Trash2, Heart, Sword, Eye, X } from 'lucide-react';
import SkinViewer from './SkinViewer';
import StatSlider from './StatSlider';

const ForgeView = ({
    formData, setFormData, handleFileUpload, handleCreate, loading,
    heroes, selectedHeroId, setSelectedHeroId, handleDelete, startBattle, playSound
}) => {
    const [viewingHero, setViewingHero] = useState(null);
    const [viewingAnimation, setViewingAnimation] = useState('idle');
    const remainingPoints = 150 - (formData.hp_max + formData.attack + formData.defense);

    return (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 font-minecraft">
            {/* MODAL DE VISUALIZACIÓN 3D */}
            {viewingHero && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setViewingHero(null)}>
                    <div className="bg-[#c6c6c6] p-2 border-4 border-[#555] shadow-2xl max-w-lg w-full relative" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center bg-[#a0a0a0] p-2 border-b-4 border-[#555] mb-2">
                            <h3 className="text-xl text-[#3f3f3f] font-bold truncate">{viewingHero.name}</h3>
                            <button
                                onClick={() => setViewingHero(null)}
                                className="bg-[#aa0000] text-white p-1 border-2 border-[#550000] hover:bg-[#ff5555] active:translate-y-1"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="bg-[#1a1a1a] h-[400px] border-4 border-[#555] relative overflow-hidden shadow-[inset_4px_4px_0_#000] mb-2">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
                            <SkinViewer skinUrl={viewingHero.skin_url} zoom={1.2} offsetY={-40} action={viewingAnimation} />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {['idle', 'walk', 'run'].map(anim => (
                                <button
                                    key={anim}
                                    onClick={() => setViewingAnimation(anim)}
                                    className={`mc-button py-2 font-bold uppercase text-lg ${viewingAnimation === anim ? 'bg-[#55ff55] text-[#004400] border-[#00aa00] shadow-[inset_2px_2px_0_rgba(255,255,255,0.5)]' : ''}`}
                                >
                                    {anim === 'idle' ? 'Quieto' : anim === 'walk' ? 'Caminar' : 'Correr'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* CREADOR */}
            <div className="lg:col-span-5 mc-panel flex flex-col">
                <div className="p-4 border-b-4 border-[#555] bg-[#c6c6c6] flex justify-between items-center">
                    <h2 className="font-bold flex items-center gap-2 text-2xl text-[#3f3f3f] drop-shadow-sm"><Activity size={24} /> LA FORJA</h2>
                    <span className={`px-3 py-1 text-xl font-bold border-2 border-[#555] ${remainingPoints < 0 ? 'bg-[#aa0000] text-white' : 'bg-[#55ff55] text-[#004400]'}`}>
                        PUNTOS: {remainingPoints}
                    </span>
                </div>

                <form onSubmit={handleCreate} className="p-6 space-y-6 flex-1 bg-[#c6c6c6]">
                    <div>
                        <label className="text-lg text-[#3f3f3f] font-bold uppercase mb-2 block">Nombre del Héroe</label>
                        <input
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-[#000] border-2 border-[#fff] shadow-[inset_2px_2px_0_#555] p-3 text-white font-minecraft text-xl outline-none focus:border-[#ffff55]"
                            placeholder="Ej: Steve Guerrero"
                            required
                        />
                    </div>

                    <div className="h-80 bg-[#1a1a1a] border-4 border-[#555] relative overflow-hidden group shadow-[inset_4px_4px_0_#000]">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
                        <SkinViewer skinUrl={formData.skin_url} zoom={1.3} offsetY={-30} />
                        <div className="absolute bottom-3 left-3 right-3">
                            <input type="file" accept="image/png" onChange={handleFileUpload} className="hidden" id="skin-upload" />
                            <label htmlFor="skin-upload" className="mc-button w-full py-3 px-4 text-xl font-bold flex items-center justify-center gap-2 shadow-lg">
                                <Upload size={20} /> SUBIR SKIN
                            </label>
                        </div>
                    </div>

                    <div className="bg-[#b0b0b0] p-4 border-2 border-[#fff] border-r-[#555] border-b-[#555] space-y-2 shadow-[inset_2px_2px_0_#888]">
                        <StatSlider icon={Heart} label="Vitalidad" value={formData.hp_max} max={100} onChange={v => setFormData({ ...formData, hp_max: v })} colorClass="text-[#00aa00]" />
                        <StatSlider icon={Sword} label="Fuerza" value={formData.attack} max={100} onChange={v => setFormData({ ...formData, attack: v })} colorClass="text-[#aa0000]" />
                        <StatSlider icon={Shield} label="Defensa" value={formData.defense} max={100} onChange={v => setFormData({ ...formData, defense: v })} colorClass="text-[#0000aa]" />
                    </div>

                    <button disabled={remainingPoints < 0 || loading} className="mc-button w-full py-4 text-2xl font-bold flex justify-center items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                        <Save size={24} /> {loading ? 'Creando...' : 'INVOCAR HÉROE'}
                    </button>
                </form>
            </div>

            {/* LISTA */}
            <div className="lg:col-span-7">
                <div className="flex justify-between items-center mb-6 mc-panel p-4">
                    <h2 className="text-2xl font-bold flex items-center gap-2 text-[#3f3f3f]"><Trophy size={24} className="text-[#ffaa00]" /> HÉROES</h2>
                    {selectedHeroId ? (
                        <div className="flex items-center gap-2 bg-[#00aa00] border-2 border-[#004400] px-4 py-2 text-white text-lg font-bold shadow-[inset_2px_2px_0_rgba(0,0,0,0.2)]">
                            <User size={20} /> JUGANDO: {heroes.find(h => h.id === selectedHeroId)?.name}
                            <button onClick={() => { setSelectedHeroId(null); playSound('click'); }} className="ml-3 hover:text-[#ffff55] font-black">✕</button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 bg-[#ffaa00] border-2 border-[#aa5500] px-4 py-2 text-[#552200] text-lg font-bold animate-pulse shadow-[inset_2px_2px_0_rgba(255,255,255,0.4)]">
                            ¡ELIGE PERSONAJE!
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                    {heroes.map(hero => {
                        const isSelected = selectedHeroId === hero.id;
                        return (
                            <div key={hero.id} className={`mc-panel p-4 relative overflow-hidden transition-transform hover:scale-[1.01] ${isSelected ? 'border-4 border-[#55ff55]' : ''}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-16 h-16 bg-[#000] border-2 border-[#fff] overflow-hidden shadow-[inset_2px_2px_0_#000] relative">
                                            {/* Capa Base (Cara) */}
                                            <img
                                                src={hero.skin_url}
                                                className="absolute max-w-none"
                                                style={{
                                                    width: '512px', // 64px * 8
                                                    imageRendering: 'pixelated',
                                                    transform: 'translate(-64px, -64px)' // Offset to (8,8) * 8
                                                }}
                                            />
                                            {/* Capa Overlay (Sombrero/Pelo) */}
                                            <img
                                                src={hero.skin_url}
                                                className="absolute max-w-none z-10"
                                                style={{
                                                    width: '512px',
                                                    imageRendering: 'pixelated',
                                                    transform: 'translate(-320px, -64px)' // Offset to (40,8) * 8
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#3f3f3f] text-xl drop-shadow-sm">{hero.name}</h3>
                                            <div className="flex items-center gap-1 text-lg text-[#ffaa00] font-bold drop-shadow-sm"><Trophy size={14} /> {hero.wins} Wins</div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setViewingHero(hero); setViewingAnimation('idle'); }} className="text-[#555] hover:text-[#00aa00] transition-colors" title="Ver Modelo 3D">
                                            <Eye size={24} />
                                        </button>
                                        <button onClick={(e) => handleDelete(e, hero.id)} className="text-[#555] hover:text-[#aa0000] transition-colors" title="Eliminar">
                                            <Trash2 size={24} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 mb-4 bg-[#8b8b8b] p-2 border-2 border-[#555] text-center text-lg shadow-[inset_2px_2px_0_#555]">
                                    <div><div className="font-bold drop-shadow-sm">HP</div><div className="text-[#00aa00] font-bold drop-shadow-sm">{hero.hp_max}</div></div>
                                    <div className="border-l-2 border-[#555]"><div>ATK</div><div className="text-[#aa0000] font-bold drop-shadow-sm">{hero.attack}</div></div>
                                    <div className="border-l-2 border-[#555]"><div>DEF</div><div className="text-[#0000aa] font-bold drop-shadow-sm">{hero.defense}</div></div>
                                </div>

                                {!selectedHeroId ? (
                                    <button onClick={() => { setSelectedHeroId(hero.id); playSound('click'); }} className="mc-button w-full py-2 text-lg font-bold flex justify-center gap-2"><User size={18} /> ELEGIR ESTE</button>
                                ) : isSelected ? (
                                    <button disabled className="w-full bg-[#55ff55] border-2 border-[#00aa00] text-[#004400] py-2 font-bold text-lg flex justify-center gap-2 cursor-default shadow-[inset_2px_2px_0_rgba(255,255,255,0.5)]"><CheckCircle2 size={18} /> SELECCIONADO</button>
                                ) : (
                                    <button onClick={() => startBattle(hero)} className="mc-button w-full py-2 text-lg font-bold flex justify-center gap-2 text-[#aa0000] hover:bg-[#ffcccc]"><Play size={18} /> DESAFIAR</button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ForgeView;