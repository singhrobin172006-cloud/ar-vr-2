import json
import hashlib
import math
import os
import re
import secrets
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from flask import Flask, jsonify, render_template, request, send_file
from practical import grade_practical, EXPLANATIONS


ROOT = Path(__file__).resolve().parent
try:
    from dotenv import load_dotenv

    load_dotenv(ROOT / ".env")
except ImportError:
    pass
INSTANCE = ROOT / "instance"
DB_PATH = INSTANCE / "smartclass.db"
app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False

MODEL_ASSETS = {
    "human-heart.glb": ("human-heart.glb", False),
    "brain_human.glb": ("brain_human.glb", False),
    "human-lungs.glb": ("human-lungs.glb.gz", True),
    "human-eye.glb": ("human-eye.glb", False),
    "human-skeleton.glb": ("human-skeleton.glb", False),
    "water-molecule.glb": ("water-molecule.glb", False),
}


STRUCTURES = {
    "overview": {
        "name": "Blood circulation",
        "short": "A one-way loop through the heart, lungs, and body.",
        "detail": "The right side sends oxygen-poor blood to the lungs. After picking up oxygen, blood returns to the left side, which pumps it around the body.",
        "analogy": "Think of the heart as two pumps connected in series: one serves the lungs, and one serves the rest of the body.",
    },
    "aorta": {
        "name": "Aorta",
        "short": "The body's largest artery.",
        "detail": "The aorta carries oxygen-rich blood away from the left ventricle and distributes it to the body.",
        "analogy": "It is like the main highway leaving the heart, with smaller roads branching off to organs.",
    },
    "right-atrium": {
        "name": "Right atrium",
        "short": "Receives oxygen-poor blood returning from the body.",
        "detail": "Blood enters the right atrium through the venae cavae, then passes through a valve into the right ventricle.",
        "analogy": "Picture a collection room that receives returning mail before routing it onward.",
    },
    "left-atrium": {
        "name": "Left atrium",
        "short": "Receives oxygen-rich blood from the lungs.",
        "detail": "Pulmonary veins bring oxygen-rich blood into the left atrium. It then flows through a valve into the left ventricle.",
        "analogy": "It is the arrival lounge for freshly oxygenated blood coming back from the lungs.",
    },
    "right-ventricle": {
        "name": "Right ventricle",
        "short": "Pumps blood from the heart to the lungs.",
        "detail": "The right ventricle sends oxygen-poor blood through the pulmonary artery to the lungs, where gas exchange adds oxygen.",
        "analogy": "This pump sends blood to a service station: the lungs.",
    },
    "left-ventricle": {
        "name": "Left ventricle",
        "short": "Pumps oxygen-rich blood out to the body.",
        "detail": "The thick-walled left ventricle contracts to send oxygen-rich blood into the aorta and through the systemic circulation.",
        "analogy": "It is the high-pressure pump that sends supplies from a central depot across a large city.",
    },
}

QUIZ = [
    {"question": "Which chamber pumps oxygen-rich blood into the aorta?", "options": ["Right atrium", "Left atrium", "Right ventricle", "Left ventricle"], "answer": 3, "explanation": "The left ventricle pushes oxygen-rich blood into the aorta, which carries it around the body."},
    {"question": "Where does blood pick up oxygen?", "options": ["In the lungs", "In the aorta", "In the right atrium", "In the left ventricle"], "answer": 0, "explanation": "Blood travels to the lungs, where gas exchange adds oxygen before it returns to the left side of the heart."},
    {"question": "What is the aorta's main job?", "options": ["Bring blood back from the body", "Carry oxygen-rich blood from the heart to the body", "Carry blood from the heart to the lungs", "Add oxygen to blood"], "answer": 1, "explanation": "The aorta is the large artery that carries blood away from the left ventricle to the body."},
    {"question": "Which chamber receives blood returning from the body?", "options": ["Left atrium", "Left ventricle", "Right atrium", "Right ventricle"], "answer": 2, "explanation": "The right atrium receives oxygen-poor blood returning from the body through the venae cavae."},
    {"question": "Which sequence correctly describes blood leaving the right side?", "options": ["Right ventricle → lungs → left atrium", "Right atrium → aorta → lungs", "Left ventricle → lungs → right atrium", "Left atrium → body → right ventricle"], "answer": 0, "explanation": "The right ventricle sends blood to the lungs; oxygenated blood then returns to the left atrium."},
]

