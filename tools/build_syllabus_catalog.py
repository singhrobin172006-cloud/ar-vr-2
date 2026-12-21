"""Build the user-supplied 2026–27 ICSE chapter catalogue.

The attached text is treated as curriculum data. Each class/subject/theme gets one
unique visual overview; existing detailed lessons remain available underneath it.
"""
import json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
chapters={
8:{
'Biology':['Transport of Food and Minerals in Plants','Reproduction in Plants and Animals','Ecosystems','Human Body: Endocrine, Circulatory and Nervous Systems','Health and Hygiene','Food Production'],
'Chemistry':['Matter','Physical and Chemical Changes','Elements, Compounds and Mixtures','Atomic Structure','Language of Chemistry','Chemical Reactions','Hydrogen','Water','Carbon and its Compounds'],
'Physics':['Matter','Physical Quantities and Measurement','Force and Pressure','Energy','Light Energy','Heat Transfer','Sound','Electricity'],
'Mathematics':['Number System','Ratio and Proportion','Algebra','Geometry','Mensuration','Data Handling'],
'Geography':['Weather and Climate','Practical Study of Climate','Europe: Land and Resources','Europe: People and Economic Activities','Bangalore: The Silicon Valley of India','Asia: Land and Resources','Asia: People','India: Relief Features and Drainage','India: Fauna','Plantations in Kerala','Wheat Cultivation in Punjab','India: Climate']},
9:{
'Biology':['Basic Biology','Flowering Plants','Plant Physiology','Diversity in Living Organisms','Human Anatomy and Physiology','Health and Hygiene','Waste Generation and Management'],
'Chemistry':['The Language of Chemistry','Chemical Changes and Reactions','Water','Atomic Structure and Chemical Bonding','The Periodic Table','Study of the First Element: Hydrogen','Study of Gas Laws','Atmospheric Pollution'],
'Physics':['Measurements and Experimentation','Motion in One Dimension','Laws of Motion','Fluids','Heat and Energy','Light','Sound','Electricity and Magnetism'],
'Mathematics':['Pure Arithmetic','Commercial Mathematics','Algebra','Geometry','Statistics','Mensuration','Trigonometry','Co-ordinate Geometry'],
'Geography':['Our World','Structure of the Earth','Hydrosphere','Atmosphere','Pollution','Natural Regions of the World']},
10:{
'Biology':['Basic Biology','Plant Physiology','Human Anatomy and Physiology','Population','Human Evolution','Pollution'],
'Chemistry':['Periodic Properties and Variations','Chemical Bonding','Study of Acids, Bases and Salts','Analytical Chemistry','Mole Concept and Stoichiometry','Electrolysis','Metallurgy','Study of Compounds','Organic Chemistry'],
'Physics':['Force, Work, Power and Energy','Light','Sound','Electricity and Magnetism','Heat','Modern Physics'],
'Mathematics':['Commercial Mathematics','Algebra','Geometry','Mensuration','Trigonometry','Statistics','Probability'],
'Geography':['Interpretation of Topographical Maps','Map of India','Location, Extent and Physical Features','Climate','Soil Resources','Natural Vegetation','Water Resources','Mineral and Energy Resources','Agriculture','Manufacturing Industries','Transport','Waste Management']}}

profiles={
'Biology':('living system',['system','structure','pathway','response'],['Identify the parts of the living system.','Trace how material or information moves through the system.','Connect the structure of each part with its function.']),
'Chemistry':('particle process',['reactants','particles','interaction','products'],['Describe the particles or substances involved.','Follow the change from starting materials to products.','Relate the visible model to the symbolic chemistry.']),
'Physics':('cause and effect',['source','interaction','measurement','result'],['Identify the quantities and apparatus in the model.','Trace the transfer of force, energy or information.','Predict how changing one quantity affects the result.']),
'Geography':('place and process',['region','conditions','movement','impact'],['Locate the place or Earth system being studied.','Trace the physical or human process through time.','Connect resources and conditions with their effects.']),
'Mathematics':('mathematical relationship',['given','construction','relationship','result'],['Identify the known values or shapes.','Follow the construction or calculation in order.','Explain why the result follows from the relationship.'])}

def slug(value):return re.sub(r'[^a-z0-9]+','-',value.lower()).strip('-')
def label(part,subject):
 return {'system':'Whole system','structure':'Key structure','pathway':'Transport pathway','response':'System response','reactants':'Starting substances','particles':'Particle view','interaction':'Interaction','products':'Resulting substances','source':'Source or input','measurement':'Measured quantity','result':'Observed result','region':'Place or region','conditions':'Conditions','movement':'Movement or process','impact':'Outcome and impact','given':'Given information','construction':'Construction','relationship':'Key relationship'}[part]

