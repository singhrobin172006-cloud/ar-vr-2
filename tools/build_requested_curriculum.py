"""Build the user-requested teaching coverage; these placements are not board certification."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
rows=[];coverage=[]
overviews=json.loads((ROOT/'tools/requested_overviews.json').read_text(encoding='utf-8'))
def add(id,title,subject,grade,parts,chapter=None):
    parts=[line.split('|',2) for line in parts.strip().split('\n')]
    overview=overviews[id]
    structures={'overview':{'name':title,'short':overview,'detail':overview,'kicker':'START WITH THE WHOLE MODEL'}}
    for key,name,detail in parts:structures[key]={'name':name,'short':detail,'detail':detail,'kicker':'WHAT THIS PART DOES'}
    quiz=[]
    for i,(key,name,detail) in enumerate(parts[:5]):
        options=[p[1] for p in parts if p[0]!=key][:3];options.insert(i%4,name)
        quiz.append({'question':'Which part matches this description? '+detail,'options':options,'answer':options.index(name),'explanation':detail})
    row={'id':id,'title':title,'subject':subject,'grades':[grade],'chapter':chapter or title,'topic':title,'duration_minutes':12,'intro':structures['overview']['short'],'learning_objectives':[p[2] for p in parts[:3]],'model':{'type':'course-'+id,'kind':'simulation','name':title,'label':'SELECTABLE TEACHING MODEL · SHAPES AND SPEEDS SIMPLIFIED'},'structures':structures,'guided_flow':[p[0] for p in parts]+['overview'],'related_lessons':[],'quiz':quiz}
    rows.append(row);coverage.append({'lesson':id,'grade':grade,'subject':subject,'topic':title})

add('cell-comparison','Plant and animal cells: first look','Biology',8,'''
plant|Plant cell|A plant cell has a cell wall, a membrane and a nucleus. Green plant cells also contain chloroplasts.
animal|Animal cell|An animal cell has a membrane and nucleus but no cell wall or chloroplasts.
wall|Cell wall|The firm outer wall supports a plant cell and helps it keep its shape.
vacuole|Large plant vacuole|This fluid-filled space stores cell sap and helps keep the plant cell firm.
''')
add('male-reproduction','Human male reproductive system','Biology',8,'''
testes|Testes|The testes make sperm and the hormone testosterone. They sit in the scrotum outside the main body cavity.
epididymis|Epididymis|Sperm mature and are stored in this coiled tube beside each testis.
duct|Sperm duct|The vas deferens carries sperm from the epididymis towards the urethra.
glands|Seminal vesicles and prostate|These glands add fluids to sperm to form semen. The glands are shown together as one teaching group.
urethra|Urethra and penis|The urethra passes through the penis and carries semen out of the body. Urine uses the same tube at a different time.
''')
add('female-reproduction','Human female reproductive system','Biology',8,'''
ovaries|Ovaries|The ovaries contain egg cells and produce hormones including oestrogen and progesterone.
tubes|Oviducts|These tubes carry an egg towards the uterus. Fertilisation usually happens in an oviduct.
uterus|Uterus|A fertilised egg can implant in the uterine lining and develop there during pregnancy.
cervix|Cervix|The cervix is the narrow lower opening of the uterus.
vagina|Vagina|The vagina is a muscular passage that connects the cervix to the outside of the body.
''')
add('amoeba-fission','Amoeba: binary fission','Biology',8,'''
parent|Parent amoeba|One amoeba starts the process. Its DNA is copied before division.
nuclei|Nuclear division|The copied genetic material separates into two nuclei.
cytoplasm|Cytoplasmic division|The cell membrane pinches inward while the cytoplasm separates.
daughter|Daughter amoebae|Two daughter cells form. Each receives a nucleus and cytoplasm; their shapes can change independently.
''')
add('nitrogen-cycle','Nitrogen cycle','Biology',8,'''
air|Atmospheric nitrogen|The air contains nitrogen gas, but most plants cannot use this gas directly.
fixation|Nitrogen fixation|Certain bacteria turn nitrogen gas into forms that can enter soil and living organisms.
soil|Nitrification in soil|Soil bacteria can convert ammonium into nitrites and then nitrates.
plants|Plant uptake|Roots absorb nitrogen compounds that plants use to make proteins and other substances.
decay|Decomposition|Decomposers return nitrogen from waste and dead organisms to the soil.
return|Denitrification|Some bacteria turn nitrates back into nitrogen gas, returning it to the atmosphere.
''')
add('plant-cell-detail','Inside a plant cell','Biology',9,'''
wall|Cell wall|The cellulose-rich wall supports and protects the cell outside its membrane.
membrane|Cell membrane|This thin boundary controls which substances enter and leave the cell.
nucleus|Nucleus|The nucleus contains DNA that helps control cell activities.
chloroplast|Chloroplasts|Chloroplasts contain chlorophyll and capture light energy for photosynthesis.
vacuole|Central vacuole|The large vacuole stores cell sap and helps maintain pressure against the cell wall.
mitochondria|Mitochondria|These organelles release usable energy from food during cellular respiration.
er|Endoplasmic reticulum|This membrane network helps make and move proteins and lipids.
golgi|Golgi apparatus|The Golgi modifies, sorts and packages cell products.
ribosomes|Ribosomes|Ribosomes build proteins from amino acids.
''')
add('plant-tissues','Plant tissues: three support systems','Biology',9,'''
parenchyma|Parenchyma|Living cells with relatively thin walls store substances and may carry out photosynthesis.
collenchyma|Collenchyma|Living elongated cells with unevenly thickened walls provide flexible support in growing parts.
sclerenchyma|Sclerenchyma|Cells with thick lignified walls provide strong support. Many are dead at maturity and have a narrow cavity.
''')
add('animal-tissues','Animal tissues: nerves and muscles','Biology',9,'''
neuron|Nervous tissue|Neurons receive and transmit electrical signals. The branched cell connects to a long axon.
striated|Skeletal muscle|Long fibres with visible bands usually move the skeleton under voluntary control.
smooth|Smooth muscle|Spindle-shaped cells without visible bands move materials through organs such as the gut.
cardiac|Cardiac muscle|Branched, banded cells connect through intercalated discs and contract involuntarily in the heart.
''')
add('water-cycle','Water cycle','Biology',9,'''
water|Surface water|Oceans, lakes and rivers store water that can enter the atmosphere.
evaporation|Evaporation|Liquid water gains energy and becomes water vapour.
cloud|Condensation|Water vapour cools and forms tiny droplets or ice crystals in clouds.
rain|Precipitation|Water falls from clouds as rain, snow or other forms of precipitation.
runoff|Runoff and infiltration|Water travels across land or soaks into the ground before returning to streams and other stores.
''')
add('carbon-cycle','Carbon cycle','Biology',9,'''
air|Atmospheric carbon dioxide|Carbon dioxide in the air supplies carbon for photosynthesis.
plant|Photosynthesis|Plants use carbon dioxide and water to make sugars using light energy.
animal|Feeding and respiration|Carbon passes through food chains. Living cells return carbon dioxide through respiration.
decay|Decomposition|Decomposers break down dead material and return carbon to soil and air.
fuel|Combustion|Burning carbon-containing fuels releases carbon dioxide. Long-term fossil-fuel formation is not shown to scale.
''')
add('digestive-system','Human digestive system','Biology',10,'''
mouth|Mouth and salivary glands|Teeth break food into smaller pieces. Saliva moistens it and begins starch digestion.
oesophagus|Oesophagus|Waves of muscle contraction move swallowed food down to the stomach.
stomach|Stomach|The stomach churns food and mixes it with acid and enzymes that help digest protein.
liver|Liver and gallbladder|The liver makes bile, which is stored in the gallbladder. Bile helps break fat into small droplets.
pancreas|Pancreas|The pancreas supplies digestive enzymes and alkaline fluid to the small intestine.
small-intestine|Small intestine|Most digestion is completed here and many nutrients pass into blood or lymph through the intestinal wall.
large-intestine|Large intestine and rectum|The large intestine absorbs water and salts. Remaining material is stored and removed as faeces.
''')
add('reflex-arc','Reflex arc: a rapid response','Biology',10,'''
receptor|Skin receptor|A receptor detects a stimulus such as heat and starts a nerve signal.
sensory|Sensory neuron|This neuron carries the signal towards the spinal cord.
relay|Relay neuron in spinal cord|Connections inside the spinal cord pass the signal towards a motor neuron. The brain can also receive information about the event.
motor|Motor neuron|This neuron carries a signal from the spinal cord towards a muscle.
effector|Muscle effector|The muscle contracts to move the body part away. This simplified withdrawal reflex does not require a conscious decision first.
''')
add('reflection-laws','Laws of reflection','Physics',8,'''
incident|Incident ray|This ray travels towards the reflecting surface.
mirror|Plane mirror|The smooth surface reflects light back into the same medium.
normal|Normal|This imaginary line is at right angles to the mirror at the point where light hits it.
reflected|Reflected ray|The angle of reflection equals the angle of incidence. Both angles are measured from the normal.
''')
add('candle-flame','Inside a candle flame','Physics',8,'''
wick|Wick and wax|Melted wax rises through the wick and vaporises. Wax vapour is the main fuel for the flame.
inner|Inner dark zone|This region contains unburnt wax vapour and is relatively cool.
middle|Luminous yellow zone|Incomplete combustion leaves hot carbon particles that glow yellow.
outer|Outer zone|More complete combustion occurs where oxygen is more available. This thin outer region is the hottest zone.
''')
add('motion-graphs','Distance–time and velocity–time graphs','Physics',9,'''
distance|Distance–time graph|For uniform speed, distance rises in a straight line. Its slope gives speed.
velocity|Velocity–time graph|The illustrated straight rising line shows constant acceleration. Its slope gives acceleration.
area|Area under velocity graph|For this positive-velocity example, the area under the graph gives displacement.
axes|Graph axes and units|Time is on the horizontal axis. Distance and velocity need different vertical units; these two plots are separate examples.
''')
add('spherical-mirrors','Concave and convex mirror rays','Physics',10,'''
concave|Concave mirror|A concave mirror curves inward. Rays close to its axis and parallel to it reflect towards a real focus.
convex|Convex mirror|A convex mirror curves outward. Reflected parallel rays spread out as if they came from a virtual focus behind it.
real-focus|Real focus|Reflected rays actually meet at a real focus in front of the concave mirror.
virtual-focus|Virtual focus|Dotted backward extensions meet behind the convex mirror; light does not travel along these extensions.
''')
add('electric-generator','Electric generator','Physics',10,'''
magnet|Magnetic poles|The north and south poles provide a magnetic field across the rotating coil.
coil|Rotating coil|Turning the coil changes the magnetic flux through it and induces an emf.
rings|Slip rings and brushes|Two continuous slip rings maintain contact with stationary brushes in this simplified AC generator.
output|Alternating output|The induced emf changes sign each half-turn. The sine-wave display is an idealised example.
''')
add('copper-electroplating','Copper electroplating','Chemistry',8,'''
anode|Copper anode (+)|Copper atoms at the positive electrode lose electrons and enter solution as copper ions.
cathode|Object cathode (−)|Copper ions gain electrons at the negative object and form a copper coating.
solution|Copper-ion solution|The electrolyte contains mobile ions that carry charge through the solution.
supply|DC power supply|The external supply drives the non-spontaneous transfer of copper to the object.
''')
add('coal-distillation','Destructive distillation of coal','Chemistry',8,'''
coal|Coal in a sealed tube|Coal is heated with little or no air. It decomposes rather than simply burning.
heat|Heat source|Heating drives the decomposition. This is a teacher-supervised apparatus diagram, not a home experiment.
tar|Coal tar and ammoniacal liquor|Cooling the vapours produces liquid mixtures that can be collected.
gas|Coal gas|Some products remain gaseous after cooling and pass into the gas collection route.
coke|Coke residue|A carbon-rich solid remains in the heated container.
''')
add('sublimation','Separation by sublimation','Chemistry',9,'''
mixture|Solid mixture|A sublimable solid is mixed with a non-subliming material such as sand.
heat|Gentle heating|The sublimable component changes from solid directly to vapour.
funnel|Cool funnel surface|Vapour reaches the cooler funnel and deposits as solid crystals.
residue|Non-subliming residue|The other solid remains in the dish, separating the two components.
''')
add('chromatography','Paper chromatography','Chemistry',9,'''
paper|Chromatography paper|The paper provides a stationary phase along which dissolved substances separate.
solvent|Solvent|The mobile phase rises through the paper by capillary action.
spot|Sample on baseline|The original sample is placed above the solvent level so it is carried up rather than washed into the reservoir.
bands|Separated spots|Components travel different distances because they interact differently with the solvent and paper.
''')
add('particle-states','Particles in solids, liquids and gases','Chemistry',9,'''
solid|Solid|Particles stay close together and vibrate about fixed positions. Solids keep a definite shape and volume.
liquid|Liquid|Particles remain close but move past one another. A liquid has a definite volume but takes the container shape.
gas|Gas|Particles are far apart and move through the container. A gas expands to fill available space.
''')
add('steam-metal','Action of steam on hot iron','Chemistry',10,'''
steam|Steam source|Water is heated to supply steam, which passes towards the heated metal.
iron|Hot iron|Heated iron reacts with steam to form iron oxide and hydrogen: 3Fe + 4H₂O → Fe₃O₄ + 4H₂.
oxide|Iron oxide|Magnetite, Fe₃O₄, forms on the metal during this reaction.
hydrogen|Hydrogen collection|Hydrogen passes into the collection system. This hazardous heated setup is shown only as a supervised teaching diagram.
''')
add('soap-micelle','Soap: formation of a micelle','Chemistry',10,'''
grease|Grease droplet|Grease does not mix well with water. Soap surrounds a small grease droplet.
tails|Water-repelling tails|The hydrocarbon tails point inward towards the grease.
heads|Water-attracting heads|The ionic heads face outward towards the surrounding water.
water|Surrounding water|The coated droplets can remain dispersed in water and be washed away.
''')
add('ph-scale','pH scale and indicator colours','Chemistry',10,'''
acid|Acidic: pH below 7|Lower pH means a more acidic aqueous solution at ordinary classroom conditions. Universal indicator is typically red through yellow here.
neutral|Neutral: pH 7 at 25°C|A neutral solution at 25°C has equal hydrogen-ion and hydroxide-ion concentrations. Universal indicator is usually green.
alkali|Alkaline: pH above 7|Higher pH means more alkaline conditions. Universal indicator typically changes through blue to purple; exact colours depend on the indicator.
''')
add('quadrilaterals','Types of quadrilaterals','Mathematics',8,'''
square|Square|All four sides are equal and all four angles are right angles.
rectangle|Rectangle|All four angles are right angles. Opposite sides are equal and parallel.
rhombus|Rhombus|All four sides are equal and opposite sides are parallel; its angles need not be right angles.
parallelogram|Parallelogram|Both pairs of opposite sides are parallel and equal.
trapezium|Trapezium|This example has one pair of parallel sides. Definitions may differ between textbooks.
kite|Kite|Two pairs of adjacent sides are equal. The drawing shows a kite that is not a rhombus.
''')
add('pie-chart','Pie charts: parts of a whole','Mathematics',8,'''
half|50% sector|Half the total corresponds to a central angle of 180 degrees.
quarter|25% sector|One quarter corresponds to 90 degrees.
small|15% sector|Fifteen percent corresponds to 54 degrees: 0.15 × 360.
tiny|10% sector|Ten percent corresponds to 36 degrees. All four sectors together add to 360 degrees.
''')
add('prisms-pyramids','Prisms and pyramids','Mathematics',8,'''
prism|Triangular prism|A prism has two congruent parallel ends and side faces joining corresponding edges.
pyramid|Square pyramid|A pyramid has one base and triangular faces meeting at an apex.
ends|Prism end faces|Both triangular ends have the same shape and area.
apex|Pyramid apex|The apex is the point where all triangular side faces meet.
''')
add('triangle-congruence','Triangle congruence: SSS, SAS, ASA, RHS','Mathematics',9,'''
sss|SSS|Three matching pairs of side lengths determine congruent triangles.
sas|SAS|Two matching pairs of sides and the included angle determine congruent triangles.
asa|ASA|Two matching pairs of angles and the included side determine congruent triangles.
rhs|RHS|For right triangles, matching hypotenuse lengths and one other corresponding side determine congruence.
''')
add('circle-angles','Angles subtended by an arc','Mathematics',9,'''
circle|Circle and common arc|Both highlighted angles stand on the same pair of endpoints on the circle.
central|Angle at the centre|The angle at the centre is twice the angle at the circumference standing on the same arc.
circumference|Angle at the circumference|The point on the circumference lies on the opposite arc in this example.
chord|Common chord|The chord joins the two endpoints that define the highlighted arc.
''')
add('histogram-polygon','Histogram and frequency polygon','Mathematics',9,'''
bars|Histogram bars|Adjacent bars represent equal-width class intervals in this example. Their heights show frequencies 2, 5, 8, 4 and 1.
polygon|Frequency polygon|Straight lines join the points above the class midpoints; these points use the same frequencies as the bars.
axes|Axes and class intervals|The horizontal axis shows 0–10, 10–20, 20–30, 30–40 and 40–50. The vertical axis shows frequency.
''')
add('ogive','Cumulative frequency curves','Mathematics',10,'''
less|Less-than ogive|Cumulative totals 0, 2, 7, 15, 19 and 20 are plotted at upper class boundaries.
more|More-than ogive|Totals 20, 18, 13, 5, 1 and 0 are plotted at the lower boundaries of the same classes.
median|Median estimate|The crossing gives a grouped-data estimate of the median. For these data it is about 23.75.
axes|Axes and sample data|There are 20 observations in equal-width classes from 0 to 50. Points are joined with straight segments in this teaching example.
''')
add('farming-types','Types of farming','Geography',8,'''
subsistence|Subsistence farming|Most produce is grown for the farmer and family to use.
commercial|Commercial farming|Crops or livestock are mainly produced for sale.
intensive|Intensive farming|High inputs of labour or other resources are used on a relatively small area.
plantation|Plantation farming|A large farm specialises in a commercial crop such as tea, coffee or rubber. These categories can overlap.
''')
add('india-physical','Physical regions of India','Geography',9,'''
himalayas|Himalayas|The northern mountain system includes high young fold mountains. The raised ridges show their broad position, not exact elevation.
plains|Northern plains|Broad lowlands built largely from river-borne sediments lie south of the Himalayas.
plateau|Peninsular plateau|The older plateau covers much of peninsular India and includes the Deccan region.
coast|Coasts and surrounding seas|The Arabian Sea lies west of the peninsula and the Bay of Bengal to its east. The outline is generalised and is not an authoritative boundary map.
''')
add('indian-monsoon','Indian monsoon: seasonal winds','Geography',9,'''
ocean|Ocean moisture|Winds travelling over warm seas can carry moisture towards land.
summer|Southwest monsoon|In the summer season, moist winds reach India from the southwest, with Arabian Sea and Bay of Bengal branches.
mountains|Relief and rainfall|Rising air cools over high ground such as the Western Ghats and Himalayan region, encouraging rainfall.
winter|Northeast seasonal flow|Seasonal circulation changes as the land cools. Winds from the northeast can bring rain to parts of the southeast coast after crossing the Bay of Bengal.
''')
add('india-soils','India: major soil regions','Geography',10,'''
alluvial|Alluvial soils|Extensive alluvial soils occur across northern river plains and in many coastal and river deposits.
black|Black soils|Black soils are widespread in parts of the Deccan region and are associated with weathered basalt.
red|Red and yellow soils|These soils occur across many eastern and southern plateau areas. Colour reflects iron compounds and soil conditions.
laterite|Laterite soils|Laterite develops in warm, wet conditions with strong leaching, including parts of the western and eastern uplands.
arid|Arid soils|Dry northwestern regions contain arid soils. The highlighted zones show broad examples, not a surveyed soil boundary map.
''')
add('india-crops','India: rice and wheat regions','Geography',10,'''
rice-east|Rice: eastern plains|Rice is widely grown in eastern India, including West Bengal and neighbouring river plains.
rice-south|Rice: southern deltas|Irrigated deltas and lowlands in southern India are important rice-growing areas.
wheat-northwest|Wheat: northwestern plains|Punjab, Haryana and western Uttar Pradesh are major wheat-growing areas.
wheat-central|Wheat: central India|Madhya Pradesh is another major wheat-growing region. These are representative regions, not current production rankings.
''')
add('india-minerals','India: iron ore and coal locations','Geography',10,'''
iron-odisha|Iron ore: Odisha belt|The Odisha mineral belt includes important iron-ore deposits around the Keonjhar and Mayurbhanj areas.
iron-bailadila|Iron ore: Bailadila|Bailadila in Chhattisgarh is a major iron-ore mining area.
coal-jharia|Coal: Jharia|Jharia in Jharkhand is a major coalfield, particularly associated with coking coal.
coal-raniganj|Coal: Raniganj|The Raniganj coalfield lies mainly in West Bengal. Pins are representative geographic locations, not mine boundaries.
''')
add('india-transport','India: major seaports and airports','Geography',10,'''
mumbai-port|Mumbai port|Mumbai is a major seaport on the western coast.
chennai-port|Chennai port|Chennai is a major seaport on the southeastern coast.
visakhapatnam|Visakhapatnam port|Visakhapatnam is a major seaport on the eastern coast in Andhra Pradesh.
kochi|Cochin port|Cochin port serves the southwestern coast in Kerala.
delhi-airport|Delhi airport|Indira Gandhi International Airport is a major airport serving the national capital region.
mumbai-airport|Mumbai airport|Chhatrapati Shivaji Maharaj International Airport serves Mumbai. Its pin is offset slightly from the nearby port for readability.
chennai-airport|Chennai airport|Chennai International Airport serves the southeastern metropolitan region; its pin is offset from the port.
kolkata-airport|Kolkata airport|Netaji Subhas Chandra Bose International Airport serves Kolkata and eastern India.
''')
add('cell-structure','Inside an animal cell','Biology',9,'''
membrane|Cell membrane|The flexible membrane controls which substances enter and leave the cell.
cytoplasm|Cytoplasm|This is the material inside the membrane, outside the nucleus, where many cell reactions occur.
nucleus|Nucleus|The nucleus contains DNA that helps control cell activities.
mitochondria|Mitochondria|Mitochondria release usable energy from food during cellular respiration.
er|Endoplasmic reticulum|This membrane network helps make and transport proteins and lipids.
golgi|Golgi apparatus|The Golgi modifies, sorts and packages cell products.
ribosomes|Ribosomes|Ribosomes build proteins from amino acids.
lysosome|Lysosomes|These small sacs contain enzymes that break down unwanted material.
''')
add('soil-profile','Soil profile: layers below our feet','Geography',8,'''
humus|Organic layer|Dead leaves and other organic material collect at the surface and are broken down by decomposers.
topsoil|Topsoil (A horizon)|Topsoil contains mineral particles, humus and many living organisms. Most fine roots grow here.
subsoil|Subsoil (B horizon)|Materials such as clay and iron compounds may accumulate below the topsoil.
parent|Weathered parent material|Partly broken rock supplies mineral material as soil develops.
bedrock|Bedrock|Solid rock lies beneath the weathered layers. Not every soil profile has all these layers clearly developed.
''')
add('trig-height','Angles of elevation and depression','Mathematics',10,'''
object|Height and vertical object|The vertical side represents a tower or other object whose height may be calculated.
horizontal|Horizontal reference lines|Angles of elevation and depression are measured from horizontal lines, not from vertical ones.
elevation|Angle of elevation|From the lower observer, the line of sight slopes upward towards the top of the object.
depression|Angle of depression|From the upper observer, the line of sight slopes downward. With parallel horizontals, the two illustrated angles are equal.
''')
add('optics-basics','Converging and diverging lens rays','Physics',10,'''
converging|Converging lens|A convex lens in air brings parallel rays close to its axis towards a real focus on the far side.
diverging|Diverging lens|A concave lens in air spreads parallel rays apart as if they came from a virtual focus on the near side.
real|Real focus|Light rays actually meet at this point after passing through the converging lens.
virtual|Virtual focus|Backward extensions of diverging rays meet here; the light itself does not travel along those extensions.
''')
# Replace broad existing cards with the requested, more specific teaching model.
add('distillation-lab','Fractional distillation','Chemistry',9,'''
flask|Heated liquid mixture|The flask contains miscible liquids with different boiling behaviour.
column|Fractionating column|Repeated vaporisation and condensation enrich the rising vapour in the more volatile component.
condenser|Water-cooled condenser|Vapour loses heat here and condenses. Cooling water enters at the lower connection and leaves at the upper connection.
receiver|Receiver|The condensed distillate is collected here. This apparatus is illustrative and is not an unsupervised experiment guide.
''')
add('electric-circuits','Series and parallel circuits','Physics',10,'''
series|Series circuit|Components share one path, so the same current passes through each component.
parallel|Parallel circuit|Separate branches connect across the same two supply points and have the same voltage across them.
source|Batteries|Each example has its own battery. The two demonstrations are not connected to one another.
load|Resistors|Series resistances add. Adding a parallel branch reduces the equivalent resistance for positive resistors.
''')
add('magnetism','Bar magnet and solenoid fields','Physics',10,'''
north|North pole|Outside a magnet, field lines are drawn leaving the north pole.
south|South pole|Outside the magnet, field lines enter the south pole and continue through the magnet in a closed loop.
field|Bar-magnet field lines|The curves show field direction and shape. They are a diagram of an invisible field, not physical wires.
electromagnet|Current-carrying solenoid|Many turns of wire produce a field resembling a bar magnet, with a nearly uniform field inside a long solenoid.
''')
add('mensuration-solids','Combined solids: cylinder, cone and hemisphere','Mathematics',10,'''
cylinder|Cylinder|The middle cylinder has volume πr²h. Its radius matches the adjoining parts in this composite solid.
cone|Cone|The top cone has volume one third of πr²h for its own height.
hemisphere|Hemisphere|The lower hemisphere has volume two thirds of πr³.
joins|Internal joining faces|The circular joining faces are inside the combined solid and are excluded from its external surface area.
''')
elements=[('h','Hydrogen',1,[1]),('he','Helium',2,[2]),('li','Lithium',3,[2,1]),('be','Beryllium',4,[2,2]),('b','Boron',5,[2,3]),('c','Carbon',6,[2,4]),('n','Nitrogen',7,[2,5]),('o','Oxygen',8,[2,6]),('f','Fluorine',9,[2,7]),('ne','Neon',10,[2,8]),('na','Sodium',11,[2,8,1]),('mg','Magnesium',12,[2,8,2]),('al','Aluminium',13,[2,8,3]),('si','Silicon',14,[2,8,4]),('p','Phosphorus',15,[2,8,5]),('s','Sulfur',16,[2,8,6]),('cl','Chlorine',17,[2,8,7]),('ar','Argon',18,[2,8,8])]
add('atomic-structure','Bohr shell models: first 18 elements','Chemistry',9,'\n'.join(f'{id}|{name} ({z})|A neutral {name.lower()} atom has {z} protons and {z} electrons. Its school-level shell distribution is {", ".join(map(str,shells))}. Circular orbits are a simplified representation, not literal electron paths.' for id,name,z,shells in elements))
# Preserve original content but honour the new requested class and subject placement.
reuse=[('human-eye',8,'Physics'),('lung-anatomy',10,'Biology'),('flower',10,'Biology'),('earth-layers',8,'Geography'),('soil-profile',8,'Geography'),('heart-anatomy',10,'Biology'),('brain-anatomy',10,'Biology'),('nephron',10,'Biology'),('neuron',10,'Biology'),('leaf-section',10,'Biology'),('cell-structure',9,'Biology'),('wave-lab',9,'Physics'),('prism-dispersion',10,'Physics'),('optics-basics',10,'Physics'),('electrolysis',10,'Chemistry'),('electric-motor',10,'Physics'),('coordinate-space',9,'Mathematics'),('circle-tangent',10,'Mathematics'),('trig-height',10,'Mathematics'),('river-basin',9,'Geography')]
base=json.loads((ROOT/'curriculum.json').read_text(encoding='utf-8'));lookup={x['id']:x for x in base};placements=json.loads((ROOT/'curriculum-map.json').read_text(encoding='utf-8'))
for id,grade,subject in reuse:
 if not any(x['lesson']==id for x in coverage):coverage.append({'lesson':id,'grade':grade,'subject':subject,'topic':lookup.get(id,{}).get('title',id)})
for record in coverage:
 id=record['lesson'];old=placements.get(id)
 placements[id]={'grade':record['grade'],'chapter':next((x['chapter'] for x in rows if x['id']==id),(old or {}).get('chapter',record['topic'])),'status':'user-requested-coverage','source':'User topic list, 10 November 2026','section':record['topic']}
 if old:placements[id]['previous_reference']=old if 'previous_reference' not in old else old['previous_reference']
(ROOT/'curriculum-expansion.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'requested-coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'curriculum-map.json').write_text(json.dumps(placements,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(ROOT/'static/bohr-elements.js').write_text('export const bohrElements='+json.dumps(elements)+';\n',encoding='utf-8')
print(len(rows),'new/reworked models;',len(coverage),'requested coverage entries')