LESSONS = {
    "heart-anatomy": {
        "id": "heart-anatomy", "title": "Human heart anatomy", "subject": "Biology",
        "duration_minutes": 12, "intro": "Explore the chambers and follow blood on its journey through the body.",
        "model": {"type": "heart", "kind": "asset", "asset": "/model-assets/human-heart.glb"},
        "structures": STRUCTURES, "guided_flow": ["right-atrium", "right-ventricle", "left-atrium", "left-ventricle", "aorta", "overview"],
        "quiz": QUIZ,
    },
    "water-molecule": {
        "id": "water-molecule", "title": "The water molecule", "subject": "Chemistry",
        "duration_minutes": 10, "intro": "Inspect how two hydrogen atoms bond with one oxygen atom to make H₂O.",
        "model": {
            "type": "water-molecule", "kind": "asset", "asset": "/model-assets/water-molecule.glb",
            "name": "Water molecule, ball-and-stick model", "source": "https://3d.nih.gov/entries/14245",
            "license": "CC BY 4.0", "attribution": "ktsimouris / NIH 3D, 3DPX-014245",
        }, "guided_flow": ["oxygen", "hydrogen-a", "hydrogen-b", "overview"],
        "structures": {
            "overview": {"name": "Water molecule", "short": "H₂O has one oxygen atom bonded to two hydrogen atoms.", "detail": "A water molecule has one oxygen atom and two hydrogen atoms. The shared electrons form polar covalent bonds, giving water its bent shape.", "flow": "Oxygen + 2 hydrogen atoms → H₂O", "kicker": "MOLECULAR STRUCTURE", "analogy": "Think of oxygen as the central hub holding two hydrogen spokes at an angle."},
            "oxygen": {"name": "Oxygen atom", "short": "The larger central atom in this model.", "detail": "Oxygen shares electrons with each hydrogen atom. Its stronger attraction for shared electrons makes one end of the molecule slightly negative.", "flow": "Oxygen shares one bond with each hydrogen", "kicker": "THE CENTRAL ATOM", "analogy": "Oxygen is the hub in a small two-spoke wheel."},
            "hydrogen-a": {"name": "First hydrogen", "short": "One of the two atoms bonded to oxygen.", "detail": "Each hydrogen shares one pair of electrons with oxygen. The two hydrogen atoms sit at an angle rather than in a straight line.", "flow": "H — O — H (bent shape)", "kicker": "ONE OF TWO", "analogy": "Each hydrogen is like one side of a small V attached to oxygen."},
            "hydrogen-b": {"name": "Second hydrogen", "short": "The other hydrogen completes the H₂O molecule.", "detail": "The second hydrogen forms another polar covalent bond with oxygen. Together, the angled bonds create water's characteristic bent geometry.", "flow": "2 hydrogen atoms + 1 oxygen atom", "kicker": "COMPLETING H₂O", "analogy": "The second hydrogen is the other arm of the V-shaped molecule."},
        },
        "quiz": [
            {"question": "How many hydrogen atoms are in one water molecule?", "options": ["One", "Two", "Three", "Four"], "answer": 1, "explanation": "H₂O contains two hydrogen atoms and one oxygen atom."},
            {"question": "Which atom is shown in the center of this model?", "options": ["Hydrogen", "Carbon", "Oxygen", "Nitrogen"], "answer": 2, "explanation": "The water molecule has one central oxygen atom bonded to two hydrogens."},
            {"question": "What type of bond connects hydrogen and oxygen in water?", "options": ["Polar covalent", "Metallic", "Ionic only", "No bond"], "answer": 0, "explanation": "The atoms share electrons in polar covalent bonds."},
            {"question": "What shape do the three atoms make?", "options": ["Straight line", "Triangle", "Bent", "Square"], "answer": 2, "explanation": "The hydrogen atoms form a bent shape around oxygen."},
            {"question": "What is the chemical formula for water?", "options": ["HO", "H₂O", "O₂H₂", "H₃O"], "answer": 1, "explanation": "H₂O means two hydrogen atoms and one oxygen atom."},
        ],
    },
    "solar-system": {
        "id": "solar-system", "title": "Earth, Moon, and Sun", "subject": "Astronomy",
        "duration_minutes": 12, "intro": "Explore how Earth orbits the Sun and the Moon orbits Earth.",
        "model": {"type": "solar-system", "kind": "simulation"}, "guided_flow": ["sun", "earth", "moon", "overview"],
        "structures": {
            "overview": {"name": "Orbital system", "short": "Earth travels around the Sun while the Moon travels around Earth.", "detail": "Gravity keeps Earth in orbit around the Sun and the Moon in orbit around Earth. The model is simplified and not to scale.", "flow": "Sun ← Earth ← Moon", "kicker": "A GRAVITY-BOUND SYSTEM", "analogy": "Earth is like a runner circling a central track, while the Moon circles along with Earth."},
            "sun": {"name": "Sun", "short": "The star at the center of our solar system.", "detail": "The Sun's gravity holds the planets in orbit. It is a star that produces light and heat through nuclear fusion.", "flow": "Sun's gravity → keeps Earth in orbit", "kicker": "OUR STAR", "analogy": "The Sun is the heavy anchor at the center of the planetary system."},
            "earth": {"name": "Earth", "short": "Our planet orbits the Sun and has one natural moon.", "detail": "Earth travels around the Sun due to gravity and inertia. Its own gravity keeps the Moon in orbit.", "flow": "Earth orbits the Sun; Moon orbits Earth", "kicker": "OUR PLANET", "analogy": "Earth follows a large track around the Sun while carrying the Moon on a smaller track."},
            "moon": {"name": "Moon", "short": "Earth's natural satellite.", "detail": "The Moon is held in orbit by Earth's gravity. Its changing position relative to Earth and the Sun creates the lunar phases.", "flow": "Moon → orbits Earth", "kicker": "EARTH'S SATELLITE", "analogy": "The Moon is a smaller companion following Earth along its path around the Sun."},
        },
        "quiz": [
            {"question": "What keeps Earth in orbit around the Sun?", "options": ["Sound", "Gravity", "Wind", "Magnetism only"], "answer": 1, "explanation": "The Sun's gravity helps keep Earth in orbit."},
            {"question": "What does the Moon orbit?", "options": ["The Sun only", "Mars", "Earth", "Jupiter"], "answer": 2, "explanation": "The Moon is Earth's natural satellite."},
            {"question": "What is the Sun?", "options": ["A planet", "A moon", "A star", "An asteroid"], "answer": 2, "explanation": "The Sun is the star at the center of our solar system."},
            {"question": "Why is this classroom model marked simplified?", "options": ["It omits gravity", "The sizes and distances are not to scale", "Earth does not orbit", "The Moon is a star"], "answer": 1, "explanation": "The model illustrates relationships, not the true relative sizes and distances."},
            {"question": "Which object orbits Earth?", "options": ["The Moon", "The Sun", "Venus", "A comet every day"], "answer": 0, "explanation": "The Moon orbits Earth."},
        ],
    },
    "pendulum-motion": {
        "id": "pendulum-motion", "title": "Pendulum motion", "subject": "Physics",
        "duration_minutes": 10, "intro": "See how gravity and inertia make a pendulum swing back and forth.",
        "model": {"type": "pendulum", "kind": "simulation"}, "guided_flow": ["pivot", "bob", "gravity", "overview"],
        "structures": {
            "overview": {"name": "Pendulum motion", "short": "A suspended mass swings around a fixed pivot.", "detail": "Gravity pulls the bob downward. Inertia carries it through the lowest point, and the motion repeats. In this idealized model, friction is ignored.", "flow": "Potential energy ↔ kinetic energy", "kicker": "REPEATING MOTION", "analogy": "A pendulum trades height for speed like a child moving through a swing's arc."},
            "pivot": {"name": "Pivot point", "short": "The fixed point that supports the pendulum.", "detail": "The pendulum rod turns around the pivot. The distance from pivot to bob is the pendulum's length and affects its period.", "flow": "Fixed pivot → swinging rod", "kicker": "THE SUPPORT", "analogy": "It is the hinge on a door, allowing rotation around one stable point."},
            "bob": {"name": "Pendulum bob", "short": "The mass at the end of the rod.", "detail": "The bob has the greatest gravitational potential energy near the top of its swing and greatest speed at the bottom.", "flow": "High point: potential energy → low point: kinetic energy", "kicker": "THE MOVING MASS", "analogy": "The bob behaves like a ball rolling down and up a smooth valley."},
            "gravity": {"name": "Gravity and energy", "short": "Gravity pulls the bob toward its lowest position.", "detail": "As the bob falls, gravitational potential energy becomes kinetic energy. As it rises, kinetic energy changes back into potential energy.", "flow": "Potential energy → kinetic energy → potential energy", "kicker": "THE ENERGY CHANGE", "analogy": "Energy shifts between height and motion, like water moving downhill and back up."},
        },
        "quiz": [
            {"question": "What is the fixed support point called?", "options": ["Bob", "Pivot", "Orbit", "Wave"], "answer": 1, "explanation": "The rod swings around the fixed pivot."},
            {"question": "Where is the bob moving fastest?", "options": ["At the lowest point", "At the highest point", "It never moves", "Only at the pivot"], "answer": 0, "explanation": "As the bob passes the lowest point, much of its energy is kinetic."},
            {"question": "What force pulls the bob downward?", "options": ["Friction", "Gravity", "Sound", "Electric current"], "answer": 1, "explanation": "Gravity pulls the bob toward the lowest point."},
            {"question": "What happens to energy as the bob descends?", "options": ["Potential becomes kinetic", "Kinetic disappears", "Mass becomes light", "Energy is created"], "answer": 0, "explanation": "Gravitational potential energy changes into kinetic energy as the bob falls."},
            {"question": "What does the idealized lesson model ignore?", "options": ["The pivot", "The bob", "Friction", "Gravity"], "answer": 2, "explanation": "The idealized model ignores friction so the energy exchange is easier to see."},
        ],
    },
}


