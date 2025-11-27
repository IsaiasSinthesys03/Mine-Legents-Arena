import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import ForgeView from './components/ForgeView';
import ArenaView from './components/ArenaView';

const CONFIG = {
  API_URL: 'http://localhost:3000/api/heroes'
};

const playSound = (type) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;

  if (type === 'hit') {
    osc.type = 'square'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(40, now + 0.1); gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1); osc.start(now); osc.stop(now + 0.1);
  } else if (type === 'win') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(440, now); osc.frequency.setValueAtTime(554, now + 0.1); osc.frequency.setValueAtTime(659, now + 0.2); gain.gain.setValueAtTime(0.2, now); gain.gain.linearRampToValueAtTime(0, now + 0.6); osc.start(now); osc.stop(now + 0.6);
  } else if (type === 'loss') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(150, now); osc.frequency.linearRampToValueAtTime(50, now + 0.5); gain.gain.setValueAtTime(0.2, now); osc.start(now); osc.stop(now + 0.5);
  } else if (type === 'click') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(800, now); gain.gain.setValueAtTime(0.05, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05); osc.start(now); osc.stop(now + 0.05);
  }
};

export default function App() {
  const [view, setView] = useState('FORGE');
  const [heroes, setHeroes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedHeroId, setSelectedHeroId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    skin_url: 'https://raw.githubusercontent.com/minecraft-textures/textures/main/entity/steve.png',
    hp_max: 50, attack: 50, defense: 50, lore: ''
  });

  const [combat, setCombat] = useState(null);
  const [battleResult, setBattleResult] = useState(null);
  const [animState, setAnimState] = useState({ player: 'idle', enemy: 'idle' });

  useEffect(() => { fetchHeroes(); }, []);

  // GAME LOOP
  useEffect(() => {
    if (!combat || battleResult) return;
    if (combat.enemy.currentHp === 0) { const t = setTimeout(handleVictory, 1000); return () => clearTimeout(t); }
    if (combat.player.currentHp === 0) { const t = setTimeout(handleDefeat, 1000); return () => clearTimeout(t); }
    if (combat.turn === 'ENEMY') { const t = setTimeout(enemyTurn, 1500); return () => clearTimeout(t); }
  }, [combat, battleResult]);

  const fetchHeroes = async () => {
    setLoading(true);
    try {
      const res = await fetch(CONFIG.API_URL);
      const data = await res.json();
      setHeroes(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm("¿Eliminar héroe?")) return;
    try {
      await fetch(`${CONFIG.API_URL}/${id}`, { method: 'DELETE' });
      setHeroes(prev => prev.filter(h => h.id !== id));
      if (selectedHeroId === id) setSelectedHeroId(null);
      playSound('click');
    } catch (err) { alert(err.message); }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, skin_url: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if ((formData.hp_max + formData.attack + formData.defense) > 150) return;
    try {
      await fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
      await fetchHeroes();
      setFormData(prev => ({ ...prev, name: '', lore: '', skin_url: 'https://raw.githubusercontent.com/minecraft-textures/textures/main/entity/steve.png' }));
      playSound('win');
      alert("Héroe Invocado!");
    } catch (err) { alert(err.message); }
  };

  const startBattle = (enemy) => {
    const player = heroes.find(h => h.id === selectedHeroId);
    if (!player) return alert("¡Selecciona TU personaje primero!");
    if (player.id === enemy.id) return alert("No puedes pelear contra ti mismo.");

    setCombat({
      player: { ...player, currentHp: player.hp_max },
      enemy: { ...enemy, currentHp: enemy.hp_max, healsLeft: 3 },
      logs: [`¡Batalla iniciada!`],
      turn: 'PLAYER', activeQTE: false, healsLeft: 3
    });
    setBattleResult(null);
    playSound('click');
    setView('ARENA');
  };

  // --- LOGICA DE BATALLA ---
  const triggerAnimation = (who, type) => {
    setAnimState(prev => ({ ...prev, [who]: type }));
    if (type === 'attack') {
      const target = who === 'player' ? 'enemy' : 'player';
      setTimeout(() => {
        setAnimState(prev => ({ ...prev, [target]: 'damage' }));
        playSound('hit');
      }, 300);
    }
    setTimeout(() => setAnimState({ player: 'idle', enemy: 'idle' }), 800);
  };

  const handleVictory = async () => {
    if (battleResult) return;
    setBattleResult('WIN');
    playSound('win');
    try {
      await fetch(`${CONFIG.API_URL}/${combat.player.id}/win`, { method: 'PUT' });
      setHeroes(prev => prev.map(h => h.id === combat.player.id ? { ...h, wins: h.wins + 1 } : h));
    } catch (err) { console.error(err); }
  };

  const handleDefeat = () => { if (!battleResult) { setBattleResult('LOSS'); playSound('loss'); } };

  const handleAttackInit = () => { playSound('click'); setCombat(prev => ({ ...prev, activeQTE: true })); };

  const handleHeal = () => {
    playSound('click');
    triggerAnimation('player', 'eat');
    setCombat(prev => {
      const healAmount = Math.floor(prev.player.hp_max * 0.3);
      return {
        ...prev,
        player: { ...prev.player, currentHp: Math.min(prev.player.hp_max, prev.player.currentHp + healAmount) },
        healsLeft: prev.healsLeft - 1,
        logs: [`Te curas ${healAmount} HP.`, ...prev.logs].slice(0, 5),
        turn: 'ENEMY'
      };
    });
  };

  const resolvePlayerAttack = ({ type, multiplier }) => {
    triggerAnimation('player', 'attack');
    setCombat(prev => {
      const dmgRaw = prev.player.attack * multiplier;
      const mitigation = prev.enemy.defense * 0.5;
      const finalDmg = Math.max(1, Math.floor(dmgRaw - mitigation));
      const newEnemyHp = Math.max(0, prev.enemy.currentHp - finalDmg);
      return {
        ...prev,
        activeQTE: false,
        enemy: { ...prev.enemy, currentHp: newEnemyHp },
        logs: [`Atacas (${type}): ${finalDmg} daño!`, ...prev.logs].slice(0, 5),
        turn: newEnemyHp === 0 ? 'PLAYER' : 'ENEMY'
      };
    });
  };

  const enemyTurn = () => {
    triggerAnimation('enemy', 'attack');
    setCombat(prev => {
      if (!prev) return null;
      const needsHeal = prev.enemy.currentHp < (prev.enemy.hp_max * 0.3);
      const canHeal = prev.enemy.healsLeft > 0;
      const willHeal = needsHeal && canHeal && Math.random() > 0.3;

      if (willHeal) {
        const healAmount = Math.floor(prev.enemy.hp_max * 0.3);
        playSound('click');
        return {
          ...prev,
          enemy: { ...prev.enemy, currentHp: Math.min(prev.enemy.hp_max, prev.enemy.currentHp + healAmount), healsLeft: prev.enemy.healsLeft - 1 },
          logs: [`Enemigo se cura ${healAmount} HP.`, ...prev.logs].slice(0, 5),
          turn: 'PLAYER'
        };
      } else {
        const dmgRaw = prev.enemy.attack * (Math.random() > 0.9 ? 1.5 : 1.0);
        const mitigation = prev.player.defense * 0.5;
        const finalDmg = Math.max(1, Math.floor(dmgRaw - mitigation));
        return {
          ...prev,
          player: { ...prev.player, currentHp: Math.max(0, prev.player.currentHp - finalDmg) },
          logs: [`Enemigo golpea: ${finalDmg} daño.`, ...prev.logs].slice(0, 5),
          turn: 'PLAYER'
        };
      }
    });
  };

  if (view === 'ARENA') {
    return <ArenaView
      combat={combat}
      animState={animState}
      handleAttackInit={handleAttackInit}
      handleHeal={handleHeal}
      resolvePlayerAttack={resolvePlayerAttack}
      battleResult={battleResult}
      setView={setView}
      fetchHeroes={fetchHeroes}
      playSound={playSound}
    />;
  }

  return (
    <div className="min-h-screen bg-[#111] text-white p-4 lg:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-8 border-b border-gray-800 pb-6">
        <h1 className="text-3xl font-black flex items-center gap-3 tracking-tighter"><Shield className="text-blue-500" /> MINE-LEGENDS</h1>
        <div className="text-xs font-mono text-gray-500 flex items-center gap-2 bg-gray-900 px-3 py-1 rounded-full border border-gray-800">SERVER ONLINE</div>
      </header>
      <ForgeView
        formData={formData} setFormData={setFormData} handleFileUpload={handleFileUpload} handleCreate={handleCreate} loading={loading}
        heroes={heroes} selectedHeroId={selectedHeroId} setSelectedHeroId={setSelectedHeroId} handleDelete={handleDelete} startBattle={startBattle} playSound={playSound}
      />
    </div>
  );
}