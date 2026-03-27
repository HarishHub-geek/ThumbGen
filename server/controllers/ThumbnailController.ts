import { Request, Response } from 'express';
import Thumbnail from '../models/Thumbnail.js';

import { v2 as cloudinary } from 'cloudinary';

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
        const { title, prompt: user_prompt, style, aspect_ratio, color_scheme, text_overlay } = req.body;

        const thumbnail = await Thumbnail.create({
            userId,
            title,
            prompt_used: user_prompt,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });

        const hfToken = process.env.HUGGINGFACE_API_KEY;
        if (!hfToken) {
            throw new Error('Hugging Face API key is missing');
        }

        const model = 'black-forest-labs/FLUX.1-schnell';

        let prompt = `Create a ${stylePrompts[style as keyof typeof stylePrompts]} for: "${title}". `;

        if (color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions[color_scheme as keyof typeof colorSchemeDescriptions]} color scheme. `;
        }

        if (user_prompt) {
            prompt += `Additional details: ${user_prompt}. `;
        }

        prompt += `The thumbnail should be ${aspect_ratio}, visually stunning, and designed to maximize click-through rate. Make it bold, professional, and impossible to ignore. `;
        
        // Critical instruction for text overlay
        if (text_overlay) {
            prompt += `CRITICAL: You MUST include the exact text "${title}" overlayed in large, bold, highly legible typography. The text should be the focal point of the image perfectly integrated into the design.`;
        }

        // Determine precise dimensions based on aspect ratio Request
        let imageWidth = 1024;
        let imageHeight = 1024;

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

        // Generate the image using Hugging Face Inference API
        const response = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
            headers: {
                Authorization: `Bearer ${hfToken}`,
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify({ 
                inputs: prompt,
                parameters: {
                    width: imageWidth,
                    height: imageHeight
                }
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to generate image: ${response.status} - ${errorText}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        const finalBuffer = Buffer.from(arrayBuffer);

        const base64Image = `data:image/jpeg;base64,${finalBuffer.toString('base64')}`;

        const uploadResult = await cloudinary.uploader.upload(base64Image, {
            resource_type: 'image',
        });

        let finalImageUrl = uploadResult.secure_url;
        if (text_overlay) {
            finalImageUrl = cloudinary.url(uploadResult.public_id, {
                secure: true,
                transformation: [
                    {
                        overlay: {
                            font_family: "Impact",
                            font_size: Math.floor(imageWidth * 0.08),
                            font_weight: "bold",
                            text: encodeURIComponent(title).replace(/%20/g, '%2520')
                        },
                        color: "white",
                        border: "5px_solid_black",
                        gravity: "south",
                        y: Math.floor(imageHeight * 0.1),
                        width: Math.floor(imageWidth * 0.9),
                        crop: "fit"
                    }
                ]
            });
        }

        thumbnail.image_url = finalImageUrl;
        thumbnail.isGenerating = false;
        await thumbnail.save();

        res.json({ message: 'Thumbnail Generated', thumbnail });
    } catch (error: any) {
        console.log(error);
        res.status(500).json({ message: error.message });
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