with (ROOT / "curriculum.json").open(encoding="utf-8") as curriculum_file:
    LESSONS.update({item["id"]: item for item in json.load(curriculum_file)})
with (ROOT / "curriculum-expansion.json").open(encoding="utf-8") as expansion_file:
    LESSONS.update({item["id"]: item for item in json.load(expansion_file)})
with (ROOT / "curriculum-syllabus-2026.json").open(encoding="utf-8") as syllabus_file:
    LESSONS.update({item["id"]: item for item in json.load(syllabus_file)})

with (ROOT / "syllabus-chapters.json").open(encoding="utf-8") as chapters_file:
    SYLLABUS_CHAPTERS = json.load(chapters_file)
with (ROOT / "requested-coverage.json").open(encoding="utf-8") as coverage_file:
    REQUESTED_COVERAGE = json.load(coverage_file)

ACTIVE_SUBJECTS = {"Biology", "Chemistry", "Physics"}
LESSONS = {lesson_id: lesson for lesson_id, lesson in LESSONS.items() if lesson.get("subject") in ACTIVE_SUBJECTS}
REQUESTED_COVERAGE = [item for item in REQUESTED_COVERAGE if item.get("subject") in ACTIVE_SUBJECTS]
SYLLABUS_CHAPTERS = {
    grade: {subject: chapters for subject, chapters in subjects.items() if subject in ACTIVE_SUBJECTS}
    for grade, subjects in SYLLABUS_CHAPTERS.items()
}
for requested in REQUESTED_COVERAGE:
    LESSONS[requested["lesson"]]["subject"] = requested["subject"]

# Active library: Classes 8–10, Biology, Chemistry and Physics.
LESSONS.pop("solar-system", None)
LESSONS.pop("computer-system", None)
with (ROOT / "curriculum-map.json").open(encoding="utf-8") as placement_file:
    CURRICULUM_PLACEMENTS = json.load(placement_file)

for lesson_id, lesson_data in LESSONS.items():
    placement = CURRICULUM_PLACEMENTS.get(lesson_id)
    if placement:
        lesson_data["grades"] = [placement["grade"]]
        lesson_data["chapter"] = placement["chapter"]
        lesson_data["syllabus"] = placement
    lesson_data.setdefault("chapter", "Core concepts")
    lesson_data.setdefault("topic", lesson_data["title"])
    lesson_data.setdefault("learning_objectives", [lesson_data["intro"]])
    lesson_data.setdefault("related_lessons", [])
    lesson_data["model"].setdefault("kind", "asset" if lesson_data["model"].get("asset") else "simulation")


def connect_db():
    INSTANCE.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("""CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lesson_id TEXT NOT NULL,
        score INTEGER NOT NULL,
        max_score INTEGER NOT NULL,
        duration_seconds INTEGER NOT NULL DEFAULT 0,
        learner_id TEXT NOT NULL DEFAULT 'local-demo',
        completed_at TEXT NOT NULL
    )""")
    columns = {row["name"] for row in connection.execute("PRAGMA table_info(attempts)")}
    if "learner_id" not in columns:
        connection.execute("ALTER TABLE attempts ADD COLUMN learner_id TEXT NOT NULL DEFAULT 'local-demo'")
    connection.execute("""CREATE TABLE IF NOT EXISTS concept_visits (
        learner_id TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        structure_id TEXT NOT NULL,
        visit_count INTEGER NOT NULL DEFAULT 1,
        first_visited_at TEXT NOT NULL,
        last_visited_at TEXT NOT NULL,
        PRIMARY KEY (learner_id, lesson_id, structure_id)
    )""")
    connection.execute("""CREATE TABLE IF NOT EXISTS challenge_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        learner_id TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        score INTEGER NOT NULL,
        max_score INTEGER NOT NULL,
        completed_at TEXT NOT NULL
    )""")
    connection.execute("""CREATE TABLE IF NOT EXISTS classroom_rooms (
        code TEXT PRIMARY KEY,
        lesson_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        expires_at TEXT NOT NULL
    )""")
    connection.execute("""CREATE TABLE IF NOT EXISTS practical_reports (
        id TEXT PRIMARY KEY,
        learner_id TEXT NOT NULL,
        lesson_id TEXT NOT NULL,
        report_json TEXT NOT NULL,
        completed_at TEXT NOT NULL
    )""")
    connection.execute("""CREATE TABLE IF NOT EXISTS classroom_members (
        token_hash TEXT PRIMARY KEY,
        room_code TEXT NOT NULL,
        role TEXT NOT NULL,
        joined_at TEXT NOT NULL
    )""")
    connection.execute("""CREATE TABLE IF NOT EXISTS classroom_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_code TEXT NOT NULL,
        sender_role TEXT NOT NULL,
        kind TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
    )""")
    return connection


def current_learner_id():
    raw = request.headers.get("X-Learner-ID", "local-demo")
    try:
        return str(uuid.UUID(raw))
    except (ValueError, TypeError, AttributeError):
        return "local-demo"


AI_PROVIDER_LABELS = {
    "openai": "ChatGPT / OpenAI",
    "gemini": "Gemini",
    "anthropic": "Claude",
}


def normalize_ai_provider(value):
    provider = str(value or "").strip().casefold()
    aliases = {"chatgpt": "openai", "google": "gemini", "claude": "anthropic"}
    provider = aliases.get(provider, provider)
    return provider if provider in AI_PROVIDER_LABELS else None


def preferred_ai_provider():
    return normalize_ai_provider(os.getenv("AI_PROVIDER", "openai")) or "openai"


