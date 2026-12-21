import unittest
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import app

class CurriculumTests(unittest.TestCase):
    def test_one_class_per_model_and_no_repeated_assets(self):
        self.assertGreaterEqual(len(app.LESSONS),90)
        seen=set()
        for lesson in app.LESSONS.values():
            self.assertEqual(len(lesson['grades']),1,lesson['id'])
            model=lesson['model'];key=model.get('asset') or model['type']
            self.assertNotIn(key,seen,lesson['id']);seen.add(key)
            for part in lesson['guided_flow']:
                self.assertIn(part,lesson['structures'],lesson['id'])
            if lesson['grades'][0] != 8 and lesson['syllabus']['status']!='user-requested-coverage':
                self.assertEqual(lesson['syllabus']['status'],'supplied-syllabus')
                self.assertGreaterEqual(lesson['syllabus']['page'],4)
        for requested in app.REQUESTED_COVERAGE:
            lesson=app.LESSONS[requested['lesson']]
            self.assertEqual(lesson['grades'],[requested['grade']])
            self.assertEqual(lesson['subject'],requested['subject'])
    def test_catalog_class_filters_do_not_overlap(self):
        client=app.app.test_client();seen=set()
        for grade in (8,9,10):
            response=client.get(f'/api/catalog?grade={grade}')
            self.assertEqual(response.status_code,200)
            ids={x['id'] for x in response.json['lessons']}
            self.assertFalse(seen & ids);seen |= ids
        self.assertEqual(seen,set(app.LESSONS))
    def test_component_fallbacks_are_delivered(self):
        client=app.app.test_client()
        for id in ('heart-anatomy','brain-anatomy','lung-anatomy','skeletal-system'):
            self.assertTrue(client.get('/api/lesson/'+id).json['model']['component_model'])


if __name__=='__main__': unittest.main()
