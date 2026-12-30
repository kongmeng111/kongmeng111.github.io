import {readFileSync, existsSync} from 'node:fs';
const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
const ids = new Set();
const required = ['id','title','category','status','summary','stack','repo','evidence','media','published'];
if (!Array.isArray(projects) || projects.length === 0) throw new Error('Expected project list');
for (const p of projects) {
  if (!required.every(k=>Object.hasOwn(p,k))) throw new Error('Missing required fields: '+p.id);
  if (!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id)) throw new Error('Invalid/duplicate id: '+p.id);
  ids.add(p.id);
  if(p.published!==true) throw new Error('Only reviewed public data belongs in this repository: '+p.id);
  if(![p.title,p.category,p.status,p.summary].every(v=>typeof v==='string'&&v.trim())) throw new Error('Missing text: '+p.id);
  if(!Array.isArray(p.stack)||!p.stack.every(x=>typeof x==='string'&&x.trim())) throw new Error('Invalid stack: '+p.id);
  if(!Array.isArray(p.evidence)||p.evidence.length===0) throw new Error('Missing sources: '+p.id);
  for(const u of [p.repo,...p.evidence].filter(Boolean)) {
    const url=new URL(u);
    if(url.protocol!=='https:'||url.username||url.password||url.searchParams.has('token')) throw new Error('Unsafe URL: '+p.id);
  }
  if(p.media!==null && (typeof p.media!=='string'||!/^\/images\/[a-zA-Z0-9_./-]+$/.test(p.media)||p.media.includes('..')||!existsSync('public'+p.media))) throw new Error('Media must be a reviewed local public asset: '+p.id);
}
console.log('Validated '+projects.length+' public projects.');