def configured_ai_key(provider=None):
    provider = normalize_ai_provider(provider) or preferred_ai_provider()
    key_names = {
        "openai": ("OPENAI_API_KEY",),
        "gemini": ("GEMINI_API_KEY", "GOOGLE_API_KEY"),
        "anthropic": ("ANTHROPIC_API_KEY", "CLAUDE_API_KEY"),
    }
    for name in key_names[provider]:
        value = os.getenv(name, "").strip()
        if value:
            return value
    # AI_API_KEY is the single-provider setting retained for existing installs.
    if provider == preferred_ai_provider():
        return os.getenv("AI_API_KEY", "").strip()
    return ""


def configured_ai_providers():
    providers = [provider for provider in AI_PROVIDER_LABELS if configured_ai_key(provider)]
    preferred = preferred_ai_provider()
    if preferred in providers:
        providers.remove(preferred)
        providers.insert(0, preferred)
    return providers


def selected_ai_provider(requested=None):
    if requested:
        return normalize_ai_provider(requested)
    providers = configured_ai_providers()
    return providers[0] if providers else preferred_ai_provider()


def ai_model_for(provider):
    provider_env = {
        "openai": ("AI_MODEL_OPENAI", "AI_MODEL", "OPENAI_MODEL"),
        "gemini": ("GEMINI_MODEL", "AI_MODEL_GEMINI"),
        "anthropic": ("ANTHROPIC_MODEL", "AI_MODEL_ANTHROPIC"),
    }
    defaults = {
        "openai": "gpt-4.1-mini",
        "gemini": "gemini-3.8-flash",
        "anthropic": "claude-sonnet-4-6",
    }
    for name in provider_env[provider]:
        value = os.getenv(name, "").strip()
        if value:
            return value
    return defaults[provider]


def call_ai(messages, temperature=0.5, provider=None):
    provider = selected_ai_provider(provider)
    if not provider:
        return None
    key = configured_ai_key(provider)
    if not key:
        return None

    system_text = "\n\n".join(
        str(message.get("content", "")) for message in messages
        if message.get("role") in {"system", "developer"}
    )
    conversation = [message for message in messages if message.get("role") in {"user", "assistant"}]
    model = ai_model_for(provider)

    if provider == "gemini":
        model_path = quote(model, safe="-_.")
        endpoint = os.getenv("GEMINI_BASE_URL", "").strip()
        if not endpoint:
            endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model_path}:generateContent"
        elif "{model}" in endpoint:
            endpoint = endpoint.replace("{model}", model_path)
        elif not endpoint.rstrip("/").endswith(":generateContent"):
            root = endpoint.rstrip("/")
            if root.endswith("/models"):
                endpoint = f"{root}/{model_path}:generateContent"
            elif root.endswith("/v1beta") or root.endswith("/v1"):
                endpoint = f"{root}/models/{model_path}:generateContent"
            else:
                endpoint = f"{root}/v1beta/models/{model_path}:generateContent"
        payload_data = {
            "systemInstruction": {"parts": [{"text": system_text}]} if system_text else None,
            "contents": [
                {"role": "model" if message["role"] == "assistant" else "user", "parts": [{"text": message["content"]}]}
                for message in conversation
            ],
            "generationConfig": {"maxOutputTokens": 4096},
        }
        payload_data = {name: value for name, value in payload_data.items() if value is not None}
        headers = {"x-goog-api-key": key, "Content-Type": "application/json"}

        def response_parser(result):
            return "".join(
                part.get("text", "")
                for part in result.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                if isinstance(part.get("text"), str)
            )

    elif provider == "anthropic":
        endpoint = (os.getenv("ANTHROPIC_BASE_URL") or "https://api.anthropic.com/v1/messages").strip()
        root = endpoint.rstrip("/")
        if not root.endswith("/messages"):
            endpoint = root + ("/messages" if root.endswith("/v1") else "/v1/messages")
        payload_data = {
            "model": model,
            "max_tokens": 2048,
            "system": system_text,
            "messages": conversation,
        }
        headers = {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        }

        def response_parser(result):
            return "".join(
                block.get("text", "") for block in result.get("content", [])
                if block.get("type") == "text" and isinstance(block.get("text"), str)
            )

    else:
        endpoint = (os.getenv("AI_BASE_URL") or os.getenv("OPENAI_BASE_URL", "")).strip()
        if not endpoint:
            endpoint = "https://api.openai.com/v1/responses"
        endpoint_root = endpoint.rstrip("/")
        if endpoint_root.endswith("/v1"):
            endpoint = endpoint_root + "/responses"
        elif "/chat/completions" not in endpoint_root and not endpoint_root.endswith("/responses"):
            endpoint = endpoint_root + "/v1/responses"
        headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
        if "/chat/completions" in endpoint:
            payload_data = {"model": model, "messages": messages, "temperature": temperature}

            def response_parser(result):
                return result["choices"][0]["message"]["content"]
        else:
            payload_data = {
                "model": model,
                "input": [{"role": message["role"], "content": message["content"]} for message in messages],
                "temperature": temperature,
            }

            def response_parser(result):
                if isinstance(result.get("output_text"), str):
                    return result["output_text"]
                return "".join(
                    part.get("text", "")
                    for item in result.get("output", [])
                    for part in item.get("content", [])
                    if part.get("type") in {"output_text", "text"}
                )

    payload = json.dumps(payload_data).encode("utf-8")
    req = Request(endpoint, data=payload, headers=headers, method="POST")
    try:
        with urlopen(req, timeout=45) as response:
            result = json.loads(response.read().decode("utf-8"))
        answer = response_parser(result)
        return answer.strip() if isinstance(answer, str) and answer.strip() else None
    except (HTTPError, URLError, TimeoutError, KeyError, IndexError, ValueError, TypeError):
        app.logger.exception("%s AI provider request failed; using the labeled demo response", provider)
        return None


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/classroom")
def classroom():
    lesson_id = request.args.get("lesson", "heart-anatomy")
    if lesson_id not in LESSONS:
        lesson_id = "heart-anatomy"
    return render_template("classroom.html", lesson_id=lesson_id)


@app.get("/dashboard")
def dashboard():
    return render_template("dashboard.html", lessons=list(LESSONS.values()))


@app.get("/progress")
def progress_page():
    return render_template("progress.html")

@app.get("/periodic-table")
def periodic_page():
    return render_template("periodic.html")


@app.get("/physics-atlas")
def physics_atlas_page():
    return render_template("physics-atlas.html")


@app.get("/chemistry-atlas")
def chemistry_atlas_page():
    return render_template("chemistry-atlas.html")

@app.get("/studio")
def studio_page():
    return render_template("studio.html")

