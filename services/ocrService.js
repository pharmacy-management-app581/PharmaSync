import { OPENROUTER_API_KEY } from "../config/keys";
import * as FileSystem from "expo-file-system/legacy";

export const extractMedicineFromImage = async (imageUri) => {
  try {
    const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: "base64",
    });
    const response = await fetch( "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${base64}`,
                  },
                },
                {
                  type: "text",
                  text: `Extract ONLY JSON from this medicine box:
                  {
                  "name": "",
                  "dci": "",
                  "price": null,
                  "expiryDate": null
                  }`,
                },
              ],
            },
          ],
        }),
      }
    );
    console.log("MODEL USED:", "meta-llama/llama-3.2-11b-vision-instruct:free");
    const data = await response.json();
    console.log("API Response:", JSON.stringify(data));
    if (!data.choices) {
      return { success: false, error: data.error?.message || "No response" };
    }
    const rawText = data.choices[0].message.content;
    const clean = rawText.replace(/```json|```/g, "").trim();
    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch (e) {
      return { success: false, error: "Invalid JSON from AI" };
    }
    return { success: true, data: parsed };
  } catch (error) {
    return { success: false, error: error.message };
  }
};