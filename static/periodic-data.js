// PubChem snapshot: 10 November 2026. Keep blank values distinct from zero.
export function readElements(raw){return raw.Table.Row.map(row=>Object.fromEntries(raw.Table.Columns.Column.map((key,i)=>[key,row.Cell[i]||null])));}
export function position(z){
 if(z>=57&&z<=71)return {row:9,col:z-53,period:6,group:null};
 if(z>=89&&z<=103)return {row:10,col:z-85,period:7,group:null};
 const ends=[2,10,18,36,54,86,118],period=ends.findIndex(n=>z<=n)+1,start=period===1?1:ends[period-2]+1,offset=z-start;
 let group=offset+1;if(period===1&&z===2)group=18;else if((period===2||period===3)&&offset>1)group+=10;else if(period>=6&&offset>=17)group-=14;
 return {row:period,col:group,period,group};
}
export function electronShells(element,elements,seen=new Set()){
 if(seen.has(element.Symbol))throw new Error('Invalid electron configuration');seen.add(element.Symbol);
 const text=element.ElectronConfiguration||'',core=text.match(/\[([A-Za-z]+)\]/),shells=core?electronShells(elements.find(e=>e.Symbol===core[1]),elements,seen):[];
 for(const m of text.replace(/\[[^\]]+\]/g,'').matchAll(/([1-7])[spdf](\d+)/g))shells[Number(m[1])-1]=(shells[Number(m[1])-1]||0)+Number(m[2]);
 return Array.from(shells,n=>n||0);
}
export const properties=[['AtomicMass','Atomic mass (u)'],['ElectronConfiguration','Electron configuration'],['Electronegativity','Electronegativity (Pauling)'],['AtomicRadius','Atomic radius (pm, PubChem)'],['IonizationEnergy','First ionization energy (eV)'],['ElectronAffinity','Electron affinity (eV)'],['OxidationStates','Reported oxidation states'],['StandardState','Standard state'],['MeltingPoint','Melting point (K)'],['BoilingPoint','Boiling point (K)'],['Density','Density (g/cm³)'],['YearDiscovered','Discovery']];
export const trends={
 category:['Element families','Elements in a family often share outer-electron patterns and chemical behaviour. Hydrogen is unusual: it sits above Group 1 but is a nonmetal.'],
 Electronegativity:['Electronegativity','Usually rises across a period and falls down a group. Fluorine attracts shared electrons most strongly on the Pauling scale. A blank value is not zero.'],
 IonizationEnergy:['First ionization energy · eV','Usually rises across a period. Exceptions: B is below Be and O is below N; Al is below Mg and S is below P. Subshell energies and electron pairing help explain these dips.'],
 AtomicRadius:['Atomic radius · pm','Radius depends on how it is defined. Covalent radii generally shrink across a period and grow down a group. PubChem’s compiled radius values can mix definitions; compare source notes before treating every step as a trend.'],
 ElectronAffinity:['Electron affinity · eV','Electron gain does not follow a simple staircase. Chlorine releases more energy than fluorine on gaining an electron. PubChem uses positive affinity for energy released; some textbooks use the opposite sign.']
};