@app.get("/lab")
def experiment_studio():
    return render_template("lab.html")


@app.get("/api/practicals")
def practical_history():
    connection=connect_db()
    try:
        rows=connection.execute("SELECT id, report_json, completed_at FROM practical_reports WHERE learner_id=? ORDER BY completed_at DESC LIMIT 10",(current_learner_id(),)).fetchall()
    finally:connection.close()
    return jsonify({'reports':[{'id':r['id'],'completed_at':r['completed_at'],**json.loads(r['report_json'])} for r in rows],
                    'questions':[{'question':q['question'],'options':q['options']} for q in EXPLANATIONS]})


@app.post("/api/practicals")
def save_practical():
    try:report=grade_practical(request.get_json(silent=True))
    except ValueError as error:return jsonify({'error':str(error)}),400
    report_id=str(uuid.uuid4());completed_at=datetime.now(timezone.utc).isoformat(timespec='microseconds')
    connection=connect_db()
    try:
        connection.execute("INSERT INTO practical_reports VALUES (?,?,?,?,?)",(report_id,current_learner_id(),'electric-motor',json.dumps(report),completed_at))
        connection.commit()
    finally:connection.close()
    return jsonify({'id':report_id,'completed_at':completed_at,**report}),201


@app.get("/quiz")
def quiz_page():
    lesson_id = request.args.get("lesson", "heart-anatomy")
    if lesson_id not in LESSONS:
        lesson_id = "heart-anatomy"
    return render_template("quiz.html", lesson_id=lesson_id)


@app.get("/model-assets/<filename>")
def model_asset(filename):
    asset = MODEL_ASSETS.get(filename)
    if not asset:
        return jsonify({"error": "That model asset is not available."}), 404
    disk_name, compressed = asset
    path = ROOT / "static" / "models" / disk_name
    if not path.is_file():
        return jsonify({"error": "The lesson model file is missing."}), 404
    response = send_file(path, mimetype="model/gltf-binary", conditional=not compressed, max_age=3600)
    response.headers["Content-Disposition"] = f"inline; filename={filename}"
    if compressed:
        response.headers["Content-Encoding"] = "gzip"
        response.headers["Vary"] = "Accept-Encoding"
    return response


@app.get("/api/catalog")
def catalog():
    query = request.args.get("q", "").strip().casefold()
    subject = request.args.get("subject", "").strip().casefold()
    chapter = request.args.get("chapter", "").strip().casefold()
    grade = request.args.get("grade", "").strip()
    if grade and grade not in {"8", "9", "10"}:
        return jsonify({"error": "Choose Class 8, 9 or 10."}), 400
    records = []
    for item in LESSONS.values():
        if grade and int(grade) not in item["grades"]:
            continue
        if subject and item["subject"].casefold() != subject:
            continue
        if chapter and item["chapter"].casefold() != chapter:
            continue
        searchable = " ".join((item["title"], item["subject"], item["chapter"], item["topic"], item["intro"])).casefold()
        if query and query not in searchable:
            continue
        records.append({
            "id": item["id"], "title": item["title"], "subject": item["subject"],
            "chapter": item["chapter"], "topic": item["topic"], "intro": item["intro"],
            "duration_minutes": item["duration_minutes"], "model_kind": item["model"]["kind"],
            "model_name": item["model"].get("name", ""),
            "grades": item["grades"],
            "syllabus": item["syllabus"],
            "learning_objectives": item["learning_objectives"],
        })
    return jsonify({"lessons": records, "subjects": sorted({item["subject"] for item in LESSONS.values()}), "chapters": SYLLABUS_CHAPTERS})


@app.get("/api/lesson/<lesson_id>")
def lesson(lesson_id):
    lesson_data = LESSONS.get(lesson_id)
    if not lesson_data:
        return jsonify({"error": "That lesson is not available yet."}), 404
    result = dict(lesson_data)
    if lesson_id == "heart-anatomy":
        result["model"] = {
            **lesson_data["model"],
            "name": "Human Reference Atlas - Heart, Male (VH_M_Heart)",
            "component_model": "heart-section",
            "source": "https://3d.nih.gov/entries/3DPX-021000",
            "license": "CC BY 4.0",
            "attribution": "Human Reference Atlas, Heart Male (VH_M_Heart), v1.2",
            "fallback": "If the anatomical GLB cannot load, the built-in circulation schematic is shown and identified as a fallback.",
            "mesh_parts": {
                "right-atrium": ["right-cardiac-atrium"],
                "left-atrium": ["left-cardiac-atrium"],
                "right-ventricle": ["heart-right-ventricle"],
                "left-ventricle": ["heart-left-ventricle"],
            },
            "annotation_regions": {
                "aorta": {"point": [0.69, 0.91, 0.96], "label": "Aorta · concept marker"},
            },
        }
    elif lesson_id in {"brain-anatomy", "lung-anatomy", "skeletal-system"}:
        regions = {
            "brain-anatomy": {
                "cerebrum": [0.5, 0.70, 0.95], "cerebellum": [0.53, 0.30, 0.92],
                "brainstem": [0.5, 0.18, 0.94],
            },
            "lung-anatomy": {
                "trachea": [0.5, 0.90, 0.96], "bronchi": [0.5, 0.66, 0.96],
                "alveoli": [0.72, 0.45, 0.96], "diaphragm": [0.5, 0.12, 0.94],
            },
            "skeletal-system": {
                "skull": [0.5, 0.96, 0.96], "spine": [0.5, 0.54, 0.96],
                "ribs": [0.5, 0.69, 0.96], "long-bones": [0.73, 0.34, 0.96],
            },
        }[lesson_id]
        result["model"] = {
            **lesson_data["model"],
            "annotation_regions": {
                structure_id: {
                    "point": point,
                    "label": f"{lesson_data['structures'][structure_id]['name']} · approximate",
                }
                for structure_id, point in regions.items()
            },
            "part_selection_note": "This GLB has no separately named anatomy meshes; markers show approximate concept locations.",
        }
    elif lesson_id == "human-eye":
        result["model"] = {
            **lesson_data["model"],
            "mesh_parts": {
                structure_id: mesh_names
                for structure_id, mesh_names in lesson_data["model"].get("mesh_parts", {}).items()
                if structure_id != "optic-nerve"
            },
            "annotation_regions": {
                "optic-nerve": {"point": [0.5, 0.5, 0.04], "label": "Optic nerve · approximate"},
            },
            "part_selection_note": "The optic nerve is not a separate mesh in this GLB; its marker shows an approximate concept location.",
        }
    elif lesson_id == "water-molecule":
        result["model"] = {
            **lesson_data["model"],
            "mesh_parts": {"oxygen": ["oxygen-atom"], "hydrogen-a": ["hydrogen-a"], "hydrogen-b": ["hydrogen-b"]},
            "part_selection_note": "Atom spheres are separated from the source GLB geometry by disconnected mesh components.",
        }
    result["related"] = [
        {"id": related_id, "title": LESSONS[related_id]["title"], "subject": LESSONS[related_id]["subject"]}
        for related_id in lesson_data.get("related_lessons", []) if related_id in LESSONS
    ]
    return jsonify(result)


