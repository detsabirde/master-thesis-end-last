"""
Fine-tuning script for TalentAI CV-Job matching model.

What this does:
  - Takes pairs of (CV text, job description, similarity score 0-1)
  - Fine-tunes all-mpnet-base-v2 to better understand recruitment language
  - Saves the improved model to ./model-finetuned/

How to run:
  python train.py

How long it takes:
  ~20-40 minutes on CPU for a small dataset (500 pairs)
  ~5-10 minutes on GPU
"""

from sentence_transformers import SentenceTransformer, InputExample, losses
from sentence_transformers.evaluation import EmbeddingSimilarityEvaluator
from torch.utils.data import DataLoader
import os, json, random

# ─────────────────────────────────────────────────────────────────────────────
# TRAINING DATA
#
# Format: list of (cv_text, job_text, score)
# score: 0.0 = completely wrong match, 1.0 = perfect match
#
# The more examples you have, the better. Even 200-300 good examples
# will meaningfully improve accuracy.
#
# You can:
#   A) Fill this list manually with real examples from your platform
#   B) Load from a CSV file (see load_from_csv() below)
#   C) Use the synthetic generator (see generate_synthetic() below)
# ─────────────────────────────────────────────────────────────────────────────

TRAINING_PAIRS = [
    # Format: (cv_snippet, job_snippet, score_0_to_1)

    # ── Strong matches (score 0.85 - 1.0) ──────────────────────────────────
    (
        "5 years of Node.js development, built REST APIs, MongoDB, Express, Docker, microservices architecture, AWS deployment",
        "Senior Backend Developer: Node.js, MongoDB, REST APIs, Docker, cloud experience required",
        0.92
    ),
    (
        "React developer 4 years, TypeScript, Redux, unit testing Jest, CI/CD pipelines, Agile team",
        "Frontend Engineer: React, TypeScript, state management, testing experience preferred",
        0.88
    ),
    (
        "Machine learning engineer, Python, TensorFlow, PyTorch, NLP models, BERT fine-tuning, data preprocessing",
        "AI Engineer: deep learning, Python, NLP, transformer models, model deployment",
        0.91
    ),
    (
        "Full stack developer: React frontend, Node.js backend, PostgreSQL, REST APIs, 3 years experience",
        "Full Stack Developer: JavaScript, React, Node.js, database experience",
        0.90
    ),
    (
        "DevOps engineer: Kubernetes, Docker, CI/CD, Jenkins, Terraform, AWS, monitoring with Prometheus",
        "DevOps/Cloud Engineer: container orchestration, infrastructure as code, AWS",
        0.89
    ),
    (
        "Data scientist, Python, pandas, scikit-learn, machine learning models, statistical analysis, SQL",
        "Data Scientist: Python, ML, statistical modeling, data analysis",
        0.93
    ),
    (
        "Mobile developer iOS Swift 3 years, UIKit, SwiftUI, Xcode, App Store deployment",
        "iOS Developer: Swift, UIKit or SwiftUI, mobile app development",
        0.87
    ),
    (
        "Python backend developer, Django, Flask, REST APIs, PostgreSQL, Redis caching, unit tests",
        "Python Developer: Django or Flask, API development, database experience",
        0.88
    ),

    # ── Moderate matches (score 0.45 - 0.70) ───────────────────────────────
    (
        "Junior developer 1 year, HTML CSS JavaScript basics, some React projects",
        "Senior Full Stack Engineer 5+ years: React, Node.js, cloud, team leadership",
        0.35
    ),
    (
        "Frontend developer React 2 years, CSS, responsive design",
        "Backend Developer: Node.js, APIs, databases, server infrastructure",
        0.25
    ),
    (
        "Java developer, Spring Boot, microservices, SQL databases, 4 years",
        "Senior Backend Developer: Node.js, MongoDB, REST APIs, Docker",
        0.40
    ),
    (
        "Python developer, data analysis, pandas, matplotlib, some machine learning",
        "Full Stack Web Developer: React, Node.js, CSS, frontend experience",
        0.20
    ),
    (
        "3 years web development, HTML CSS JavaScript, WordPress, PHP",
        "React Developer: modern JavaScript, component-based architecture, TypeScript",
        0.38
    ),

    # ── Weak / wrong matches (score 0.0 - 0.25) ────────────────────────────
    (
        "Chef with 8 years restaurant experience, team management, menu planning, French cuisine",
        "Software Engineer: Python, algorithms, computer science degree",
        0.02
    ),
    (
        "Graphic designer: Photoshop, Illustrator, logo design, brand identity, print media",
        "Backend Developer: Node.js, databases, server-side programming",
        0.03
    ),
    (
        "English teacher, curriculum development, classroom management, student assessment",
        "Data Scientist: machine learning, Python, statistical analysis",
        0.01
    ),
    (
        "Accountant: financial reporting, tax preparation, Excel, audit experience, CPA",
        "Mobile Developer: iOS Swift, Android Kotlin, app store deployment",
        0.02
    ),
    (
        "Nurse: patient care, clinical assessment, medication administration, hospital experience",
        "DevOps Engineer: Docker, Kubernetes, CI/CD pipelines, cloud infrastructure",
        0.01
    ),

    # ── Edge cases the model struggles with ────────────────────────────────
    (
        "Led a team of 8 engineers, architected scalable systems, mentored junior developers",
        "Engineering Manager: leadership, system design, mentoring, cross-functional collaboration",
        0.85
    ),
    (
        "Implemented neural networks from scratch, published research paper on NLP",
        "Machine Learning Engineer: deep learning, research background, NLP",
        0.90
    ),
    (
        "Self-taught programmer, GitHub portfolio with React projects, 2 years freelance",
        "Junior Frontend Developer: React, JavaScript, willingness to learn",
        0.75
    ),
    (
        "Computer science graduate, internship experience, eager to learn",
        "Senior Software Engineer: 5+ years, production systems, technical leadership",
        0.30
    ),
]


