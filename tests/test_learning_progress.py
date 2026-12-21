import unittest
from pathlib import Path
import sys
import uuid

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as smartclass


class LearningProgressTests(unittest.TestCase):
    def setUp(self):
        self.original_db = smartclass.DB_PATH
        self.test_db = Path(__file__).resolve().parents[1] / "tmp" / f"progress-{uuid.uuid4().hex}.db"
        smartclass.DB_PATH = self.test_db
        smartclass.DB_PATH.parent.mkdir(exist_ok=True)
        self.client = smartclass.app.test_client()
        self.headers = {"X-Learner-ID": "progress-test"}

    def tearDown(self):
        smartclass.DB_PATH = self.original_db
        test_db = getattr(self, "test_db", None)
        if test_db and test_db.exists():
            test_db.unlink()

    def test_model_study_and_question_totals_are_saved(self):
        for structure in ("overview", "aorta"):
            response = self.client.post(
                "/api/progress/concept",
                json={"lesson_id": "heart-anatomy", "structure_id": structure},
                headers=self.headers,
            )
            self.assertEqual(response.status_code, 201)
        response = self.client.post(
            "/api/attempts",
            json={"lesson_id": "heart-anatomy", "score": 3, "max_score": 5, "duration_seconds": 120},
            headers=self.headers,
        )
        self.assertEqual(response.status_code, 201)
        progress = self.client.get("/api/progress", headers=self.headers).get_json()
        self.assertEqual(progress["summary"]["models_studied"], 1)
        self.assertEqual(progress["summary"]["questions_answered"], 5)
        self.assertEqual(progress["summary"]["correct_answers"], 3)
        self.assertEqual(progress["summary"]["concepts_explored"], 1)
        self.assertEqual(progress["model_activity"][0]["lesson_id"], "heart-anatomy")

    def test_prepared_questions_use_model_reasoning(self):
        response = self.client.get("/api/quiz?lesson=heart-anatomy")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(data["mode"], "model")
        self.assertEqual(len(data["questions"]), 5)
        self.assertTrue(all(question.get("skill") and question.get("difficulty") for question in data["questions"]))
        self.assertTrue(all(len(question["options"]) == 4 for question in data["questions"]))


if __name__ == "__main__":
    unittest.main()
