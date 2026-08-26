import { Request, Response } from 'express';
import Thumbnail from '../models/Thumbnail.js';

import { v2 as cloudinary } from 'cloudinary';

// Explicitly configure Cloudinary credentials
cloudinary.config({
    cloud_name: 'dnpkfse2q',
    api_key: '579695864759554',
    api_secret: 'fACA5k0JAbMYjuyX9R46Tl-_WOQ',
    secure: true
});

const stylePrompts = {
    'Bold & Graphic': 'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style',
    'Tech/Futuristic': 'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere',
    'Minimalist': 'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point',
    'Photorealistic': 'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field',
    'Illustrated': 'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
};

const colorSchemeDescriptions = {
    vibrant: 'vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette',
    sunset: 'warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow',
    forest: 'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',
    neon: 'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',
    purple: 'purple-dominant color palette, magenta and violet tones, modern and stylish mood',
    monochrome: 'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',
    ocean: 'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',
    pastel: 'soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic',
};

export const generateThumbnail = async (req: Request, res: Response) => {
    try {
        const { userId } = req.session;
        const {
            title,
            prompt: user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            overlay_style,
            overlay_position,
            overlay_text_custom
        } = req.body;

        const thumbnail = await Thumbnail.create({
            userId,
            title,
            prompt_used: user_prompt,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay: text_overlay ?? true,
            overlay_style: overlay_style || 'mrbeast',
            overlay_position: overlay_position || 'bottom',
            overlay_text_custom: overlay_text_custom || '',
            isGenerating: true,
        });

        let prompt = `Create a ${stylePrompts[style as keyof typeof stylePrompts] || stylePrompts['Bold & Graphic']} for: "${title}". `;

        if (color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions[color_scheme as keyof typeof colorSchemeDescriptions] || color_scheme} color scheme. `;
        }

        if (user_prompt) {
            prompt += `Additional details: ${user_prompt}. `;
        }

        prompt += `The thumbnail should be ${aspect_ratio}, ultra high resolution, vibrant, eye-catching, designed for YouTube/Instagram viral click-through rate. High contrast, clean focal point, professional lighting.`;

        // Determine precise dimensions based on aspect ratio
        let imageWidth = 1280;
        let imageHeight = 720;

        if (aspect_ratio === '16:9') {
            imageWidth = 1280;
            imageHeight = 720;
        } else if (aspect_ratio === '9:16') {
            imageWidth = 720;
            imageHeight = 1280;
        } else if (aspect_ratio === '1:1') {
            imageWidth = 1024;
            imageHeight = 1024;
        }

        let finalBuffer: Buffer | null = null;
        let modelUsed = 'Pollinations FLUX AI';

        const hfToken = process.env.HUGGINGFACE_API_KEY;

        // Strategy 1: Try Hugging Face if key exists
        if (hfToken) {
            const hfModel = 'black-forest-labs/FLUX.1-schnell';
            try {
                const hfResponse = await fetch(`https://router.huggingface.co/hf-inference/models/${hfModel}`, {
                    headers: {
                        Authorization: `Bearer ${hfToken}`,
                        'Content-Type': 'application/json',
                    },
                    method: 'POST',
                    body: JSON.stringify({
                        inputs: prompt,
                        parameters: { width: imageWidth, height: imageHeight }
                    }),
                });

                if (hfResponse.ok) {
                    const arrayBuffer = await hfResponse.arrayBuffer();
                    finalBuffer = Buffer.from(arrayBuffer);
                    modelUsed = 'Hugging Face FLUX.1-schnell';
                }
            } catch (err) {
                console.log('HF Inference API bypassed, falling back to Pollinations FLUX engine...');
            }
        }

        // Strategy 2: Fallback to Pollinations FLUX Engine (100% Free, High Resolution, Fast)
        if (!finalBuffer) {
            const randomSeed = Math.floor(Math.random() * 1000000);
            const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${imageWidth}&height=${imageHeight}&model=flux&seed=${randomSeed}&nologo=true`;

            const polResponse = await fetch(pollinationsUrl);
            if (!polResponse.ok) {
                throw new Error(`Failed to generate image via AI engine: ${polResponse.statusText}`);
            }
            const arrayBuffer = await polResponse.arrayBuffer();
            finalBuffer = Buffer.from(arrayBuffer);
            modelUsed = 'Pollinations FLUX AI (High Definition)';
        }

        const base64Image = `data:image/jpeg;base64,${finalBuffer.toString('base64')}`;

        const uploadResult = await cloudinary.uploader.upload(base64Image, {
            resource_type: 'image',
        });

        thumbnail.image_url = uploadResult.secure_url;
        thumbnail.model_used = modelUsed;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        res.json({ message: 'Thumbnail Generated Successfully', thumbnail });
    } catch (error: any) {
        console.log(error);
        res.status(500).json({ message: error.message || 'Failed to generate thumbnail' });
    }
};

// Controllers For Thumbnail Deletion
export const deleteThumbnail = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { userId } = req.session;

        await Thumbnail.findByIdAndDelete({ _id: id, userId });

        res.json({ message: 'Thumbnail deleted successfully' });
    } catch (error: any) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
