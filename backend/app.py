"""
PharmWRLD Backend
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import re

# init flask app
app = Flask(__name__)
# allow frontend requests
CORS(app)

# fda base url
FDA_BASE_URL = "https://api.fda.gov/drug/label.json"

# search route
@app.route("/api/drugs/search")
def search_drugs():
    # remove extra spaces
    q = request.args.get("q", "").strip()
    if not q: return jsonify({"results": []})
    try:
        # build OR logic query
        url = f"{FDA_BASE_URL}?search=(openfda.brand_name:\"{q}\"+OR+openfda.generic_name:\"{q}\")&limit=10"
        res = requests.get(url, timeout=5)
        data = res.json()
        
        # check if fda returns an error
        if "error" in data: 
            return jsonify({"results": []})
        simplified = []
        # loop through raw data
        for drug in data.get("results", []):
            openfda = drug.get("openfda", {})
            # skip if no openfda
            if not openfda: continue
            # map data with fallbacks
            simplified.append({
                "id": drug.get("id"),
                "name": openfda.get("brand_name", ["Unknown"])[0],
                "generic_name": openfda.get("generic_name", ["N/A"])[0],
                "category": drug.get("purpose", ["N/A"])[0],
                "description": drug.get("indications_and_usage", ["N/A"])[0],
                "dosage": drug.get("dosage_and_administration", ["N/A"])[0],
                "side_effects": drug.get("warnings", ["N/A"])
            })

        return jsonify({"results": simplified})
    except: return jsonify({"results": []})

# fetch exact drug id
@app.route("/api/drugs/<drug_id>")
def get_drug(drug_id):
    try:
        # query fda by id
        url = f"{FDA_BASE_URL}?search=id:{drug_id}"
        res = requests.get(url, timeout=5)
        data = res.json()
        

        if "error" not in data:
            drug = data["results"][0]
            openfda = drug.get("openfda", {})

            # fetch raw warning text
            raw_warnings = drug.get("warnings", [])
            raw_interactions = drug.get("drug_interactions", [])

            # merge into one text
            combined_text = " ".join(raw_warnings + raw_interactions)

            # split text into sentences
            raw_sentences = re.split(r'\. |\n|; |: ', combined_text)
            sentences = []
            for s in raw_sentences:
                if s.strip() != "":
                    sentences.append(s.strip())


            interactions_list = []
            # use set for uniqueness
            seen = set()

            for s in sentences:
                # filter out invalid lengths
                if 15 < len(s) < 150 and s not in seen:
                    # filter by danger keywords
                    s_lower = s.lower()
                    danger_words = ["interact", "avoid", "do not", "caution", "consult", "doctor", "monitor", "increase", "decrease", "risk"]
                    
                    is_dangerous = False
                    for kw in danger_words:
                        if kw in s_lower:
                            is_dangerous = True
                            
                    if is_dangerous == True:
                        # add trailing dot
                        formatted_sentence = s if s.endswith(".") else s + "."
                        interactions_list.append(formatted_sentence)
                        seen.add(s)

            interactions_list = interactions_list[:10]

            return jsonify({
                "id": drug.get("id"),
                "name": openfda.get("brand_name", ["Unknown"])[0],
                "generic_name": openfda.get("generic_name", ["Unknown"])[0],
                "purpose": drug.get("purpose", ["Drug Info"])[0],
                "description": drug.get("indications_and_usage", ["N/A"])[0],
                "dosage": drug.get("dosage_and_administration", ["Refer to label"])[0],
                "warnings": drug.get("warnings", ["See label."]),
                "side_effects": drug.get("adverse_reactions", ["See label."]),
                "interactions": interactions_list
            })
    except: pass
    return jsonify({"error": "Not found"}), 404

app.run(debug=True, port=5000)