@app.post("/api/progress/concept")
def record_concept_visit():
    data = request.get_json(silent=True) or {}
    lesson_id = str(data.get("lesson_id", ""))[:80]
    structure_id = str(data.get("structure_id", ""))[:80]
    lesson_data = LESSONS.get(lesson_id)
    if not lesson_data or structure_id not in lesson_data.get("structures", {}):
        return jsonify({"error": "Unknown lesson concept."}), 400
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    connection = connect_db()
    try:
        connection.execute(
            "INSERT INTO concept_visits (learner_id, lesson_id, structure_id, visit_count, first_visited_at, last_visited_at) "
            "VALUES (?, ?, ?, 1, ?, ?) ON CONFLICT(learner_id, lesson_id, structure_id) DO UPDATE SET "
            "visit_count = visit_count + 1, last_visited_at = excluded.last_visited_at",
            (current_learner_id(), lesson_id, structure_id, now, now),
        )
        connection.commit()
        count = connection.execute(
            "SELECT COUNT(*) FROM concept_visits WHERE learner_id = ? AND structure_id <> 'overview'",
            (current_learner_id(),),
        ).fetchone()[0]
    finally:
        connection.close()
    return jsonify({"saved": True, "concepts_explored": count}), 201


@app.post("/api/progress/challenge")
def record_challenge_attempt():
    data = request.get_json(silent=True) or {}
    lesson_id = str(data.get("lesson_id", ""))[:80]
    if lesson_id not in LESSONS:
        return jsonify({"error": "Unknown lesson."}), 400
    try:
        score = int(data.get("score"))
        max_score = int(data.get("max_score"))
    except (TypeError, ValueError):
        return jsonify({"error": "A valid challenge score is required."}), 400
    if max_score < 1 or max_score > 10 or score < 0 or score > max_score:
        return jsonify({"error": "Challenge score is outside the allowed range."}), 400
    connection = connect_db()
    try:
        cursor = connection.execute(
            "INSERT INTO challenge_attempts (learner_id, lesson_id, score, max_score, completed_at) VALUES (?, ?, ?, ?, ?)",
            (current_learner_id(), lesson_id, score, max_score, datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        connection.commit()
    finally:
        connection.close()
    return jsonify({"saved": True, "attempt_id": cursor.lastrowid}), 201


def classroom_member(connection, room_code):
    raw_token = request.headers.get("X-Classroom-Token", "")
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    return connection.execute(
        "SELECT members.role, rooms.lesson_id FROM classroom_members AS members "
        "JOIN classroom_rooms AS rooms ON rooms.code = members.room_code "
        "WHERE members.token_hash = ? AND rooms.code = ? AND rooms.expires_at > ?",
        (token_hash, room_code, now),
    ).fetchone()


@app.post("/api/classrooms")
def create_classroom_room():
    data = request.get_json(silent=True) or {}
    lesson_id = str(data.get("lesson_id", ""))[:80]
    if lesson_id not in LESSONS:
        return jsonify({"error": "Choose an available lesson before starting a live room."}), 400
    now = datetime.now(timezone.utc)
    created_at = now.isoformat(timespec="seconds")
    expires_at = (now + timedelta(hours=2)).isoformat(timespec="seconds")
    connection = connect_db()
    try:
        connection.execute("DELETE FROM classroom_events WHERE room_code IN (SELECT code FROM classroom_rooms WHERE expires_at <= ?)", (created_at,))
        connection.execute("DELETE FROM classroom_members WHERE room_code IN (SELECT code FROM classroom_rooms WHERE expires_at <= ?)", (created_at,))
        connection.execute("DELETE FROM classroom_rooms WHERE expires_at <= ?", (created_at,))
        code = None
        for _ in range(8):
            candidate = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6))
            if not connection.execute("SELECT 1 FROM classroom_rooms WHERE code = ?", (candidate,)).fetchone():
                code = candidate
                break
        if code is None:
            return jsonify({"error": "Could not create a room code. Please retry."}), 503
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        connection.execute(
            "INSERT INTO classroom_rooms (code, lesson_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
            (code, lesson_id, created_at, expires_at),
        )
        connection.execute(
            "INSERT INTO classroom_members (token_hash, room_code, role, joined_at) VALUES (?, ?, 'teacher', ?)",
            (token_hash, code, created_at),
        )
        connection.commit()
    finally:
        connection.close()
    return jsonify({"code": code, "lesson_id": lesson_id, "role": "teacher", "token": token, "expires_at": expires_at}), 201


@app.post("/api/classrooms/join")
def join_classroom_room():
    data = request.get_json(silent=True) or {}
    code = re.sub(r"[^A-Z0-9]", "", str(data.get("code", "")).upper())[:6]
    if len(code) != 6:
        return jsonify({"error": "Enter the six-character classroom code."}), 400
    connection = connect_db()
    try:
        now = datetime.now(timezone.utc).isoformat(timespec="seconds")
        room = connection.execute(
            "SELECT lesson_id, expires_at FROM classroom_rooms WHERE code = ?", (code,)
        ).fetchone()
        if not room or room["expires_at"] <= now:
            return jsonify({"error": "That room code is invalid or has expired."}), 404
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        connection.execute(
            "INSERT INTO classroom_members (token_hash, room_code, role, joined_at) VALUES (?, ?, 'student', ?)",
            (token_hash, code, now),
        )
        connection.commit()
    finally:
        connection.close()
    return jsonify({"code": code, "lesson_id": room["lesson_id"], "role": "student", "token": token}), 201


@app.get("/api/classrooms/<room_code>/events")
def get_classroom_events(room_code):
    connection = connect_db()
    try:
        member = classroom_member(connection, room_code)
        if not member:
            return jsonify({"error": "This live room has expired. Join with a current code."}), 401
        try:
            after_id = max(0, int(request.args.get("after", "0")))
        except ValueError:
            after_id = 0
        rows = connection.execute(
            "SELECT id, sender_role, kind, payload_json, created_at FROM classroom_events "
            "WHERE room_code = ? AND id > ? ORDER BY id LIMIT 100",
            (room_code, after_id),
        ).fetchall()
        events = [{"id": row["id"], "role": row["sender_role"], "kind": row["kind"],
                   "payload": json.loads(row["payload_json"]), "created_at": row["created_at"]}
                  for row in rows]
    finally:
        connection.close()
    return jsonify({"lesson_id": member["lesson_id"], "role": member["role"], "events": events})


