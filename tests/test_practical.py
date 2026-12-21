import uuid
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import app
from practical import grade_practical

def attempt():
    return {'identify':[{'target':x,'selected':x} for x in ('north','coil','commutator')], 'assembly':[{'target':x,'slot':s} for x,s in [('north','A'),('coil','B'),('south','C')]],'explain':[0,1],'reflection':'Brushes connect the supply to the rotating split ring.'}

class PracticalTests(unittest.TestCase):
    def test_rubric_and_corrections(self):
        self.assertEqual(grade_practical(attempt())['score'],100)
        a=attempt();a['identify'].insert(0,{'target':'north','selected':'south'});a['assembly'].insert(0,{'target':'coil','slot':'C'});a['explain']=[3,1]
        report=grade_practical(a)
        self.assertEqual(report['score'],60)
        self.assertEqual(report['breakdown'],{'identify':20,'assemble':20,'explain':20})
    def test_invalid_attempts(self):
        for value in [None,{},[],{'identify':[]}]:
            with self.assertRaises(ValueError):grade_practical(value)
        for key,value in [('identify',[{'target':'north','selected':[]}]*3),('assembly',[{'target':'north','slot':'X'}]*3),('explain',[True,1]),('reflection','x'*1501)]:
            a=attempt();a[key]=value
            with self.assertRaises(ValueError):grade_practical(a)
        a=attempt();a['assembly'][1]['slot']='A'
        with self.assertRaises(ValueError):grade_practical(a)
    def test_api_save_isolation_and_recomputed_score(self):
        original=app.DB_PATH
        test_path=Path(__file__).resolve().parents[1]/'tmp'/('practical-'+str(uuid.uuid4())+'.sqlite')
        test_path.parent.mkdir(exist_ok=True)
        try:
                app.DB_PATH=test_path;client=app.app.test_client()
                alice={'X-Learner-ID':'11111111-1111-4111-8111-111111111111'};bob={'X-Learner-ID':'22222222-2222-4222-8222-222222222222'}
                a=attempt();a['score']=999
                response=client.post('/api/practicals',json=a,headers=alice)
                self.assertEqual(response.status_code,201);self.assertEqual(response.json['score'],100)
                self.assertEqual(len(client.get('/api/practicals',headers=alice).json['reports']),1)
                self.assertEqual(client.get('/api/practicals',headers=bob).json['reports'],[])
                self.assertNotIn('answer',client.get('/api/practicals',headers=alice).json['questions'][0])
                self.assertEqual(client.post('/api/practicals',json={},headers=alice).status_code,400)
                self.assertEqual(client.get('/lab').status_code,200)
        finally:
            app.DB_PATH=original
            test_path.unlink(missing_ok=True)

if __name__=='__main__':unittest.main()
