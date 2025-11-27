import React from 'react';

const StatSlider = ({ icon: Icon, label, value, max, onChange, colorClass }) => (
    <div className="mb-4">
        <div className="flex justify-between items-center mb-1 font-minecraft">
            <div className="flex items-center gap-2 text-[#3f3f3f]">
                <Icon size={16} />
                <span className="text-lg uppercase tracking-wide">{label}</span>
            </div>
            <span className={`text-lg ${colorClass} drop-shadow-sm`}>{value}</span>
        </div>

        {/* Custom Minecraft Slider Track */}
        <div className="relative w-full h-6 bg-[#8b8b8b] border-2 border-[#373737] shadow-[inset_2px_2px_0_#555]">
            {/* Filled Part */}
            <div
                className="absolute top-0 left-0 h-full bg-[#c6c6c6] border-r-2 border-[#373737]"
                style={{ width: `${(value / max) * 100}%` }}
            ></div>

            {/* Invisible Input for Interaction */}
            <input
                type="range"
                min="1"
                max="100"
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />

            {/* Slider Thumb Visual (Optional, or just rely on the bar fill) */}
            <div
                className="absolute top-0 h-full w-2 bg-[#ffffff] border-2 border-[#000] pointer-events-none"
                style={{ left: `calc(${(value / max) * 100}% - 4px)` }}
            ></div>
        </div>
    </div>
);

export default StatSlider;