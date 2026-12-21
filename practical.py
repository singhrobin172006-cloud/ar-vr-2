"""Server-side rubric for the college demonstration motor practical."""
IDENTIFY = ('north', 'coil', 'commutator')
SLOTS = {'north': 'A', 'coil': 'B', 'south': 'C'}
PARTS = {'north','south','coil','shaft','commutator','brushes','frame','field'}
EXPLANATIONS = (
    {'question':'Why does the split-ring commutator reverse the coil current each half-turn?',
     'options':['To keep the turning effect in the same direction','To make the magnets alternate polarity','To remove the magnetic field','To stop current permanently'],
     'answer':0,'feedback':'The split ring reverses coil current each half-turn, maintaining the direction of the turning effect.'},
    {'question':'Which statement describes the energy conversion in this motor?',
     'options':['Mechanical energy becomes electrical energy only','Electrical energy becomes mechanical energy, with some losses','Magnetic energy creates unlimited electrical energy','No energy enters the motor'],
     'answer':1,'feedback':'Electrical input produces mechanical rotation. A real motor also loses energy through heating and friction.'},
)

def grade_practical(data):
    if not isinstance(data,dict):raise ValueError('An attempt object is required.')
    identify=data.get('identify');assembly=data.get('assembly');answers=data.get('explain')
    if not isinstance(identify,list) or not 3<=len(identify)<=60:raise ValueError('Complete the identification stage.')
    if not isinstance(assembly,list) or not 3<=len(assembly)<=60:raise ValueError('Complete the assembly stage.')
    if not isinstance(answers,list) or len(answers)!=2 or any(type(x) is not int or x not in range(4) for x in answers):raise ValueError('Answer both explanation questions.')
    scores={};feedback=[]
    for entries,targets,expected,field,allowed,label in (
        (identify,IDENTIFY,{k:k for k in IDENTIFY},'selected',PARTS,'Identify'),
        (assembly,tuple(SLOTS),SLOTS,'slot',{'A','B','C'},'Assemble')):
        for entry in entries:
            if not isinstance(entry,dict) or not isinstance(entry.get('target'),str) or not isinstance(entry.get(field),str) or entry['target'] not in targets or entry[field] not in allowed:raise ValueError('Invalid practical action.')
        points=0
        for target in targets:
            attempts=[x[field] for x in entries if x['target']==target]
            if not attempts or expected[target] not in attempts:raise ValueError('Finish each practical task before submitting.')
            correct=attempts[0]==expected[target];points+=10 if correct else 0
            feedback.append(f"{label} {target.replace('-', ' ')}: {'correct on first attempt' if correct else 'corrected after a mistake; practise this part again'}.")
        scores[label.lower()]=points
    scores['explain']=sum(20 for answer,question in zip(answers,EXPLANATIONS) if answer==question['answer'])
    feedback.extend(('Correct. ' if a==q['answer'] else 'Review: ')+q['feedback'] for a,q in zip(answers,EXPLANATIONS))
    reflection=data.get('reflection','')
    if not isinstance(reflection,str) or len(reflection)>1500:raise ValueError('Keep the reflection within 1,500 characters.')
    return {'score':sum(scores.values()),'max_score':100,'breakdown':scores,'feedback':feedback,'reflection':reflection,'reflection_note':'Written reflection is saved for teacher review and is not automatically graded.'}
