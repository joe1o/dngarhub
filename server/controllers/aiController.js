import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';

// @desc    Analyze animal image with AI
// @route   POST /api/ai/analyze
// @access  Private (Seller only)
export const analyzeAnimalImage = async (req, res) => {
  try {
    // Check if mock mode is enabled (saves API calls during development)
    if (process.env.USE_MOCK_AI === 'true') {
      return res.status(200).json({
        success: true,
        mock: true,
        analysis: {
          breed: 'Beetal',
          estimated_weight_kg: 45,
          confidence_score: 85,
        },
      });
    }

    // Check for image file
    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image',
      });
    }

    const imageFile = req.files.image;
    
    // Validate file type
    if (!imageFile.mimetype.startsWith('image/')) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file',
      });
    }

    // Read image as base64
    const imageBuffer = fs.readFileSync(imageFile.tempFilePath);
    const base64Image = imageBuffer.toString('base64');

    // Initialize Gemini AI here (after env is loaded)
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Create prompt for breed and weight estimation only
    const prompt = `Analyze this livestock/pet animal image and identify the breed and estimate the weight. 
    Return ONLY valid JSON with these fields:
    {
      "breed": "specific breed name (e.g., 'Holstein Friesian', 'Beetal Goat', 'Murrah Buffalo')",
      "estimated_weight_kg": number (best estimate of the animal's weight in kilograms),
      "confidence_score": number (0-100, your confidence in the breed identification)
    }
    
    Be as specific as possible about the breed. If you can't determine the exact breed, provide the closest match or general category.
    For weight, consider the animal's size, body condition, and typical weight ranges for the breed.`;

    // Generate content with image
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: imageFile.mimetype,
          data: base64Image,
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    let analysis;
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Error parsing AI response',
        rawResponse: text,
      });
    }

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error analyzing image',
      error: error.message,
    });
  }
};
