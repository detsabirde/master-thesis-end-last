from flask import Flask, request, jsonify
from extractor import extract_text
from matcher import compute_score

app = Flask(__name__)


# ─────────────────────────────────────────────
# POST /match
# Called by Node.js when a candidate applies to a job
#
# Expected JSON body:
# {
#   "cv_path":          "uploads/cvs/1720000000-john.pdf",
#   "job_title":        "Backend Developer",
#   "job_description":  "We are looking for...",
#   "required_skills":  ["Node.js", "MongoDB", "Express"]
# }
#
# Returns:
# {
#   "score": 78.43
# }
# ─────────────────────────────────────────────
@app.route("/match", methods=["POST"])
def match():
    data = request.get_json()

    # Validate that all required fields are present
    required_fields = ["cv_path", "job_title", "job_description", "required_skills"]
    for field in required_fields:
        if field not in data:
            return jsonify({ "error": f"Missing field: {field}" }), 400

    cv_path         = data["cv_path"]
    job_title       = data["job_title"]
    job_description = data["job_description"]
    required_skills = data["required_skills"]   # list of strings

    try:
        # Step 1 — Extract text from the CV file
        cv_text = extract_text(cv_path)

        # Step 2 — Compute the matching score
        score = compute_score(cv_text, job_title, job_description, required_skills)

        return jsonify({ "score": score }), 200

    except FileNotFoundError as e:
        return jsonify({ "error": str(e) }), 404

    except ValueError as e:
        return jsonify({ "error": str(e) }), 422

    except Exception as e:
        return jsonify({ "error": "Internal error: " + str(e) }), 500


# ─────────────────────────────────────────────
# GET /health
# Simple endpoint to check if Flask is running
# Node.js can call this to know if the AI engine is online
# ─────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({ "status": "Flask AI engine is running." }), 200


if __name__ == "__main__":
    app.run(port=5000, debug=True)
