import React, { useState, useEffect, useRef } from 'react';

const QTEBar = ({ onHit, isActive }) => {
    const [needlePos, setNeedlePos] = useState(0);
    const [direction, setDirection] = useState(1);
    const reqRef = useRef();

    useEffect(() => {
        if (!isActive) return;

        const animate = () => {
            setNeedlePos(prev => {
                let next = prev + (1.5 * direction);
                if (next >= 100) { setDirection(-1); return 100; }
                if (next <= 0) { setDirection(1); return 0; }
                return next;
            });
            reqRef.current = requestAnimationFrame(animate);
        };
        reqRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(reqRef.current);
    }, [isActive, direction]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isActive && e.code === 'Space') calculateHit();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, needlePos]);

    const calculateHit = () => {
        if (!isActive) return;
        let type = 'MISS';
        let multiplier = 0;
        if (needlePos >= 45 && needlePos <= 55) {
            type = 'CRITICAL'; multiplier = 1.5;
        } else if (needlePos >= 30 && needlePos <= 70) {
            type = 'NORMAL'; multiplier = 1.0;
        }
        onHit({ type, multiplier });
    };

    if (!isActive) return null;

    return (
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-64 h-8 bg-gray-800 border-2 border-white rounded-full overflow-hidden shadow-2xl z-50">
            <div className="absolute inset-0 bg-red-900/50"></div>
            <div className="absolute left-[30%] right-[30%] top-0 bottom-0 bg-yellow-600"></div>
            <div className="absolute left-[45%] right-[45%] top-0 bottom-0 bg-green-500 animate-pulse"></div>
            <div className="absolute top-0 bottom-0 w-2 bg-white shadow-[0_0_10px_white]" style={{ left: `${needlePos}%` }}></div>
            <div className="absolute -top-8 w-full text-center text-white text-xs font-bold animate-bounce tracking-widest bg-black/50 rounded px-2">¡ESPACIO AHORA!</div>
        </div>
    );
};

export default QTEBar;