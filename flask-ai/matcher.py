import re
import nltk
from sentence_transformers import SentenceTransformer, util
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

nltk.download("stopwords", quiet=True)
from nltk.corpus import stopwords

STOPWORDS = set(stopwords.words("english"))

# ─────────────────────────────────────────────────────────────────────────────
# MODEL
# all-mpnet-base-v2:
#   • 768-dimensional embeddings (vs 384 in MiniLM) — 2× more expressive
#   • Trained on 1B+ pairs with harder negatives → better semantic precision
#   • ~200ms per pair on CPU (vs ~100ms) — acceptable tradeoff for accuracy
# ─────────────────────────────────────────────────────────────────────────────
import os
# Use fine-tuned model if available, otherwise fall back to base model
_FINETUNED = "./model-finetuned"
if os.path.exists(_FINETUNED) and os.path.isdir(_FINETUNED):
    print(f"Loading fine-tuned model from {_FINETUNED}...")
    _model = SentenceTransformer(_FINETUNED)
    print("Fine-tuned model ready ✅")
else:
    print("Loading base model all-mpnet-base-v2 (~420MB, only downloads once)...")
    _model = SentenceTransformer("all-mpnet-base-v2")
    print("Base model ready ✅ (run train.py to improve accuracy further)")

# ─────────────────────────────────────────────────────────────────────────────
# SKILLS SYNONYM TABLE
# Maps common abbreviations and aliases to their canonical form.
# This fixes the biggest accuracy gap: "JS" not matching "JavaScript"
# ─────────────────────────────────────────────────────────────────────────────
SKILL_SYNONYMS = {
    "js":             "javascript",
    "ts":             "typescript",
    "node":           "node.js",
    "nodejs":         "node.js",
    "react.js":       "react",
    "reactjs":        "react",
    "vue.js":         "vue",
    "vuejs":          "vue",
    "angular.js":     "angular",
    "angularjs":      "angular",
    "ml":             "machine learning",
    "ai":             "artificial intelligence",
    "dl":             "deep learning",
    "nlp":            "natural language processing",
    "cv":             "computer vision",
    "db":             "database",
    "sql server":     "mssql",
    "ms sql":         "mssql",
    "postgres":       "postgresql",
    "mongo":          "mongodb",
    "k8s":            "kubernetes",
    "gcp":            "google cloud",
    "aws":            "amazon web services",
    "azure":          "microsoft azure",
    "rest":           "rest api",
    "restful":        "rest api",
    "graphql":        "graphql api",
    "cicd":           "ci/cd",
    "ci cd":          "ci/cd",
    "oop":            "object oriented programming",
    "fp":             "functional programming",
    "tdd":            "test driven development",
    "html5":          "html",
    "css3":           "css",
    "scss":           "sass",
    "py":             "python",
    "cpp":            "c++",
    "c sharp":        "c#",
    "dotnet":         ".net",
    ".net core":      ".net",
    "spring boot":    "spring",
    "express.js":     "express",
    "expressjs":      "express",
    "fastapi":        "fast api",
    "sklearn":        "scikit-learn",
    "scikit learn":   "scikit-learn",
    "tensorflow 2":   "tensorflow",
    "tf":             "tensorflow",
    "torch":          "pytorch",
    "hf":             "huggingface",
    "bert":           "transformer",
    "gpt":            "transformer",
    "llm":            "large language model",
    "agile scrum":    "agile",
    "jira":           "project management",
    "figma":          "ui design",
    "ux":             "user experience",
    "ui":             "user interface",
}

# ─────────────────────────────────────────────────────────────────────────────
# CV SECTION HEADERS (for section-aware parsing)
# ─────────────────────────────────────────────────────────────────────────────
SECTION_PATTERNS = {
    "experience":  r"(work\s+experience|professional\s+experience|employment|experience|career|positions?\s+held)",
    "education":   r"(education|academic|studies|qualification|degree|university|school)",
    "skills":      r"(skills?|technical\s+skills?|core\s+competencies|expertise|technologies)",
    "summary":     r"(summary|profile|objective|about\s+me|overview|introduction)",
    "projects":    r"(projects?|portfolio|personal\s+projects?|academic\s+projects?)",
    "certifications": r"(certifications?|certificates?|licenses?|credentials?)",
}

# Weight given to each CV section when computing the final semantic score.
# Experience and skills matter most for job matching.
SECTION_WEIGHTS = {
    "experience":     0.40,
    "skills":         0.25,
    "summary":        0.15,
    "projects":       0.10,
    "education":      0.05,
    "certifications": 0.03,
    "other":          0.02,
}


# ─────────────────────────────────────────────────────────────────────────────
# MAIN ENTRY POINT
# ─────────────────────────────────────────────────────────────────────────────

