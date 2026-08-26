import React from 'react';
import { Type, Check, Layers, MoveVertical } from 'lucide-react';
import { overlayStyles, type OverlayStyleId, type OverlayPosition } from '../assets/assets';

interface OverlayStyleSelectorProps {
    textOverlay: boolean;
    onToggleOverlay: (enabled: boolean) => void;
    selectedStyle: OverlayStyleId;
    onStyleChange: (style: OverlayStyleId) => void;
    position: OverlayPosition;
    onPositionChange: (pos: OverlayPosition) => void;
    customText: string;
    onCustomTextChange: (text: string) => void;
}

const OverlayStyleSelector: React.FC<OverlayStyleSelectorProps> = ({
    textOverlay,
    onToggleOverlay,
    selectedStyle,
    onStyleChange,
    position,
    onPositionChange,
    customText,
    onCustomTextChange,
}) => {

    const positionOptions: { id: OverlayPosition; label: string }[] = [
        { id: 'top', label: 'Top' },
        { id: 'center', label: 'Center' },
        { id: 'bottom', label: 'Bottom' },
    ];

    const currentStyleObj = overlayStyles.find((s) => s.id === selectedStyle) || overlayStyles[0];

    return (
        <div className='space-y-4 rounded-xl border border-white/12 bg-black/30 p-4 shadow-lg'>
            <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2.5'>
                    <div className='flex size-8 items-center justify-center rounded-lg bg-pink-500/20 text-pink-400'>
                        <Type className='size-4' />
                    </div>
                    <div>
                        <h3 className='text-sm font-semibold text-zinc-100'>Influencer Text Overlay</h3>
                        <p className='text-xs text-zinc-400'>Add viral typography to your thumbnail</p>
                    </div>
                </div>

                <label className='relative inline-flex cursor-pointer items-center'>
                    <input
                        type='checkbox'
                        checked={textOverlay}
                        onChange={(e) => onToggleOverlay(e.target.checked)}
                        className='peer sr-only'
                    />
                    <div className="peer h-6 w-11 rounded-full bg-zinc-700 after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-pink-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none rtl:peer-checked:after:-translate-x-full"></div>
                </label>
            </div>

            {textOverlay && (
                <div className='space-y-4 pt-2 border-t border-white/10'>
                    {/* CUSTOM OVERLAY TEXT OVERRIDE */}
                    <div className='space-y-1.5'>
                        <label className='block text-xs font-medium text-zinc-300'>
                            Custom Overlay Text <span className='text-zinc-500'>(Optional - defaults to video title)</span>
                        </label>
                        <input
                            type='text'
                            value={customText}
                            onChange={(e) => onCustomTextChange(e.target.value)}
                            placeholder='e.g. 100K IN 10 DAYS!'
                            maxLength={60}
                            className='w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-pink-500'
                        />
                    </div>

                    {/* OVERLAY POSITION */}
                    <div className='space-y-1.5'>
                        <label className='flex items-center gap-1.5 text-xs font-medium text-zinc-300'>
                            <MoveVertical className='size-3.5 text-pink-400' />
                            Text Position
                        </label>
                        <div className='grid grid-cols-3 gap-2'>
                            {positionOptions.map((pos) => (
                                <button
                                    key={pos.id}
                                    type='button'
                                    onClick={() => onPositionChange(pos.id)}
                                    className={`rounded-lg py-1.5 text-xs font-medium border transition-all ${
                                        position === pos.id
                                            ? 'border-pink-500 bg-pink-500/20 text-pink-300 shadow'
                                            : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10'
                                    }`}
                                >
                                    {pos.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* OVERLAY STYLE PRESETS */}
                    <div className='space-y-2'>
                        <label className='flex items-center justify-between text-xs font-medium text-zinc-300'>
                            <span className='flex items-center gap-1.5'>
                                <Layers className='size-3.5 text-pink-400' />
                                Influencer Style Preset
                            </span>
                            <span className='text-[10px] font-semibold text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20'>
                                {currentStyleObj.tag}
                            </span>
                        </label>

                        <div className='grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1 scrollbar-thin'>
                            {overlayStyles.map((item) => {
                                const isSelected = selectedStyle === item.id;
                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => onStyleChange(item.id)}
                                        className={`group relative cursor-pointer rounded-xl border p-2.5 transition-all ${
                                            isSelected
                                                ? 'border-pink-500 bg-gradient-to-br from-pink-500/20 to-purple-600/20 shadow-md ring-1 ring-pink-500'
                                                : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                                        }`}
                                    >
                                        <div className='flex items-center justify-between mb-1'>
                                            <span className='text-xs font-bold text-zinc-100 group-hover:text-pink-300'>
                                                {item.name}
                                            </span>
                                            {isSelected && (
                                                <div className='flex size-4 items-center justify-center rounded-full bg-pink-500 text-white'>
                                                    <Check className='size-2.5' />
                                                </div>
                                            )}
                                        </div>

                                        <p className='text-[10px] leading-tight text-zinc-400 line-clamp-2'>
                                            {item.description}
                                        </p>

                                        {/* Sample Visual Text Preview Badge */}
                                        <div className='mt-2 overflow-hidden rounded bg-black/40 p-1 text-center'>
                                            <span className={`text-[9px] font-black uppercase tracking-wider bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent`}>
                                                VIRAL TEXT
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OverlayStyleSelector;
