import { useEffect, useState } from 'react';
import { DownloadIcon, ImageIcon, Loader2Icon, Sparkles } from 'lucide-react';
import type { AspectRatio, IThumbnail, OverlayPosition, OverlayStyleId } from '../assets/assets';

interface PreviewPanelProps {
    thumbnail: IThumbnail | null;
    isLoading: boolean;
    aspectRatio: AspectRatio;
    textOverlayOverride?: boolean;
    overlayStyleOverride?: OverlayStyleId;
    overlayPositionOverride?: OverlayPosition;
    overlayTextOverride?: string;
}

const PreviewPanel = ({
    thumbnail,
    isLoading,
    aspectRatio,
    textOverlayOverride,
    overlayStyleOverride,
    overlayPositionOverride,
    overlayTextOverride,
}: PreviewPanelProps) => {
    const [renderedDataUrl, setRenderedDataUrl] = useState<string>('');

    const aspectClasses = {
        '16:9': 'aspect-video',
        '1:1': 'aspect-square',
        '9:16': 'aspect-[9/16]',
    } as Record<AspectRatio, string>;

    const effectiveTextOverlay = textOverlayOverride ?? thumbnail?.text_overlay ?? true;
    const effectiveStyle: OverlayStyleId = overlayStyleOverride || thumbnail?.overlay_style || 'mrbeast';
    const effectivePosition: OverlayPosition = overlayPositionOverride || thumbnail?.overlay_position || 'bottom';
    const effectiveText = (overlayTextOverride || thumbnail?.overlay_text_custom || thumbnail?.title || '').trim();

    useEffect(() => {
        if (!thumbnail?.image_url) {
            setRenderedDataUrl('');
            return;
        }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = thumbnail.image_url;

        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            let width = 1280;
            let height = 720;
            if (aspectRatio === '1:1') {
                width = 1024;
                height = 1024;
            } else if (aspectRatio === '9:16') {
                width = 720;
                height = 1280;
            }

            canvas.width = width;
            canvas.height = height;

            // 1. Draw base thumbnail image
            ctx.drawImage(img, 0, 0, width, height);

            // 2. Draw Influencer Overlay Text if enabled
            if (effectiveTextOverlay && effectiveText) {
                renderInfluencerOverlay(ctx, width, height, effectiveText, effectiveStyle, effectivePosition);
            }

            setRenderedDataUrl(canvas.toDataURL('image/png'));
        };
    }, [thumbnail?.image_url, effectiveTextOverlay, effectiveStyle, effectivePosition, effectiveText, aspectRatio]);

    const onDownload = () => {
        const downloadUrl = renderedDataUrl || thumbnail?.image_url;
        if (!downloadUrl) return;

        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `thumbnail_${thumbnail?._id || 'generated'}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    return (
        <div className='relative mx-auto w-full max-w-2xl'>
            <div className={`relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-zinc-950 ${aspectClasses[aspectRatio]}`}>
                {/* Loading state */}
                {isLoading && (
                    <div className='absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 backdrop-blur-sm z-20'>
                        <Loader2Icon className='size-10 animate-spin text-pink-500' />
                        <div className='text-center'>
                            <p className='text-base font-semibold text-zinc-100'>AI is generating your thumbnail…</p>
                            <p className='mt-1 text-xs text-zinc-400'>Creating viral visual aesthetics using Pollinations FLUX Engine</p>
                        </div>
                    </div>
                )}

                {/* Rendered Preview */}
                {!isLoading && (renderedDataUrl || thumbnail?.image_url) && (
                    <div className='group relative h-full w-full'>
                        <img
                            src={renderedDataUrl || thumbnail?.image_url}
                            alt={thumbnail?.title || 'Generated Thumbnail'}
                            className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]'
                        />

                        {/* Model badge */}
                        {thumbnail?.model_used && (
                            <div className='absolute top-3 left-3 rounded-full bg-black/60 backdrop-blur px-3 py-1 text-[11px] font-medium text-pink-300 border border-white/10 flex items-center gap-1.5'>
                                <Sparkles className='size-3 text-pink-400' />
                                {thumbnail.model_used}
                            </div>
                        )}

                        <div className='absolute inset-0 flex items-end justify-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100 backdrop-blur-[2px] p-6'>
                            <button
                                onClick={onDownload}
                                type='button'
                                className='flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-xl hover:from-pink-600 hover:to-purple-700 transition-transform active:scale-95 cursor-pointer'
                            >
                                <DownloadIcon className='size-4' />
                                Download HD Thumbnail
                            </button>
                        </div>
                    </div>
                )}

                {/* Empty state */}
                {!isLoading && !thumbnail?.image_url && !renderedDataUrl && (
                    <div className='absolute inset-0 m-3 flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-white/20 bg-black/30'>
                        <div className='flex size-20 items-center justify-center rounded-2xl bg-pink-500/10 text-pink-400 border border-pink-500/20'>
                            <ImageIcon className='size-10' />
                        </div>

                        <div className='px-4 text-center'>
                            <p className='text-base font-semibold text-zinc-200'>Create Your Viral Thumbnail</p>
                            <p className='mt-1 text-xs text-zinc-400'>Configure settings on the left and click Generate</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Canvas Influencer Overlay Rendering Helper
function renderInfluencerOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    text: string,
    style: OverlayStyleId,
    position: OverlayPosition
) {
    ctx.save();

    const upperText = text.toUpperCase();
    const words = upperText.split(' ');

    let baseY = height * 0.78;
    if (position === 'top') baseY = height * 0.22;
    if (position === 'center') baseY = height * 0.5;

    // Helper for wrapping text into max 2 lines
    const line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
    const line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    const lines = line2 ? [line1, line2] : [line1];

    if (style === 'mrbeast') {
        // MrBeast 3D Viral Style
        const fontSize = Math.floor(width * 0.075);
        ctx.font = `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = 'center';

        const lineGap = fontSize * 1.05;
        let startY = baseY - ((lines.length - 1) * lineGap) / 2;

        lines.forEach((line, idx) => {
            const y = startY + idx * lineGap;

            // 1. Heavy Black Drop Shadow
            ctx.fillStyle = '#000000';
            ctx.fillText(line, width / 2 + 8, y + 8);

            // 2. Thick Outer Black Stroke
            ctx.lineWidth = Math.floor(fontSize * 0.18);
            ctx.strokeStyle = '#000000';
            ctx.strokeText(line, width / 2, y);

            // 3. Bright Yellow & White Gradient Fill
            const grad = ctx.createLinearGradient(0, y - fontSize, 0, y);
            grad.addColorStop(0, '#FFF500');
            grad.addColorStop(0.6, '#FFC700');
            grad.addColorStop(1, '#FFFFFF');

            ctx.fillStyle = idx === 0 ? grad : '#FFFFFF';
            ctx.fillText(line, width / 2, y);
        });
    } else if (style === 'hormozi') {
        // Alex Hormozi Pill Highlight Style
        const fontSize = Math.floor(width * 0.058);
        ctx.font = `900 ${fontSize}px "Arial Black", Impact, sans-serif`;
        ctx.textAlign = 'center';

        const lineGap = fontSize * 1.3;
        let startY = baseY - ((lines.length - 1) * lineGap) / 2;

        lines.forEach((line, idx) => {
            const y = startY + idx * lineGap;
            const textWidth = ctx.measureText(line).width;
            const paddingX = fontSize * 0.6;
            const paddingY = fontSize * 0.3;
            const rectW = textWidth + paddingX * 2;
            const rectH = fontSize + paddingY * 0.8;
            const rectX = width / 2 - rectW / 2;
            const rectY = y - fontSize + paddingY * 0.2;

            // Draw Pill Badge Box
            const bgIsBlack = idx % 2 === 0;
            ctx.fillStyle = bgIsBlack ? 'rgba(0, 0, 0, 0.92)' : '#FFD700';
            drawRoundedRect(ctx, rectX, rectY, rectW, rectH, 12);

            // Draw Text inside Badge
            ctx.fillStyle = bgIsBlack ? '#FFD700' : '#000000';
            ctx.fillText(line, width / 2, y);
        });
    } else if (style === 'mkbhd') {
        // MKBHD Sleek Tech Frosted Glass Card
        const fontSize = Math.floor(width * 0.052);
        ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';

        const maxLineWidth = Math.max(...lines.map((l) => ctx.measureText(l).width));
        const cardW = maxLineWidth + fontSize * 1.5;
        const cardH = lines.length * fontSize * 1.25 + fontSize * 0.6;
        const cardX = width / 2 - cardW / 2;
        const cardY = baseY - cardH / 2;

        // Glass Card
        ctx.fillStyle = 'rgba(15, 15, 22, 0.82)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
        ctx.stroke();

        let startY = cardY + fontSize * 1.1;
        lines.forEach((line, idx) => {
            const y = startY + idx * fontSize * 1.2;
            ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#00E5FF';
            ctx.fillText(line, width / 2, y);
        });
    } else if (style === 'cyberpunk') {
        // Cyberpunk Neon Glow
        const fontSize = Math.floor(width * 0.065);
        ctx.font = `900 ${fontSize}px "Arial Black", sans-serif`;
        ctx.textAlign = 'center';

        const lineGap = fontSize * 1.15;
        let startY = baseY - ((lines.length - 1) * lineGap) / 2;

        lines.forEach((line, idx) => {
            const y = startY + idx * lineGap;

            // Glow Effect
            ctx.shadowColor = idx === 0 ? '#00FFFF' : '#FF007F';
            ctx.shadowBlur = 25;

            // Outer stroke
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = Math.floor(fontSize * 0.12);
            ctx.strokeText(line, width / 2, y);

            // Fill
            ctx.fillStyle = idx === 0 ? '#00FFFF' : '#FF007F';
            ctx.fillText(line, width / 2, y);

            ctx.shadowBlur = 0;
        });
    } else if (style === 'yt_alert') {
        // YouTube Red Alert Box
        const fontSize = Math.floor(width * 0.06);
        ctx.font = `900 ${fontSize}px Impact, sans-serif`;
        ctx.textAlign = 'center';

        const lineGap = fontSize * 1.25;
        let startY = baseY - ((lines.length - 1) * lineGap) / 2;

        lines.forEach((line, idx) => {
            const y = startY + idx * lineGap;
            const textWidth = ctx.measureText(line).width;
            const rectW = textWidth + fontSize * 1.2;
            const rectH = fontSize * 1.2;
            const rectX = width / 2 - rectW / 2;
            const rectY = y - fontSize + fontSize * 0.15;

            // Red Badge
            ctx.fillStyle = '#E50914';
            drawRoundedRect(ctx, rectX, rectY, rectW, rectH, 14);

            // Text
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = Math.floor(fontSize * 0.1);
            ctx.strokeText(line, width / 2, y);

            ctx.fillStyle = '#FFFF00';
            ctx.fillText(line, width / 2, y);
        });
    } else {
        // Clean Minimalist Subtitle
        const fontSize = Math.floor(width * 0.048);
        ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
        ctx.textAlign = 'center';

        // Dark gradient bar
        const gradHeight = height * 0.28;
        const gradY = position === 'top' ? 0 : height - gradHeight;
        const bgGrad = ctx.createLinearGradient(0, gradY, 0, gradY + gradHeight);
        bgGrad.addColorStop(0, position === 'top' ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0)');
        bgGrad.addColorStop(1, position === 'top' ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.85)');

        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, gradY, width, gradHeight);

        lines.forEach((line, idx) => {
            const y = baseY + idx * fontSize * 1.2;
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 10;
            ctx.fillText(line, width / 2, y);
            ctx.shadowBlur = 0;
        });
    }

    ctx.restore();
}

function drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
}

export default PreviewPanel;
