# Smart VR Classroom

Smart VR Classroom is a web application for learning Biology, Physics, and Chemistry with interactive 3D models. Students can explore lessons, try small experiments, answer quizzes, and use supported AR/VR features.

## What this project includes

- Interactive lessons for science topics
- 3D models and simple simulations
- Classroom activities and practical labs
- Quizzes and learning progress
- Optional live classroom rooms for teachers and students
- Optional WebXR support for compatible AR/VR devices

This is an educational prototype. The 3D scenes are teaching diagrams and are not a replacement for a real laboratory or medical advice.

## Run it on your computer

You need Python 3.10 or newer.

### 1. Download the project

```powershell
git clone https://github.com/singhrobin172006-cloud/smart-vr-classroom.git
cd smart-vr-classroom
```

### 2. Create a virtual environment

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux, use:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install the packages

```bash
python -m pip install -r requirements.txt
```

### 4. Start the app

```bash
python app.py
```

Open <http://127.0.0.1:5000> in your browser.

## Optional settings

Copy `.env.example` to `.env` when you need optional settings such as an AI provider key or a different host and port. Keep `.env` private. It is ignored by Git so secrets are not uploaded.

## Project layout

```text
app.py                 Flask server and API routes
practical.py           Practical activity helpers
templates/             HTML pages
static/                JavaScript, CSS, models, and browser assets
static/models/         3D model files and model credits
docs/                  Project guides and curriculum notes
tests/                 Python and browser tests
tools/                 Scripts used to build curriculum data
*.json                 Curriculum and lesson data
requirements.txt       Python packages needed by the app
```

## Learning features

1. Choose a subject and open a lesson.
2. Read the short explanation and explore the 3D model.
3. Try a classroom activity or practical lab.
4. Take the quiz and check your progress.
5. Try AR or VR only when your browser and device support WebXR.

## Tests

Python tests can be run with:

```bash
python -m pytest
```

Some browser tests in `tests/` need a running app and a browser automation setup.

## Credits and licenses

The 3D model sources and their licenses are listed in [static/models/README.md](static/models/README.md). Please read those credits before reusing the model files.

## License

No separate project license has been added yet. Until a license is added, please ask the author before redistributing the code or assets.