stage_details={
'Biology':{'system':'Begin with the whole living system and identify its boundary and purpose.','structure':'This structure performs a specialised job inside the system. Its shape and position support that function.','pathway':'Follow the arrows and moving particles from their source, through the transport pathway, to the tissue or organ that receives them.','response':'The final response is produced after the transported material or nerve signal reaches its target.'},
'Chemistry':{'reactants':'Start with the substances, atoms or ions present before the change. Their amount and state set the initial conditions.','particles':'The particle view shows which atoms, molecules or ions move, collide, separate or exchange electrons.','interaction':'At this stage particles interact: bonds may break or form, ions may migrate, or energy may be transferred.','products':'End with the resulting substances or measured property. Check that atoms and charge remain accounted for.'},
'Physics':{'source':'Start where the force, vibration, light, electrical energy or heat enters the system.','interaction':'Follow how the input interacts with matter, a field, a surface or another body.','measurement':'Measure the quantity after the interaction using the stated direction, reference line and units.','result':'The output is the observed motion, image, sound, temperature or electrical effect at the end of the route.'},
'Geography':{'region':'Start by locating the region or Earth system and reading its scale and physical setting.','conditions':'These physical or human conditions control what can happen in the region.','movement':'Follow the movement of water, air, people, resources or material from origin to destination.','impact':'End by connecting that movement with its environmental, economic or social effect.'},
'Mathematics':{'given':'Start with the known values, conditions or geometric information.','construction':'Apply the operation or construction in a clear order without changing the given conditions.','relationship':'Use the theorem, formula or pattern that connects the known information to the unknown.','result':'Finish with the calculated value, constructed figure or interpretation, including the correct unit where needed.'}}

chapter_structure_overrides={
(8,'Biology','Human Body: Endocrine, Circulatory and Nervous Systems'):{
 'system':('Integrated body control','The endocrine, circulatory and nervous systems cooperate to keep the internal body stable.'),
 'structure':('Brain and endocrine glands','The brain sends fast nerve messages while endocrine glands release slower chemical hormones.'),
 'pathway':('Blood and nerve pathways','Nerves carry electrical signals to targets; blood carries hormones and materials around the body.'),
 'response':('Target-organ response','A muscle, gland or organ responds after the nerve message or hormone reaches it.')},
(9,'Biology','Human Anatomy and Physiology'):{
 'system':('Body organisation','Cells form tissues, tissues form organs, and organs cooperate in organ systems.'),
 'structure':('Major organs','The model locates the brain, chest organs, heart, digestive tract and spinal route.'),
 'pathway':('Organ connections','Blood vessels, nerves and tubes connect organs so materials and information can move.'),
 'response':('Structure supports function','Each organ performs its job because of its specialised shape, tissues and connections.')},
(10,'Biology','Human Anatomy and Physiology'):{
 'system':('Coordinated organ systems','The nervous, respiratory, circulatory and digestive systems work as one coordinated body.'),
 'structure':('Brain, lungs, heart and gut','These organs control the body, exchange gases, move blood and process nutrients.'),
 'pathway':('Blood and nerve connections','Blood transports oxygen and nutrients while nerves coordinate when organs act.'),
 'response':('Coordinated body function','The route ends when connected organs produce a controlled whole-body response.')}}

lessons=[]
for grade,subjects in chapters.items():
 for subject,names in subjects.items():
  profile,parts,objectives=profiles[subject]
  for name in names:
   lesson_id=f'icse-{grade}-{slug(subject)}-{slug(name)}'
   structures={'overview':{'name':name,'short':f'A visual overview of {name.lower()}.','detail':f'This model organizes the main ideas in the ICSE Class {grade} chapter “{name}” as a connected {profile}. Select each stage to explain the concept in order.','flow':'Explore → connect → explain','kicker':f'CLASS {grade} · {subject.upper()}','analogy':'Use the model as a map: begin with the whole idea, then follow each connected stage.'}}
   chapter_override=chapter_structure_overrides.get((grade,subject,name),{})
   part_labels=[chapter_override.get(part,(label(part,subject),))[0] for part in parts]
   for index,part in enumerate(parts,1):
    title,short=chapter_override.get(part,(label(part,subject),stage_details[subject][part]))
    before='START' if index==1 else part_labels[index-2];after='END' if index==len(parts) else part_labels[index]
    structures[part]={'name':title,'short':short,'detail':f'In “{name}”, {short} Use the animated start and end markers to keep the direction clear.','flow':f'{before} → {title} → {after}','kicker':f'{subject.upper()} CONCEPT {index}','analogy':f'Think of this as checkpoint {index} on a route through the chapter.'}
   quiz=[{'question':f'Which stage should you inspect to begin explaining {name}?','options':[structures[p]['name'] for p in parts],'answer':0,'explanation':f'Start with {structures[parts[0]]["name"].lower()}, then follow the connected stages.'},{'question':'What is the purpose of this 3D chapter model?','options':['To connect the main ideas visually','To replace every textbook detail','To show exact microscopic scale','To provide an official examination paper'],'answer':0,'explanation':'The model is a visual organizer. Detailed lessons and the textbook provide deeper treatment.'}]
   lessons.append({'id':lesson_id,'title':name,'subject':subject,'grades':[grade],'chapter':name,'syllabus_theme':name,'topic':name,'duration_minutes':12,'intro':f'Explore the ICSE Class {grade} chapter through an animated {profile}.','learning_objectives':objectives,'related_lessons':[],'model':{'type':f'curriculum-{subject.lower()}-{grade}-{slug(name)}','kind':'simulation','name':f'{name} visual concept model','label':'ANIMATED CHAPTER MODEL · RELATIONSHIPS SIMPLIFIED'},'structures':structures,'guided_flow':parts+['overview'],'quiz':quiz,'syllabus':{'status':'user-requested-coverage','source':'Attached ICSE syllabus text, 13 November 2026','section':name}})

(ROOT/'syllabus-chapters.json').write_text(json.dumps(chapters,indent=2,ensure_ascii=False),encoding='utf-8')
(ROOT/'curriculum-syllabus-2026.json').write_text(json.dumps(lessons,indent=2,ensure_ascii=False),encoding='utf-8')
print(f'Wrote {len(lessons)} class-specific chapter models.')
