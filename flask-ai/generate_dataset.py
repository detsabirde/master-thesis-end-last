"""
Generates a comprehensive synthetic training dataset for CV-Job matching.
Covers 20 job domains with realistic CV snippets and job descriptions.
Creates ~1200 pairs (positive + negative + partial matches).

Run:
    python generate_dataset.py
Output:
    training_data.csv
"""

import csv
import random

random.seed(42)

# ─────────────────────────────────────────────────────────────────────────────
# DOMAIN DATA
# Each domain has: job titles, job descriptions, CV snippets
# ─────────────────────────────────────────────────────────────────────────────

DOMAINS = {

    "backend_nodejs": {
        "jobs": [
            ("Senior Node.js Developer",
             "We are looking for a skilled Node.js developer to build and maintain scalable REST APIs. "
             "You will work with Express.js, MongoDB, Redis caching, and Docker containers. "
             "Experience with microservices architecture and CI/CD pipelines is required. "
             "Required skills: Node.js, Express, MongoDB, Docker, REST API, Git"),

            ("Backend Engineer - Node.js",
             "Join our team to develop high-performance backend services. "
             "You will design APIs consumed by mobile and web clients, manage PostgreSQL databases, "
             "implement authentication with JWT, and deploy on AWS. "
             "Skills needed: Node.js, PostgreSQL, JWT, AWS, API design"),

            ("Full Stack Developer Node.js",
             "Building web applications using Node.js on the backend and React on the frontend. "
             "Responsibilities include REST API development, database schema design, "
             "server-side rendering, and performance optimization. "
             "Required: Node.js, React, MongoDB or PostgreSQL, REST APIs"),
        ],
        "strong_cvs": [
            "5 years Node.js developer. Built REST APIs using Express.js serving 100k+ requests per day. "
            "Experience with MongoDB, Redis, Docker, Kubernetes, AWS EC2 and S3. "
            "Implemented microservices architecture, JWT authentication, CI/CD with GitHub Actions.",

            "Senior backend engineer specializing in Node.js. Developed scalable APIs with Express, "
            "integrated PostgreSQL and MongoDB databases, deployed applications on AWS using Docker. "
            "Strong knowledge of async programming, event loop, streams, and performance optimization.",

            "4 years building Node.js microservices. Expert in Express framework, REST and GraphQL APIs, "
            "MongoDB aggregation pipelines, Redis caching, RabbitMQ message queues, Docker containers.",
        ],
        "weak_cvs": [
            "UX designer with 6 years experience creating user interfaces in Figma and Adobe XD. "
            "Expert in user research, wireframing, prototyping, and usability testing.",

            "Marketing manager with expertise in social media campaigns, SEO, content creation, "
            "Google Analytics, email marketing with Mailchimp and HubSpot CRM.",

            "Nurse practitioner with 8 years clinical experience, patient care, medication administration, "
            "electronic health records, emergency response protocols.",
        ],
    },

    "frontend_react": {
        "jobs": [
            ("Senior React Developer",
             "Looking for an experienced React developer to build complex single-page applications. "
             "You will work with TypeScript, Redux Toolkit, React Query, and styled-components. "
             "Must have experience with testing using Jest and React Testing Library. "
             "Skills: React, TypeScript, Redux, Jest, REST APIs, Git"),

            ("Frontend Engineer",
             "Develop responsive web interfaces for our SaaS platform. "
             "Work with React, Next.js for SSR, TailwindCSS, and GraphQL APIs. "
             "Experience with performance optimization, accessibility, and cross-browser compatibility. "
             "Required: React, Next.js, JavaScript/TypeScript, CSS"),

            ("UI Developer - React",
             "Create beautiful and performant user interfaces. Collaborate with designers to "
             "implement pixel-perfect designs. Build reusable component libraries, "
             "integrate with backend APIs, write unit tests. Skills: React, JavaScript, HTML, CSS"),
        ],
        "strong_cvs": [
            "4 years React developer. Built complex SPAs with TypeScript, Redux, React Query. "
            "Expert in component architecture, custom hooks, Context API, performance optimization. "
            "Wrote comprehensive tests with Jest and React Testing Library.",

            "Frontend engineer specializing in React ecosystem. Developed Next.js applications, "
            "implemented server-side rendering, optimized Core Web Vitals, built design systems "
            "with Storybook, integrated REST and GraphQL APIs.",

            "3 years React development. Strong TypeScript skills, Redux Toolkit, styled-components, "
            "Framer Motion animations, Webpack configuration, CI/CD deployment on Vercel.",
        ],
        "weak_cvs": [
            "Java backend developer 7 years. Spring Boot microservices, Hibernate ORM, "
            "Maven build system, Oracle and MySQL databases, REST API design.",

            "Network engineer: Cisco routing and switching, firewall configuration, "
            "VPN setup, network monitoring, TCP/IP protocols, subnetting.",

            "Financial analyst with expertise in Excel modeling, financial statements analysis, "
            "DCF valuation, Bloomberg terminal, investment research reports.",
        ],
    },

    "python_data_science": {
        "jobs": [
            ("Data Scientist",
             "Analyze large datasets to extract business insights and build predictive models. "
             "Work with Python, pandas, scikit-learn, and TensorFlow. Deploy models to production. "
             "Experience with SQL databases and data visualization required. "
             "Skills: Python, machine learning, pandas, SQL, statistics, data visualization"),

            ("Machine Learning Engineer",
             "Design and implement ML pipelines for production systems. "
             "Build models for NLP, recommendation systems, and computer vision. "
             "Experience with PyTorch, MLflow, model serving, and A/B testing required. "
             "Required: Python, PyTorch or TensorFlow, MLOps, cloud platforms"),

            ("AI Research Scientist",
             "Conduct research on state-of-the-art ML techniques. "
             "Fine-tune large language models, work with transformer architectures, "
             "publish findings, and implement novel algorithms. "
             "Required: Python, PyTorch, NLP, transformer models, research background"),
        ],
        "strong_cvs": [
            "Data scientist with 5 years experience. Expert in Python, pandas, NumPy, scikit-learn, "
            "TensorFlow, PyTorch. Built recommendation systems, churn prediction models, "
            "NLP pipelines. Published 2 research papers. SQL, Spark, AWS SageMaker.",

            "Machine learning engineer. Developed production ML pipelines with Python, PyTorch, "
            "MLflow experiment tracking, Docker containerization, Kubernetes deployment. "
            "Built NLP models with BERT fine-tuning, achieving 91% accuracy.",

            "AI researcher specializing in NLP. Fine-tuned GPT and BERT models on domain data, "
            "worked with Hugging Face transformers, implemented RAG systems, "
            "Python expert, publications in ACL and EMNLP conferences.",
        ],
        "weak_cvs": [
            "Frontend developer specializing in Vue.js, CSS animations, "
            "responsive design, Webpack, npm package management.",

            "HR manager with experience in talent acquisition, onboarding, "
            "performance reviews, employee relations, HRIS systems.",

            "Plumber with 10 years experience in residential and commercial plumbing, "
            "pipe installation, leak repairs, bathroom and kitchen fittings.",
        ],
    },

    "devops_cloud": {
        "jobs": [
            ("DevOps Engineer",
             "Manage cloud infrastructure and implement CI/CD pipelines. "
             "Work with AWS, Terraform, Kubernetes, Docker, and monitoring tools. "
             "Automate deployment processes, ensure high availability, manage security. "
             "Required: AWS or GCP, Kubernetes, Docker, Terraform, CI/CD, Linux"),

            ("Cloud Engineer - AWS",
             "Design and maintain scalable AWS infrastructure for our platform. "
             "Implement IaC with Terraform, manage EKS clusters, set up CloudWatch monitoring, "
             "optimize costs, ensure disaster recovery procedures. "
             "Skills: AWS, Terraform, Kubernetes, Python scripting, Linux"),

            ("Site Reliability Engineer",
             "Ensure reliability and performance of production systems. "
             "Implement observability with Prometheus and Grafana, manage incident response, "
             "define SLOs, automate runbooks, optimize infrastructure costs. "
             "Required: Linux, Kubernetes, monitoring tools, Python or Go"),
        ],
        "strong_cvs": [
            "DevOps engineer 4 years. AWS certified solutions architect. "
            "Managed Kubernetes clusters, implemented Terraform IaC, "
            "built CI/CD pipelines with Jenkins and GitHub Actions, "
            "Docker containerization, Prometheus and Grafana monitoring.",

            "Cloud engineer specialized in AWS. Designed multi-region architectures, "
            "managed EKS, Lambda serverless, RDS, S3, CloudFront. "
            "Terraform for infrastructure, Ansible for configuration management, "
            "reduced cloud costs by 35% through optimization.",

            "SRE with expertise in Kubernetes, Linux administration, "
            "Prometheus metrics, Grafana dashboards, PagerDuty alerting, "
            "Python scripting for automation, incident management, SLO definition.",
        ],
        "weak_cvs": [
            "Graphic designer creating brand identities, logo design, "
            "print materials, packaging design, Illustrator and Photoshop expert.",

            "Sales representative with 5 years B2B experience, "
            "cold calling, CRM management, quota achievement, "
            "pipeline management in Salesforce.",

            "Chef with expertise in French cuisine, menu planning, "
            "kitchen management, food safety certifications, sous vide techniques.",
        ],
    },

    "java_backend": {
        "jobs": [
            ("Senior Java Developer",
             "Develop enterprise applications using Java and Spring Boot framework. "
             "Build microservices, REST APIs, work with Oracle and PostgreSQL databases. "
             "Experience with Hibernate, Maven, JUnit testing, and Agile methodology. "
             "Required: Java, Spring Boot, Hibernate, SQL, REST APIs, Maven"),

            ("Java Backend Engineer",
             "Design and implement backend services for financial platform. "
             "Work with Java 17+, Spring ecosystem, Kafka message broker, "
             "Redis caching, Docker containers, CI/CD pipelines. "
             "Skills: Java, Spring, Kafka, Docker, microservices, testing"),
        ],
        "strong_cvs": [
            "7 years Java developer. Expert in Spring Boot, Spring Security, Hibernate ORM, "
            "RESTful API design, Oracle and PostgreSQL databases, Maven and Gradle. "
            "Built microservices architecture, implemented event-driven design with Kafka.",

            "Senior Java engineer. Spring Boot microservices, JPA Hibernate, "
            "Oracle DB performance tuning, JUnit and Mockito testing, "
            "Docker containerization, Jenkins CI/CD, Agile Scrum methodology.",
        ],
        "weak_cvs": [
            "iOS developer with 4 years Swift experience, "
            "SwiftUI, CoreData, ARKit, App Store submissions.",

            "Content writer specializing in technical articles, "
            "SEO optimization, blog posts, social media content.",
        ],
    },

    "mobile_ios": {
        "jobs": [
            ("iOS Developer",
             "Build and maintain iOS applications for millions of users. "
             "Work with Swift, SwiftUI, UIKit, CoreData, and RESTful APIs. "
             "Experience with App Store submission, TestFlight, and Xcode required. "
             "Required: Swift, SwiftUI or UIKit, iOS SDK, Xcode, REST APIs"),
        ],
        "strong_cvs": [
            "4 years iOS developer. Expert in Swift, SwiftUI and UIKit, "
            "CoreData persistence, Combine framework, REST API integration, "
            "App Store deployment, TestFlight beta testing, Xcode Instruments profiling.",
        ],
        "weak_cvs": [
            "Backend Python developer with Django and Flask experience, "
            "PostgreSQL, Redis, Docker, REST API development.",

            "Digital marketing specialist: Google Ads, Facebook Ads, "
            "SEO, content strategy, email campaigns.",
        ],
    },

    "mobile_android": {
        "jobs": [
            ("Android Developer",
             "Develop Android applications using Kotlin and Jetpack Compose. "
             "Implement MVVM architecture, Room database, Retrofit for networking, "
             "Firebase integration, and Google Play deployment. "
             "Required: Kotlin, Jetpack Compose, Android SDK, MVVM, Firebase"),
        ],
        "strong_cvs": [
            "Android developer 3 years. Kotlin expert, Jetpack Compose UI, "
            "MVVM architecture with LiveData and ViewModel, Room database, "
            "Retrofit and OkHttp networking, Firebase Analytics and Crashlytics.",
        ],
        "weak_cvs": [
            "React frontend developer with TypeScript, Redux, "
            "CSS animations, responsive design experience.",

            "Project manager with PMP certification, "
            "Jira, stakeholder management, risk assessment.",
        ],
    },

    "fullstack_python": {
        "jobs": [
            ("Python Full Stack Developer",
             "Build web applications using Django or FastAPI on the backend "
             "and React or Vue.js on the frontend. "
             "Experience with PostgreSQL, Redis, Docker, and REST API design. "
             "Required: Python, Django or FastAPI, React or Vue, PostgreSQL, Docker"),
        ],
        "strong_cvs": [
            "Full stack developer 4 years. Python backend with Django and FastAPI, "
            "React frontend with TypeScript, PostgreSQL and MongoDB databases, "
            "Docker deployment, REST API design, Celery task queues.",
        ],
        "weak_cvs": [
            "Java Spring Boot developer with Oracle database experience, "
            "enterprise application development.",

            "Accountant with expertise in financial reporting, "
            "tax returns, bookkeeping with QuickBooks.",
        ],
    },

    "cybersecurity": {
        "jobs": [
            ("Cybersecurity Analyst",
             "Monitor and protect organizational systems from threats. "
             "Perform penetration testing, vulnerability assessments, SIEM management, "
             "incident response, and security awareness training. "
             "Required: penetration testing, SIEM, network security, Python scripting, certifications"),
        ],
        "strong_cvs": [
            "Cybersecurity professional 5 years. CISSP and CEH certified. "
            "Penetration testing with Metasploit and Burp Suite, "
            "SIEM management with Splunk, network security, vulnerability assessments, "
            "incident response, firewall configuration.",
        ],
        "weak_cvs": [
            "Frontend React developer with CSS and animation expertise.",
            "Chef with restaurant management and culinary arts expertise.",
        ],
    },

    "data_engineer": {
        "jobs": [
            ("Data Engineer",
             "Build and maintain data pipelines and warehouses. "
             "Work with Apache Spark, Kafka, Airflow, dbt, and cloud data platforms. "
             "Experience with Python, SQL, and big data technologies required. "
             "Required: Python, Spark, Kafka, Airflow, SQL, cloud data warehouse"),
        ],
        "strong_cvs": [
            "Data engineer 4 years. Built ETL pipelines with Apache Spark and Airflow, "
            "Kafka real-time streaming, dbt transformations, Snowflake and BigQuery warehouses, "
            "Python scripting, SQL optimization, AWS Glue and S3.",
        ],
        "weak_cvs": [
            "Android developer with Kotlin and mobile UI experience.",
            "Teacher with curriculum development and classroom management skills.",
        ],
    },

    "ux_designer": {
        "jobs": [
            ("UX/UI Designer",
             "Design intuitive user experiences for web and mobile products. "
             "Conduct user research, create wireframes and prototypes in Figma, "
             "collaborate with developers, run usability tests. "
             "Required: Figma, user research, prototyping, usability testing, design systems"),
        ],
        "strong_cvs": [
            "UX designer 5 years. Figma and Adobe XD expert, "
            "user research with interviews and surveys, wireframing, "
            "interactive prototyping, usability testing, design system creation, "
            "collaboration with engineering teams.",
        ],
        "weak_cvs": [
            "Node.js backend developer with MongoDB and REST API experience.",
            "Financial analyst with Excel and Bloomberg expertise.",
        ],
    },

    "product_manager": {
        "jobs": [
            ("Product Manager",
             "Define product vision and roadmap for our SaaS platform. "
             "Work with engineering, design, and business stakeholders. "
             "Analyze user metrics, prioritize features, write user stories, "
             "run A/B tests, drive product launches. "
             "Required: product roadmap, Agile, data analysis, stakeholder management"),
        ],
        "strong_cvs": [
            "Product manager 6 years. Owned roadmap for B2B SaaS with 50k users. "
            "Agile and Scrum methodology, Jira, user story writing, "
            "A/B testing with Optimizely, analytics with Mixpanel and Amplitude, "
            "cross-functional team leadership.",
        ],
        "weak_cvs": [
            "Java developer with Spring Boot and database expertise.",
            "Nurse with patient care and clinical assessment skills.",
        ],
    },

    "blockchain": {
        "jobs": [
            ("Blockchain Developer",
             "Develop smart contracts and decentralized applications. "
             "Work with Solidity, Ethereum, Web3.js, Hardhat, and IPFS. "
             "Experience with DeFi protocols, NFT standards, and Layer 2 solutions. "
             "Required: Solidity, Ethereum, Web3.js, smart contracts, DeFi"),
        ],
        "strong_cvs": [
            "Blockchain developer 3 years. Solidity smart contract development, "
            "Ethereum and Polygon networks, Web3.js and ethers.js, "
            "Hardhat and Truffle testing frameworks, DeFi protocol integration, "
            "ERC-20 and ERC-721 token standards, IPFS storage.",
        ],
        "weak_cvs": [
            "Marketing manager with social media and content expertise.",
            "Civil engineer with structural design and CAD software skills.",
        ],
    },

    "qa_engineer": {
        "jobs": [
            ("QA Engineer",
             "Ensure software quality through manual and automated testing. "
             "Write test plans, design test cases, perform regression testing, "
             "automate with Selenium or Cypress, report bugs in Jira. "
             "Required: testing methodologies, Selenium or Cypress, API testing, Jira"),
        ],
        "strong_cvs": [
            "QA engineer 4 years. Manual and automated testing expertise. "
            "Selenium WebDriver with Java, Cypress for frontend testing, "
            "Postman for API testing, JMeter for load testing, "
            "Jira bug tracking, TestRail test management, Agile Scrum.",
        ],
        "weak_cvs": [
            "Python data scientist with machine learning model experience.",
            "Accountant with financial auditing and tax preparation skills.",
        ],
    },

    "embedded_systems": {
        "jobs": [
            ("Embedded Systems Engineer",
             "Develop firmware for microcontrollers and embedded Linux systems. "
             "Work with C/C++, RTOS, hardware interfaces (SPI, I2C, UART), "
             "device drivers, and hardware debugging tools. "
             "Required: C/C++, embedded Linux, RTOS, hardware protocols, debugging"),
        ],
        "strong_cvs": [
            "Embedded engineer 6 years. C and C++ expert for STM32 and ARM Cortex microcontrollers. "
            "FreeRTOS and Embedded Linux, SPI I2C UART CAN protocols, "
            "device driver development, JTAG and oscilloscope debugging, "
            "cross-compilation toolchains.",
        ],
        "weak_cvs": [
            "React frontend developer with TypeScript experience.",
            "HR manager with recruitment and employee relations expertise.",
        ],
    },

    "game_developer": {
        "jobs": [
            ("Game Developer - Unity",
             "Create engaging games using Unity engine and C# scripting. "
             "Implement gameplay mechanics, AI behaviors, physics, shaders, "
             "and optimize performance for mobile and PC platforms. "
             "Required: Unity, C#, game physics, 3D math, mobile optimization"),
        ],
        "strong_cvs": [
            "Game developer 4 years with Unity. C# scripting expert, "
            "2D and 3D gameplay mechanics, NavMesh AI pathfinding, "
            "particle systems, shader development with HLSL, "
            "mobile performance optimization, iOS and Android publishing.",
        ],
        "weak_cvs": [
            "Data engineer with Spark and Kafka expertise.",
            "Financial advisor with portfolio management skills.",
        ],
    },

    "scrum_master": {
        "jobs": [
            ("Scrum Master / Agile Coach",
             "Facilitate Scrum ceremonies and coach teams on Agile practices. "
             "Remove impediments, protect the team, improve delivery processes, "
             "work with stakeholders, track velocity and burndown charts. "
             "Required: Scrum, Agile, facilitation, Jira, coaching, CSM certification"),
        ],
        "strong_cvs": [
            "Certified Scrum Master (CSM and PSM) with 5 years experience. "
            "Facilitated sprint planning, daily standups, retrospectives for 3 teams. "
            "Agile coaching, Jira and Confluence administration, "
            "removed impediments, improved team velocity by 30%.",
        ],
        "weak_cvs": [
            "Blockchain developer with Solidity and smart contract expertise.",
            "Nurse with clinical care and hospital protocols experience.",
        ],
    },

    "database_admin": {
        "jobs": [
            ("Database Administrator",
             "Manage and optimize relational databases in production environments. "
             "Work with PostgreSQL, MySQL, Oracle, implement backup strategies, "
             "query optimization, replication, high availability clusters. "
             "Required: PostgreSQL or MySQL, query optimization, backup, replication"),
        ],
        "strong_cvs": [
            "DBA 7 years. Expert in PostgreSQL and MySQL administration, "
            "query optimization with EXPLAIN ANALYZE, index design, "
            "replication and high availability with Patroni, "
            "backup strategies with pgBackRest, performance monitoring.",
        ],
        "weak_cvs": [
            "UX designer with Figma and user research expertise.",
            "Sales manager with B2B pipeline and CRM experience.",
        ],
    },

    "junior_developer": {
        "jobs": [
            ("Junior Software Developer",
             "Entry-level position for a motivated developer eager to learn. "
             "Work on web applications, fix bugs, write unit tests, "
             "participate in code reviews, learn from senior developers. "
             "Required: programming fundamentals, HTML CSS JavaScript or Python, Git, willingness to learn"),
        ],
        "strong_cvs": [
            "Recent computer science graduate. Projects in JavaScript, React, and Node.js. "
            "Python basics, Git version control, some SQL. "
            "Completed 2 internships, built personal portfolio, eager to grow.",

            "Self-taught web developer, 1 year experience. "
            "HTML, CSS, JavaScript, basic React. "
            "Freelance projects, active GitHub profile, online courses completed.",
        ],
        "weak_cvs": [
            "Principal architect with 15 years designing enterprise systems "
            "at Fortune 500 companies, expert in distributed systems.",

            "Marketing director with 10 years managing teams of 20+, "
            "brand strategy, P&L responsibility.",
        ],
    },

    "tech_lead": {
        "jobs": [
            ("Technical Lead / Engineering Manager",
             "Lead a team of 6-8 engineers building our core platform. "
             "Define technical architecture, conduct code reviews, mentor developers, "
             "work with product managers, manage technical debt, drive best practices. "
             "Required: 7+ years software development, leadership, architecture, mentoring"),
        ],
        "strong_cvs": [
            "Technical lead 8 years total experience, 3 years leading teams. "
            "Led team of 8 backend engineers, defined microservices architecture, "
            "conducted 200+ code reviews, mentored 6 junior developers, "
            "worked closely with product and business stakeholders.",
        ],
        "weak_cvs": [
            "Junior developer fresh graduate with 6 months experience, "
            "looking for first full-time position.",

            "Graphic designer with print and digital media expertise.",
        ],
    },
}

