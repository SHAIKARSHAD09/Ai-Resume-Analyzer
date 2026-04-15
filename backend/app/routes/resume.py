from fastapi import APIRouter, UploadFile, File, Depends
from app.auth import get_current_user
import pdfplumber
import os
import requests
import re
import json

router = APIRouter()

# ==============================
# 🔥 NORMALIZE TEXT
# ==============================
def normalize_text(text: str):
    text = text.lower()
    text = text.replace("node.js", "node")
    text = text.replace("react.js", "react")
    text = text.replace(".net", "dotnet")
    text = text.replace("next.js", "next")
    return text


# ==============================
# 🔥 RULE BASED ENGINE
# ==============================
def analyze_resume(text):
    text = normalize_text(text)

    skills_db = {
        "programming": ["python", "java", "javascript", "typescript", "c", "c++", "c#", "go"],
        "frontend": ["html", "css", "sass", "tailwind", "bootstrap", "react", "angular", "vue", "next"],
        "backend": ["node", "express", "fastapi", "django", "flask", "spring", "dotnet"],
        "database": ["sql", "mysql", "postgresql", "mongodb", "firebase", "redis"],
        "cloud": ["aws", "azure", "gcp", "ec2", "s3", "lambda"],
        "devops": ["docker", "kubernetes", "jenkins", "ci/cd"],
        "ai_ml": ["machine learning", "deep learning", "nlp", "opencv"]
    }

    found_skills = []
    missing_categories = []

    for category, skills in skills_db.items():
        matched = []

        for skill in skills:
            if re.search(r"\b" + re.escape(skill) + r"\b", text):
                matched.append(skill)

        if matched:
            found_skills.extend(matched)
        else:
            missing_categories.append(category)

    found_skills = list(set(found_skills))

    suggestions = []

    if "cloud" in missing_categories:
        suggestions.append("Add cloud projects (AWS/Azure/GCP)")

    if "frontend" in missing_categories:
        suggestions.append("Include frontend frameworks like React")

    if "backend" in missing_categories:
        suggestions.append("Add backend frameworks like FastAPI or Node.js")

    if "database" in missing_categories:
        suggestions.append("Mention database experience (SQL/NoSQL)")

    if len(found_skills) < 5:
        suggestions.append("Add more real-world projects to strengthen your resume")

    return found_skills, suggestions


# ==============================
# 🔥 LLM ENGINE (ROBUST FIX)
# ==============================
def analyze_with_llm(text):
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3",
                "prompt": f"""
You are a strict resume analyzer.

Extract skills and suggestions ONLY from resume.

Return ONLY valid JSON in this format:

{{
  "skills": ["skill1", "skill2"],
  "suggestions": ["suggestion1", "suggestion2"]
}}

Resume:
{text}
""",
                "stream": False
            }
        )

        raw = response.json().get("response", "").strip()

        print("\n🔥 RAW LLM OUTPUT:\n", raw)

        # 🔥 SAFE JSON EXTRACTION
        match = re.search(r"\{.*\}", raw, re.DOTALL)

        if match:
            try:
                parsed = json.loads(match.group(0))

                return {
                    "skills": parsed.get("skills", []),
                    "suggestions": parsed.get("suggestions", [])
                }

            except Exception as e:
                print("❌ JSON PARSE ERROR:", e)

        # 🔥 FALLBACK (IMPORTANT FIX)
        return {
            "skills": [],
            "suggestions": ["Improve resume structure for better AI extraction"]
        }

    except Exception as e:
        print("❌ LLM ERROR:", e)

        return {
            "skills": [],
            "suggestions": ["LLM service unavailable"]
        }


# ==============================
# 🔥 MERGE + SMART SCORE
# ==============================
def merge_and_score(rule_skills, rule_suggestions, llm_data):
    llm_skills = [s.lower() for s in llm_data.get("skills", [])]
    llm_suggestions = llm_data.get("suggestions", [])

    all_skills = list(set(rule_skills + llm_skills))

    category_map = {
        "programming": ["python", "java", "javascript", "c", "c++", "go"],
        "frontend": ["react", "html", "css", "angular", "vue"],
        "backend": ["node", "express", "fastapi", "django"],
        "database": ["sql", "mysql", "postgresql", "mongodb"],
        "cloud": ["aws", "azure", "gcp"],
        "devops": ["docker", "kubernetes"]
    }

    weights = {
        "programming": 20,
        "frontend": 15,
        "backend": 20,
        "database": 15,
        "cloud": 15,
        "devops": 15
    }

    score = 0
    covered = set()

    for skill in all_skills:
        for cat, skills in category_map.items():
            if skill in skills:
                covered.add(cat)

    for cat in covered:
        score += weights.get(cat, 5)

    # bonus for AI richness
    if len(llm_skills) > 0:
        score += 5

    score = min(score, 100)

    suggestions = list(set(rule_suggestions + llm_suggestions))

    # 🔥 GUARANTEE OUTPUT
    if not suggestions:
        suggestions = ["Add more technical projects", "Improve resume keyword density"]

    return all_skills, suggestions, score


# ==============================
# 🚀 MAIN API
# ==============================
@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    user: str = Depends(get_current_user)
):
    file_location = f"temp_{file.filename}"

    try:
        with open(file_location, "wb") as f:
            f.write(await file.read())

        text = ""
        with pdfplumber.open(file_location) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""

        rule_skills, rule_suggestions = analyze_resume(text)
        llm_data = analyze_with_llm(text)

        skills, suggestions, score = merge_and_score(
            rule_skills,
            rule_suggestions,
            llm_data
        )

        return {
            "score": score,
            "skills_found": skills,
            "suggestions": suggestions,
            "llm_output": llm_data
        }

    finally:
        if os.path.exists(file_location):
            os.remove(file_location)