@app.post("/api/classrooms/<room_code>/events")
def post_classroom_event(room_code):
    data = request.get_json(silent=True) or {}
    kind = str(data.get("kind", ""))
    event_payload = data.get("payload")
    if not isinstance(event_payload, dict):
        event_payload = {}
    connection = connect_db()
    try:
        member = classroom_member(connection, room_code)
        if not member:
            return jsonify({"error": "This live room has expired. Join with a current code."}), 401
        lesson_data = LESSONS[member["lesson_id"]]
        payload = {}
        if kind in {"selection", "annotation"}:
            if member["role"] != "teacher":
                return jsonify({"error": "Only the teacher can lead or annotate this room."}), 403
            structure_id = str(event_payload.get("structure_id", ""))[:80]
            if structure_id not in lesson_data.get("structures", {}):
                return jsonify({"error": "That structure is not part of this lesson."}), 400
            payload = {"structure_id": structure_id}
            if kind == "annotation":
                note = str(event_payload.get("text", "")).strip()[:240]
                if not note:
                    return jsonify({"error": "Write a short note before sharing it."}), 400
                payload["text"] = note
        elif kind == "question":
            note = str(event_payload.get("text", "")).strip()[:240]
            if not note:
                return jsonify({"error": "Write a short question before sending it."}), 400
            payload = {"text": note}
        else:
            return jsonify({"error": "Unsupported live-room event."}), 400
        cursor = connection.execute(
            "INSERT INTO classroom_events (room_code, sender_role, kind, payload_json, created_at) VALUES (?, ?, ?, ?, ?)",
            (room_code, member["role"], kind, json.dumps(payload, ensure_ascii=False), datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        connection.commit()
    finally:
        connection.close()
    return jsonify({"saved": True, "event_id": cursor.lastrowid}), 201


@app.delete("/api/classrooms/<room_code>")
def leave_classroom_room(room_code):
    connection = connect_db()
    try:
        member = classroom_member(connection, room_code)
        if not member:
            return jsonify({"error": "This live room has expired or was already closed."}), 404
        token_hash = hashlib.sha256(request.headers.get("X-Classroom-Token", "").encode("utf-8")).hexdigest()
        if member["role"] == "teacher":
            connection.execute("DELETE FROM classroom_events WHERE room_code = ?", (room_code,))
            connection.execute("DELETE FROM classroom_members WHERE room_code = ?", (room_code,))
            connection.execute("DELETE FROM classroom_rooms WHERE code = ?", (room_code,))
        else:
            connection.execute("DELETE FROM classroom_members WHERE room_code = ? AND token_hash = ?", (room_code, token_hash))
        connection.commit()
    finally:
        connection.close()
    return jsonify({"closed": member["role"] == "teacher"})

def model_based_quiz(lesson_data):
    """Build application questions directly from the selectable model parts."""
    parts = [(key, value) for key, value in lesson_data.get("structures", {}).items()
             if key != "overview" and value.get("name") and (value.get("short") or value.get("detail"))]
    if len(parts) < 4:
        return [dict(item, skill="Model reasoning", difficulty="Applied") for item in lesson_data["quiz"]]
    questions = []
    stems = [
        "A learner notices this model function is failing: {clue} Which labelled part should be investigated first?",
        "During a model demonstration, the teacher gives this evidence: {clue} Which structure best explains it?",
        "A change affects the structure whose normal role is: {clue} Which model part is most directly involved?",
        "You can select only one part to test this observation: {clue} Which selection gives the strongest evidence?",
        "The model must be repaired where this process occurs: {clue} Which component should be examined?",
    ]
    skills = ["Cause and effect", "Evidence", "Application", "Model diagnosis", "Systems reasoning"]
    for index, (_, part) in enumerate(parts[:5]):
        distractors = [candidate[1]["name"] for offset in range(1, len(parts))
                       if (candidate := parts[(index + offset) % len(parts)])[1]["name"] != part["name"]][:3]
        options = [part["name"], *distractors]
        shift = index % 4
        options = options[shift:] + options[:shift]
        questions.append({
            "question": stems[index % len(stems)].format(clue=part.get("short") or part.get("detail")),
            "options": options,
            "answer": options.index(part["name"]),
            "explanation": f"The best answer is {part['name']}. {part.get('detail') or part.get('short')}",
            "skill": skills[index % len(skills)],
            "difficulty": "Applied model reasoning",
        })
    return questions


@app.get("/api/quiz")
def quiz_data():
    lesson_id = request.args.get("lesson", "heart-anatomy")
    lesson_data = LESSONS.get(lesson_id)
    if not lesson_data:
        return jsonify({"error": "That lesson is not available."}), 404
    return jsonify({"questions": model_based_quiz(lesson_data), "mode": "model", "message": "Model-based application set"})


@app.post("/api/quiz/generate")
def generate_quiz():
    data = request.get_json(silent=True) or {}
    lesson_id = str(data.get("lesson_id", "heart-anatomy"))[:80]
    lesson_data = LESSONS.get(lesson_id)
    if not lesson_data:
        return jsonify({"error": "That lesson is not available."}), 404
    topic = f"{lesson_data['title']} ({lesson_data['subject']})"
    prompt = (
        "Create exactly 5 challenging but age-appropriate multiple-choice questions about the visible 3D model for " + topic +
        ". Return only a JSON array. Each item must have question (string), options (array of 4 strings), "
        "answer (zero-based integer), explanation (string), skill (string), and difficulty (string). "
        "Use application, cause-and-effect, sequence, evidence and diagnosis questions. Avoid simple definition recall. "
        "Every explanation must connect the answer to a model structure or process. Keep facts accurate for ICSE Classes 8–10."
    )
    raw = call_ai([
        {"role": "system", "content": "You create accurate educational quizzes and return valid JSON only."},
        {"role": "user", "content": prompt},
    ], temperature=0.25)
    if raw:
        try:
            start, end = raw.find("["), raw.rfind("]")
            questions = json.loads(raw[start:end + 1])
            valid = all(
                isinstance(item.get("question"), str)
                and isinstance(item.get("options"), list) and len(item["options"]) == 4
                and isinstance(item.get("answer"), int) and not isinstance(item.get("answer"), bool)
                and 0 <= item["answer"] < 4
                and isinstance(item.get("explanation"), str)
                for item in questions
            )
            if valid and len(questions) == 5:
                return jsonify({"questions": questions, "mode": "connected", "message": "Generated for this session"})
        except (ValueError, TypeError, AttributeError):
            app.logger.exception("AI quiz response was not valid JSON")
    return jsonify({"questions": model_based_quiz(lesson_data), "mode": "model", "message": "Model-based application set (AI unavailable)"})


@app.post("/api/attempts")
def save_attempt():
    data = request.get_json(silent=True) or {}
    lesson_id = str(data.get("lesson_id", ""))[:80]
    score = data.get("score")
    max_score = data.get("max_score")
    duration = data.get("duration_seconds", 0)
    if lesson_id not in LESSONS:
        return jsonify({"error": "Unknown lesson."}), 400
    if (not isinstance(score, int) or isinstance(score, bool)
            or not isinstance(max_score, int) or isinstance(max_score, bool)
            or max_score < 1 or max_score > 20 or score < 0 or score > max_score):
        return jsonify({"error": "Score is outside the valid range."}), 400
    if not isinstance(duration, int) or isinstance(duration, bool) or duration < 0 or duration > 86400:
        return jsonify({"error": "Learning time is outside the valid range."}), 400
    connection = connect_db()
    try:
        cursor = connection.execute(
            "INSERT INTO attempts (lesson_id, score, max_score, duration_seconds, learner_id, completed_at) VALUES (?, ?, ?, ?, ?, ?)",
            (lesson_id, score, max_score, duration, current_learner_id(), datetime.now(timezone.utc).isoformat(timespec="seconds")),
        )
        connection.commit()
        attempt_id = cursor.lastrowid
    finally:
        connection.close()
    return jsonify({"saved": True, "attempt_id": attempt_id}), 201


@app.get("/api/progress")
def progress():
    connection = connect_db()
    try:
        rows = connection.execute(
            "SELECT id, lesson_id, score, max_score, duration_seconds, completed_at FROM attempts "
            "WHERE learner_id = ? ORDER BY id DESC LIMIT 12", (current_learner_id(),)
        ).fetchall()
        totals = connection.execute(
            "SELECT COUNT(*) AS attempts, "
            "COUNT(DISTINCT CASE WHEN 1.0 * score / max_score >= 0.6 THEN lesson_id END) AS lessons, "
            "COALESCE(SUM(duration_seconds), 0) AS seconds, "
            "COALESCE(AVG(100.0 * score / max_score), 0) AS average, "
            "COALESCE(SUM(max_score), 0) AS questions, "
            "COALESCE(SUM(score), 0) AS correct "
            "FROM attempts WHERE learner_id = ?", (current_learner_id(),)
        ).fetchone()
        by_lesson = connection.execute(
            "SELECT lesson_id, MAX(1.0 * score / max_score) AS best_ratio FROM attempts "
            "WHERE learner_id = ? GROUP BY lesson_id", (current_learner_id(),)
        ).fetchall()
        concepts_explored = connection.execute(
            "SELECT COUNT(*) FROM concept_visits WHERE learner_id = ? AND structure_id <> 'overview'", (current_learner_id(),)
        ).fetchone()[0]
        model_rows = connection.execute(
            "SELECT lesson_id, COUNT(DISTINCT CASE WHEN structure_id <> 'overview' THEN structure_id END) AS parts, "
            "SUM(visit_count) AS visits, MAX(last_visited_at) AS last_studied "
            "FROM concept_visits WHERE learner_id = ? GROUP BY lesson_id ORDER BY last_studied DESC LIMIT 20",
            (current_learner_id(),),
        ).fetchall()
        challenge_attempts = connection.execute(
            "SELECT COUNT(*) FROM challenge_attempts WHERE learner_id = ?", (current_learner_id(),)
        ).fetchone()[0]
    finally:
        connection.close()
    best = {row["lesson_id"]: row["best_ratio"] for row in by_lesson}
    subjects = {}
    for lesson_data in LESSONS.values():
        subject = lesson_data["subject"]
        bucket = subjects.setdefault(subject, {"subject": subject, "completed": 0, "available": 0, "progress": 0})
        bucket["available"] += 1
        if best.get(lesson_data["id"], 0) >= 0.6:
            bucket["completed"] += 1
    for bucket in subjects.values():
        bucket["progress"] = round(100 * bucket["completed"] / bucket["available"])
    activity = []
    for row in rows:
        item = dict(row)
        lesson_data = LESSONS.get(item["lesson_id"])
        if not lesson_data:
            continue
        item["title"] = lesson_data["title"]
        item["subject"] = lesson_data["subject"]
        activity.append(item)
    model_activity = []
    for row in model_rows:
        lesson_data = LESSONS.get(row["lesson_id"])
        if not lesson_data:
            continue
        model_activity.append({
            "lesson_id": row["lesson_id"], "title": lesson_data["title"], "subject": lesson_data["subject"],
            "grade": (lesson_data.get("grades") or [None])[0], "parts_explored": row["parts"],
            "visits": row["visits"], "last_studied": row["last_studied"],
        })
    recommended_data = next(
        (lesson_data for lesson_data in LESSONS.values()
         if best.get(lesson_data["id"], 0) < 0.6),
        next(iter(LESSONS.values())),
    )
    lesson_progress = [
        {"id": lesson_data["id"], "best_score": round(best.get(lesson_data["id"], 0) * 100),
         "completed": best.get(lesson_data["id"], 0) >= 0.6}
        for lesson_data in LESSONS.values()
    ]
    return jsonify({
        "recorded": True,
        "summary": {
            "lessons_completed": totals["lessons"],
            "quiz_attempts": totals["attempts"],
            "learning_minutes": math.ceil(totals["seconds"] / 60),
            "average_score": round(totals["average"]),
            "concepts_explored": concepts_explored,
            "challenge_attempts": challenge_attempts,
            "models_studied": len(model_activity),
            "questions_answered": totals["questions"],
            "correct_answers": totals["correct"],
        },
        "activity": activity,
        "model_activity": model_activity,
        "subject_progress": list(subjects.values()),
        "recommended_lesson": recommended_data["title"],
        "recommended_lesson_id": recommended_data["id"],
        "lesson_progress": lesson_progress,
    })


@app.get("/health")
def health():
    providers = configured_ai_providers()
    active_provider = selected_ai_provider()
    return jsonify({
        "status": "ok",
        "ai_configured": bool(providers),
        "ai_provider": active_provider if providers else None,
        "ai_providers": [
            {"id": provider, "label": AI_PROVIDER_LABELS[provider], "model": ai_model_for(provider)}
            for provider in providers
        ],
    })


if __name__ == "__main__":
    app.run(host=os.getenv("FLASK_HOST", "127.0.0.1"), debug=os.getenv("FLASK_DEBUG", "0") == "1")
