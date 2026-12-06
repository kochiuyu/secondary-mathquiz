import {validateBackup} from './session.mjs';
import {validatePaper} from '../papers/paper.mjs';

// A confirmation applies only to the fully validated copy and learner that were reviewed.
export function progressImportReview(){
 let pending=null,generation=0;
 function cancel(){pending=null;generation++;}
 function review(data,profileId){
  cancel();
  const candidate=validateBackup(structuredClone(data));
  if(candidate.paper)validatePaper(candidate.paper);
  pending={profileId,profile:candidate};
  return {sessions:candidate.sessions.length};
 }
 return {
  cancel,review,
  async reviewFile(file,profileId){
   cancel();
   const ticket=generation;
   let text;
   try{text=await file.text();}
   catch(error){if(ticket!==generation)return null;throw error;}
   if(ticket!==generation)return null;
   return review(JSON.parse(text),profileId);
  },
  apply(current){
   const reviewed=pending;pending=null;
   if(!reviewed||reviewed.profileId!==current.id)throw new Error('Review this backup for the selected learner before replacing any work.');
   const saved=reviewed.profile;
   return {...current,sessions:structuredClone(saved.sessions),studied:structuredClone(saved.studied),paper:saved.paper?structuredClone(saved.paper):null};
  }
 };
}
