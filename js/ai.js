// js/ai.js - OpenRouter Version

async function generateQuestionsFromAI(textContext, difficulty = "Medium", questionCount = 5) {
    // 1. Check if Key exists
    if (!CONFIG || !CONFIG.OPENAI_API_KEY || CONFIG.OPENAI_API_KEY.includes("PasteYourLongKeyHere")) {
        alert("❌ Error: API Key is missing in config.js");
        return null;
    }

    // 2. OpenRouter API URL
    const apiUrl = "https://openrouter.ai/api/v1/chat/completions";
    
    // 3. Prompt Logic
    const userPrompt = `
        Create ${questionCount} multiple-choice questions based on this text.
        Difficulty: ${difficulty}.
        TEXT: "${textContext.substring(0, 3000)}"
        
        Return STRICT JSON format:
        [
            {
                "question": "Question?",
                "options": ["A", "B", "C", "D"],
                "answer": "Correct Option"
            }
        ]
    `;

    try {
        console.log("🟡 Sending request to OpenRouter...");

        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                // 🔴 AUTHENTICATION
                "Authorization": `Bearer ${CONFIG.OPENAI_API_KEY}`,
                // 🔴 OPENROUTER REQUIREMENTS
                "HTTP-Referer": window.location.href, // Required
                "X-Title": "EduQuiz AI"              // Required
            },
            body: JSON.stringify({
                model: CONFIG.AI_MODEL, 
                messages: [
                    { role: "system", content: CONFIG.SYSTEM_PROMPT },
                    { role: "user", content: userPrompt }
                ]
            })
        });

        // 4. Handle Errors (Like 401)
        if (!response.ok) {
            const errData = await response.json();
            console.error("🔴 API Error Details:", errData);
            
            if (response.status === 401) {
                alert("❌ Auth Error (401): Your API Key is invalid. Check config.js!");
            } else if (response.status === 402) {
                alert("❌ Payment Error (402): Insufficient credits on OpenRouter.");
            } else {
                alert(`❌ Error ${response.status}: ${errData.error?.message || "Unknown error"}`);
            }
            throw new Error("API Request Failed");
        }

        const data = await response.json();
        let content = data.choices[0].message.content;
        
        // 5. Clean & Parse JSON
        content = content.replace(/```json|```/g, '').trim();
        return JSON.parse(content);

    } catch (error) {
        console.error("🔴 AI Logic Error:", error);
        throw error;
    }
}