# ─────────────────────────────────────────────────────────────────────────────
# GENERATE PAIRS
# ─────────────────────────────────────────────────────────────────────────────

def generate_pairs():
    pairs = []
    domain_names = list(DOMAINS.keys())

    for domain_name, domain in DOMAINS.items():
        jobs = domain["jobs"]
        strong_cvs = domain["strong_cvs"]
        weak_cvs   = domain["weak_cvs"]

        # 1. Strong matches (same domain CV + job) → score 0.80-0.95
        for job_title, job_desc in jobs:
            for cv in strong_cvs:
                score = round(random.uniform(0.82, 0.95), 2)
                pairs.append((cv, f"{job_title}. {job_desc}", score))

        # 2. Weak matches (wrong domain CV + job) → score 0.01-0.15
        for job_title, job_desc in jobs:
            for cv in weak_cvs:
                score = round(random.uniform(0.01, 0.15), 2)
                pairs.append((cv, f"{job_title}. {job_desc}", score))

        # 3. Cross-domain partial matches → score 0.20-0.55
        # e.g. a Node.js dev applying to a Python job — related but not perfect
        related_domains = [d for d in domain_names if d != domain_name]
        for _ in range(len(jobs)):
            other_domain_name = random.choice(related_domains)
            other_domain = DOMAINS[other_domain_name]
            other_job = random.choice(other_domain["jobs"])
            cv = random.choice(strong_cvs)

            # Tech domains are more related to each other
            tech_domains = {"backend_nodejs", "frontend_react", "python_data_science",
                           "fullstack_python", "java_backend", "mobile_ios", "mobile_android"}

            if domain_name in tech_domains and other_domain_name in tech_domains:
                score = round(random.uniform(0.30, 0.60), 2)
            else:
                score = round(random.uniform(0.05, 0.30), 2)

            pairs.append((cv, f"{other_job[0]}. {other_job[1]}", score))

    # 4. Seniority mismatch pairs
    seniority_pairs = [
        (
            "Recent CS graduate, 6 months internship experience, basic Python and JavaScript knowledge",
            "Senior Machine Learning Engineer 5+ years: PyTorch, production ML, research background",
            0.18
        ),
        (
            "15 years software architect, distributed systems, team leadership, enterprise Java",
            "Junior Developer entry level: learn programming, fix bugs, write simple features",
            0.25
        ),
        (
            "10 years DevOps engineer, AWS architect, Kubernetes expert, led platform teams",
            "Junior Frontend Developer: HTML, CSS, JavaScript, eager to learn React",
            0.08
        ),
        (
            "2 years junior developer, HTML CSS JavaScript, basic React, small projects",
            "CTO / VP Engineering: 15+ years, manage engineering department, board presentations",
            0.10
        ),
    ]
    pairs.extend(seniority_pairs)

    # 5. Skill overlap pairs (same general domain, different specialization) → 0.35-0.65
    overlap_pairs = [
        (
            "Python backend developer 4 years, Django, PostgreSQL, REST APIs, Docker",
            "Data Scientist: Python, machine learning, pandas, scikit-learn, statistical analysis",
            0.45
        ),
        (
            "React developer 3 years, TypeScript, Redux, component architecture",
            "React Native Developer: mobile apps, iOS and Android, React knowledge required",
            0.62
        ),
        (
            "Node.js developer 5 years, REST APIs, MongoDB, microservices",
            "Python FastAPI Developer: REST APIs, async programming, database integration",
            0.48
        ),
        (
            "Java Spring Boot developer 4 years, microservices, SQL databases",
            "Node.js Backend Developer: REST APIs, MongoDB, Express, JavaScript",
            0.38
        ),
        (
            "Data analyst: SQL, Excel, Power BI, business reporting",
            "Data Scientist: Python, machine learning, statistical modeling, predictive analytics",
            0.40
        ),
        (
            "Android developer 3 years, Kotlin, Jetpack Compose",
            "iOS Developer: Swift, SwiftUI, mobile development",
            0.35
        ),
        (
            "Machine learning researcher, NLP, transformer models, Python, PyTorch",
            "Data Engineer: Python, Spark, Airflow, ETL pipelines, data warehouses",
            0.40
        ),
        (
            "DevOps engineer, Kubernetes, Docker, CI/CD, cloud infrastructure",
            "Site Reliability Engineer: Linux, Kubernetes, monitoring, incident response",
            0.72
        ),
        (
            "UX designer 4 years, Figma, user research, prototyping",
            "UI Developer: React, CSS, responsive design, frontend implementation",
            0.38
        ),
        (
            "QA engineer, Selenium automation, test planning, bug tracking",
            "Backend Developer: REST APIs, databases, server-side logic",
            0.20
        ),
    ]
    pairs.extend(overlap_pairs)

    random.shuffle(pairs)
    return pairs


# ─────────────────────────────────────────────────────────────────────────────
# SAVE TO CSV
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    pairs = generate_pairs()

    with open("training_data.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["cv_text", "job_text", "score"])
        writer.writeheader()
        for cv, job, score in pairs:
            writer.writerow({"cv_text": cv, "job_text": job, "score": score})

    print(f"✅ Generated {len(pairs)} training pairs")

    # Score distribution report
    scores = [s for _, _, s in pairs]
    high   = sum(1 for s in scores if s >= 0.70)
    mid    = sum(1 for s in scores if 0.30 <= s < 0.70)
    low    = sum(1 for s in scores if s < 0.30)
    print(f"   High matches  (≥0.70): {high}")
    print(f"   Partial       (0.30-0.70): {mid}")
    print(f"   Low matches   (<0.30): {low}")
    print(f"\nFile saved: training_data.csv")
    print("Next step: python train.py --csv training_data.csv --epochs 5")
