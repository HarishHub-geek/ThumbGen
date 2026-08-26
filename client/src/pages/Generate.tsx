import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { colorSchemes, type AspectRatio, type IThumbnail, type ThumbnailStyle, type OverlayStyleId, type OverlayPosition } from '../assets/assets';
import SEO from '../components/SEO';
import SoftBackdrop from '../components/SoftBackdrop';
import AspectRatioSelector from '../components/AspectRatioSelector';
import StyleSelector from '../components/StyleSelector';
import ColorSchemeSelector from '../components/ColorSchemeSelector';
import OverlayStyleSelector from '../components/OverlayStyleSelector';
import PreviewPanel from '../components/PreviewPanel';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../configs/api';

const Generate = () => {
    const { id } = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const [title, setTitle] = useState('');
    const [additionalDetails, setAdditionalDetails] = useState('');

    const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null);
    const [loading, setLoading] = useState(false);

    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id);
    const [style, setStyle] = useState<ThumbnailStyle>('Bold & Graphic');

    // Influencer Text Overlay States
    const [textOverlay, setTextOverlay] = useState(true);
    const [overlayStyle, setOverlayStyle] = useState<OverlayStyleId>('mrbeast');
    const [overlayPosition, setOverlayPosition] = useState<OverlayPosition>('bottom');
    const [customOverlayText, setCustomOverlayText] = useState('');

    const [styleDropdownOpen, setStyleDropdownOpen] = useState(false);

    const handleGenerate = async () => {
        if (!isLoggedIn) return toast.error('Please login to generate thumbnails');
        if (!title.trim()) return toast.error('Title is required');
        setLoading(true);

        try {
            const api_payload = {
                title,
                prompt: additionalDetails,
                style,
                aspect_ratio: aspectRatio,
                color_scheme: colorSchemeId,
                text_overlay: textOverlay,
                overlay_style: overlayStyle,
                overlay_position: overlayPosition,
                overlay_text_custom: customOverlayText,
            };

            const { data } = await api.post('/api/thumbnail/generate', api_payload);
            if (data.thumbnail) {
                navigate('/generate/' + data.thumbnail._id);
                toast.success(data.message);
            }
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchThumbnail = async () => {
        try {
            const { data } = await api.get(`/api/user/thumbnail/${id}`);
            setThumbnail(data?.thumbnail as IThumbnail);
            setLoading(!data?.thumbnail?.image_url);
            setAdditionalDetails(data?.thumbnail?.user_prompt);
            setTitle(data?.thumbnail?.title);
            setColorSchemeId(data?.thumbnail?.color_scheme);
            setAspectRatio(data?.thumbnail?.aspect_ratio);
            setStyle(data?.thumbnail?.style);
            if (data?.thumbnail?.overlay_style) setOverlayStyle(data.thumbnail.overlay_style);
            if (data?.thumbnail?.overlay_position) setOverlayPosition(data.thumbnail.overlay_position);
            if (data?.thumbnail?.overlay_text_custom) setCustomOverlayText(data.thumbnail.overlay_text_custom);
            if (data?.thumbnail?.text_overlay !== undefined) setTextOverlay(data.thumbnail.text_overlay);
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || error.message);
        }
    };

    useEffect(() => {
        if (isLoggedIn && id) {
            fetchThumbnail();
        }
        if (id && loading && isLoggedIn) {
            const interval = setInterval(() => {
                fetchThumbnail();
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [id, loading, isLoggedIn]);

    useEffect(() => {
        if (!id && thumbnail) {
            setThumbnail(null);
        }
    }, [pathname]);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/');
        }
    }, [isLoggedIn]);

    return (
        <>
            <SEO 
                title="Generate Thumbnail | ThumbGen" 
                description="Enter your prompt, choose your style, and let our AI generate the perfect YouTube thumbnail for your video." 
            />
            <SoftBackdrop />
            <div className='pt-24 min-h-screen'>
                <main className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8'>
                    <div className='grid lg:grid-cols-[420px_1fr] gap-8'>
                        {/* LEFT PANEL */}
                        <div className={`space-y-6 ${id && 'pointer-events-none'}`}>
                            <div className='p-6 rounded-2xl bg-white/8 border border-white/12 shadow-xl space-y-6'>
                                <div>
                                    <h2 className='text-xl font-bold text-zinc-100 mb-1'>Create Your Thumbnail</h2>
                                    <p className='text-sm text-zinc-400'>Describe your vision and let AI bring it to life</p>
                                </div>

                                <div className='space-y-5'>
                                    {/* TITLE INPUT */}
                                    <div className='space-y-2'>
                                        <label className='block text-sm font-medium'>Title or Topic</label>
                                        <input type='text' value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} placeholder='e.g., 10 Tips for Better Sleep' className='w-full px-4 py-3 rounded-lg border border-white/12  bg-black/20  text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500' />
                                        <div className='flex justify-end'>
                                            <span className='text-xs text-zinc-400'>{title.length}/100</span>
                                        </div>
                                    </div>

                                    {/* AspectRatioSelector */}
                                    <AspectRatioSelector value={aspectRatio} onChange={setAspectRatio} />

                                    {/* StyleSelector */}
                                    <StyleSelector value={style} onChange={setStyle} isOpen={styleDropdownOpen} setIsOpen={setStyleDropdownOpen} />

                                    {/* ColorSchemeSelector */}
                                    <ColorSchemeSelector value={colorSchemeId} onChange={setColorSchemeId} />

                                    {/* Influencer Text Overlay Selector */}
                                    <OverlayStyleSelector
                                        textOverlay={textOverlay}
                                        onToggleOverlay={setTextOverlay}
                                        selectedStyle={overlayStyle}
                                        onStyleChange={setOverlayStyle}
                                        position={overlayPosition}
                                        onPositionChange={setOverlayPosition}
                                        customText={customOverlayText}
                                        onCustomTextChange={setCustomOverlayText}
                                    />

                                    {/* DETAILS */}
                                    <div className='space-y-2'>
                                        <label className='block text-sm font-medium'>
                                            Additional Prompts <span className='text-zinc-400 text-xs'>(optional)</span>
                                        </label>
                                        <textarea value={additionalDetails} onChange={(e) => setAdditionalDetails(e.target.value)} rows={3} placeholder='Add any specific elements, mood, or style preferences...' className='w-full px-4 py-3 rounded-lg border border-white/10 bg-white/6  text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none' />
                                    </div>
                                </div>

                                {/* BUTTON */}
                                {!id && (
                                    <button onClick={handleGenerate} disabled={loading} className='text-[15px] w-full py-3.5 rounded-xl font-medium bg-gradient-to-b from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-lg shadow-pink-500/20'>
                                        {loading ? 'Generating AI Thumbnail...' : 'Generate Thumbnail'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* RIGHT PANEL */}
                        <div>
                            <div className='p-6 rounded-2xl bg-white/8 border border-white/10 shadow-xl space-y-4'>
                                <div className='flex items-center justify-between'>
                                    <h2 className='text-lg font-semibold text-zinc-100'>Live HD Preview</h2>
                                    {thumbnail?.model_used && (
                                        <span className='text-xs font-medium text-pink-400 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20'>
                                            {thumbnail.model_used}
                                        </span>
                                    )}
                                </div>
                                <PreviewPanel
                                    thumbnail={thumbnail}
                                    isLoading={loading}
                                    aspectRatio={aspectRatio}
                                    textOverlayOverride={textOverlay}
                                    overlayStyleOverride={overlayStyle}
                                    overlayPositionOverride={overlayPosition}
                                    overlayTextOverride={customOverlayText || title}
                                />
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default Generate;
