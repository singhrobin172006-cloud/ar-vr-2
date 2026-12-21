import {buildCourseBiology} from './course-biology.js';
import {buildCourseScience} from './course-science.js';
import {buildCourseMathsGeography} from './course-maths-geography.js';
export function buildCourseModel(T,type,root,register){
 if(type==='heart-section')return buildCourseBiology(T,type,root,register);
 if(!type?.startsWith('course-'))return null;
 const id=type.slice(7);
 return buildCourseBiology(T,id==='cell-structure'?'animal-cell-detail':id,root,register)||buildCourseScience(T,id,root,register)||buildCourseMathsGeography(T,id,root,register);
}
