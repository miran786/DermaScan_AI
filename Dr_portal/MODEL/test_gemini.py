import google.generativeai as genai
import json
import os

# Configure Gemini API
GENAI_API_KEY = "AIzaSyCnKHn_wd62VX_spY28drRqOQEtg8MlXWQ"
genai.configure(api_key=GENAI_API_KEY)

def get_ai_analysis(disease_name):
    print(f"Testing analysis for: {disease_name}")
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    Analyze the skin condition "{disease_name}" and provide a detailed medical report in JSON format.
    The JSON must have the following keys:
    - "prediction": (The full professional name of the disease)
    - "severity": (One of: "Low", "Moderate", "High")
    - "prevalence": (e.g., "Common", "Rare", "Very Common")
    - "affected_population": (e.g., "Children", "Adults over 50", "Fair-skinned individuals")
    - "symptoms": (A list of 3-5 common symptoms)
    - "risk_factors": (A list of 3-5 risk factors)
    - "treatments": (A list of 3-5 common treatments or management strategies)
    - "description": (A concise 2-3 sentence medical description)
    - "recommendation": (A concise actionable recommendation for the patient)

    Do not include markdown formatting like ```json ... ```. Return only the raw JSON string.
    """
    
    try:
        response = model.generate_content(prompt)
        print("Raw response text:")
        print(response.text)
        
        text_response = response.text.strip()
        if text_response.startswith("```json"):
            text_response = text_response[7:]
        if text_response.endswith("```"):
            text_response = text_response[:-3]
            
        data = json.loads(text_response)
        print("\nParsed JSON:")
        print(json.dumps(data, indent=2))
        return data
    except Exception as e:
        print(f"\n[ERROR] Gemini API Error: {e}")
        return None

if __name__ == "__main__":
    get_ai_analysis("Melanoma")