def load_from_csv(filepath):
    """
    Load training pairs from a CSV file.
    Expected columns: cv_text, job_text, score

    Example CSV row:
      "5 years Python...", "Data Scientist needed...", 0.85
    """
    import csv
    pairs = []
    with open(filepath, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            try:
                pairs.append((
                    row['cv_text'],
                    row['job_text'],
                    float(row['score'])
                ))
            except (KeyError, ValueError):
                continue
    print(f"Loaded {len(pairs)} pairs from {filepath}")
    return pairs


def generate_synthetic(n=200):
    """
    Generates synthetic training pairs by mixing and matching
    CV snippets with related and unrelated job descriptions.

    Use this when you don't have labeled data yet.
    It's not as good as real data but still improves accuracy.
    """
    cv_snippets = [
        "Python developer 3 years, Django, Flask, PostgreSQL, REST APIs",
        "React developer, TypeScript, Redux, Jest testing, CI/CD",
        "Machine learning, scikit-learn, pandas, TensorFlow, Python",
        "Node.js backend, Express, MongoDB, microservices, Docker",
        "Java Spring Boot, Hibernate, MySQL, RESTful APIs, Maven",
        "DevOps, Kubernetes, Docker, Terraform, AWS, monitoring",
        "iOS Swift 4 years, UIKit, CoreData, Xcode, App Store",
        "Android Kotlin, Jetpack Compose, MVVM, Firebase",
        "Data analyst, SQL, Power BI, Excel, statistical analysis",
        "UX designer, Figma, user research, prototyping, usability testing",
        "PHP Laravel, MySQL, Vue.js, REST APIs, 2 years experience",
        "C++ developer, embedded systems, low-level programming, real-time",
        "Cybersecurity analyst, penetration testing, SIEM, network security",
        "Cloud architect, AWS Solutions Architect, serverless, Lambda",
        "Product manager, Agile, Jira, stakeholder management, roadmap",
    ]

    job_snippets = [
        "Python Backend Developer: Django, REST APIs, database experience",
        "Frontend Engineer: React, TypeScript, modern JavaScript",
        "Data Scientist: Python, machine learning, statistical modeling",
        "Node.js Developer: backend APIs, MongoDB, scalable systems",
        "Java Developer: Spring Boot, microservices, SQL databases",
        "DevOps Engineer: containers, cloud infrastructure, automation",
        "iOS Developer: Swift, mobile apps, App Store deployment",
        "Android Developer: Kotlin, mobile development, Firebase",
        "Data Analyst: SQL, visualization tools, business intelligence",
        "UX/UI Designer: user research, prototyping, design systems",
        "PHP Developer: Laravel, web applications, database management",
        "Embedded Systems Engineer: C/C++, real-time operating systems",
        "Security Analyst: threat detection, incident response, network",
        "Cloud Engineer: AWS, infrastructure as code, serverless",
        "Product Manager: roadmap planning, agile methodology, metrics",
    ]

    pairs = []
    for i, cv in enumerate(cv_snippets):
        for j, job in enumerate(job_snippets):
            if i == j:
                score = round(random.uniform(0.80, 0.95), 2)   # same domain
            elif abs(i - j) <= 2:
                score = round(random.uniform(0.35, 0.60), 2)   # related
            else:
                score = round(random.uniform(0.02, 0.20), 2)   # unrelated

            pairs.append((cv, job, score))

    random.shuffle(pairs)
    return pairs[:n]


# ─────────────────────────────────────────────────────────────────────────────
# TRAINING
# ─────────────────────────────────────────────────────────────────────────────

def train(training_pairs, epochs=4, batch_size=16, output_path="./model-finetuned"):
    """
    Fine-tunes all-mpnet-base-v2 on the provided training pairs.

    Parameters:
        training_pairs : list of (text1, text2, score) tuples
        epochs         : how many times to train on the full dataset
                         More epochs = better fit, but risk of overfitting
                         4-6 is good for small datasets
        batch_size     : how many pairs to process at once
                         Reduce to 8 if you get memory errors
        output_path    : where to save the fine-tuned model
    """

    print(f"\n{'='*50}")
    print(f"Training on {len(training_pairs)} pairs")
    print(f"Epochs: {epochs}  |  Batch size: {batch_size}")
    print(f"Output: {output_path}")
    print(f"{'='*50}\n")

    # Load base model
    print("Loading base model...")
    model = SentenceTransformer("all-mpnet-base-v2")

    # Split into train (80%) and evaluation (20%)
    random.shuffle(training_pairs)
    split     = int(len(training_pairs) * 0.8)
    train_set = training_pairs[:split]
    eval_set  = training_pairs[split:]

    print(f"Train: {len(train_set)} pairs  |  Eval: {len(eval_set)} pairs\n")

    # Convert to InputExample format
    train_examples = [
        InputExample(texts=[cv, job], label=float(score))
        for cv, job, score in train_set
    ]

    eval_examples = [
        InputExample(texts=[cv, job], label=float(score))
        for cv, job, score in eval_set
    ]

    train_loader = DataLoader(train_examples, shuffle=True, batch_size=batch_size)

    # CosineSimilarityLoss: trains the model so that
    # similar pairs (high score) produce similar embeddings,
    # and dissimilar pairs (low score) produce different embeddings
    loss = losses.CosineSimilarityLoss(model)

    # Evaluator measures Pearson/Spearman correlation on eval set
    evaluator = EmbeddingSimilarityEvaluator.from_input_examples(
        eval_examples,
        name="cv-job-eval"
    )

    # Train
    print("Starting training...\n")
    model.fit(
        train_objectives=[(train_loader, loss)],
        evaluator=evaluator,
        epochs=epochs,
        evaluation_steps=max(1, len(train_loader) // 2),
        output_path=output_path,
        show_progress_bar=True,
        save_best_model=True,       # saves the best checkpoint automatically
    )

    print(f"\n✅ Training complete! Model saved to: {output_path}")
    print("To use the model, update matcher.py:")
    print(f'  _model = SentenceTransformer("{output_path}")')


# ─────────────────────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv",        type=str, help="Path to CSV training data file")
    parser.add_argument("--synthetic",  action="store_true", help="Add synthetic data")
    parser.add_argument("--epochs",     type=int, default=4)
    parser.add_argument("--batch-size", type=int, default=16)
    args = parser.parse_args()

    pairs = list(TRAINING_PAIRS)   # start with built-in examples

    if args.csv and os.path.exists(args.csv):
        pairs += load_from_csv(args.csv)

    if args.synthetic:
        print("Generating synthetic pairs...")
        pairs += generate_synthetic(300)

    if len(pairs) < 10:
        print("⚠️  Only built-in examples found. Adding synthetic data automatically.")
        pairs += generate_synthetic(300)

    train(pairs, epochs=args.epochs, batch_size=args.batch_size)