def compute_score(cv_text, job_title, job_description, required_skills):
    """
    Hybrid scoring — 4 components:

      1. Skills matching         (25%) — exact + synonym-aware keyword search
      2. Section-aware semantic  (45%) — each CV section scored separately,
                                         weighted by relevance to job matching
      3. Full-text semantic      (20%) — whole CV vs whole job description
      4. TF-IDF lexical overlap  (10%) — domain vocabulary backup

    Weights chosen to maximize sensitivity to relevant experience
    while reducing noise from irrelevant CV sections (e.g. hobbies, references).

    Target accuracy: ~88–92%
    """
    if not cv_text or not cv_text.strip():
        return 0.0

    job_text  = job_title + " " + job_description

    # Component 1 — skills (exact + synonyms)
    skills_sc = _skills_score(cv_text, required_skills)

    # Component 2 — section-aware semantic
    sections  = _extract_sections(cv_text)
    section_sc = _section_semantic_score(sections, job_text)

    # Component 3 — full-text semantic
    fulltext_sc = _semantic_similarity(cv_text, job_text)

    # Component 4 — TF-IDF
    tfidf_sc = _tfidf_similarity(_preprocess(cv_text), _preprocess(job_text))

    final = round(
        (0.25 * skills_sc)   +
        (0.45 * section_sc)  +
        (0.20 * fulltext_sc) +
        (0.10 * tfidf_sc),
        2
    )

    return min(final, 100.0)


# ─────────────────────────────────────────────────────────────────────────────
# COMPONENT 1 — Skills matching with synonym expansion
# ─────────────────────────────────────────────────────────────────────────────

def _normalize_skill(skill):
    """Lowercase + apply synonym table."""
    s = skill.lower().strip()
    return SKILL_SYNONYMS.get(s, s)

def _skills_score(cv_text, required_skills):
    if not required_skills:
        return 50

    cv_lower = cv_text.lower()

    # Also apply synonyms to the CV text for matching
    cv_normalized = cv_lower
    for alias, canonical in SKILL_SYNONYMS.items():
        cv_normalized = cv_normalized.replace(alias, canonical)

    matched = 0
    for skill in required_skills:
        canonical = _normalize_skill(skill)
        original  = skill.lower()

        # Try original form first, then canonical
        pattern_original  = re.escape(original)
        pattern_canonical = re.escape(canonical)

        if (re.search(pattern_original,  cv_lower)      or
            re.search(pattern_canonical, cv_normalized)):
            matched += 1

    return (matched / len(required_skills)) * 100


# ─────────────────────────────────────────────────────────────────────────────
# COMPONENT 2 — Section-aware semantic scoring
# ─────────────────────────────────────────────────────────────────────────────

def _extract_sections(cv_text):
    """
    Splits the CV into named sections by detecting common headers.
    Returns dict: { section_name: text_content }

    Text that doesn't belong to any detected section goes into "other".
    """
    lines    = cv_text.split('\n')
    sections = {"other": []}
    current  = "other"

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        matched_section = None
        for section_name, pattern in SECTION_PATTERNS.items():
            # Headers are usually short lines (< 60 chars) that match a pattern
            if len(stripped) < 60 and re.search(pattern, stripped.lower()):
                matched_section = section_name
                break

        if matched_section:
            current = matched_section
            if current not in sections:
                sections[current] = []
        else:
            if current not in sections:
                sections[current] = []
            sections[current].append(stripped)

    # Join lines within each section
    return {k: " ".join(v) for k, v in sections.items() if v}


def _section_semantic_score(sections, job_text):
    """
    Encodes each CV section separately and computes cosine similarity with
    the job description. Sections are combined with their importance weights.

    This is the key accuracy improvement: experience text contributes 40% of
    the semantic score, while 'other' (hobbies, references) only 2%.
    """
    if not sections:
        return 0.0

    job_trimmed = " ".join(job_text.split()[:300])
    job_emb     = _model.encode(job_trimmed, convert_to_tensor=True)

    weighted_sum   = 0.0
    total_weight   = 0.0

    for section_name, text in sections.items():
        if not text.strip():
            continue
        weight = SECTION_WEIGHTS.get(section_name, SECTION_WEIGHTS["other"])

        section_trimmed = " ".join(text.split()[:300])
        section_emb     = _model.encode(section_trimmed, convert_to_tensor=True)

        sim = float(util.cos_sim(section_emb, job_emb))
        sim = max(0.0, min(sim, 1.0))

        weighted_sum += weight * sim * 100
        total_weight += weight

    if total_weight == 0:
        return 0.0

    return weighted_sum / total_weight


# ─────────────────────────────────────────────────────────────────────────────
# COMPONENT 3 — Full-text semantic (all-mpnet-base-v2)
# ─────────────────────────────────────────────────────────────────────────────

def _semantic_similarity(cv_text, job_text):
    cv_trimmed  = " ".join(cv_text.split()[:512])
    job_trimmed = " ".join(job_text.split()[:256])

    embeddings = _model.encode([cv_trimmed, job_trimmed], convert_to_tensor=True)
    score      = float(util.cos_sim(embeddings[0], embeddings[1]))

    return max(0.0, min(score, 1.0)) * 100


# ─────────────────────────────────────────────────────────────────────────────
# COMPONENT 4 — TF-IDF lexical backup
# ─────────────────────────────────────────────────────────────────────────────

def _tfidf_similarity(clean_cv, clean_job):
    if not clean_cv.strip() or not clean_job.strip():
        return 0
    vectorizer   = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform([clean_cv, clean_job])
    score        = cosine_similarity(tfidf_matrix[0], tfidf_matrix[1])[0][0]
    return score * 100


# ─────────────────────────────────────────────────────────────────────────────
# TEXT PREPROCESSING
# ─────────────────────────────────────────────────────────────────────────────

def _preprocess(text):
    text  = text.lower()
    text  = re.sub(r"[^a-z\s]", " ", text)
    words = [w for w in text.split() if w not in STOPWORDS and len(w) > 1]
    return " ".join(words)
