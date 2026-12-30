import {readFileSync, existsSync, statSync} from 'node:fs';
const projects = JSON.parse(readFileSync('src/data/projects.json','utf8'));
const html = readFileSync('dist/index.html','utf8');
for (const p of projects) {
  if (!html.includes(p.repo)) throw new Error('Missing repository link: '+p.id);
  if (p.media && (!html.includes(p.media) || !existsSync('dist'+p.media))) throw new Error('Missing media: '+p.id);
}
for(const name of ['home','linear','kepler','gallery','architecture']) {
  const path='/images/tutor/'+name+'.webp';
  if(!html.includes(path)||!statSync('dist'+path).size)throw new Error('Missing gallery: '+name);
}
if(!existsSync('dist/favicon.svg')) throw new Error('Missing favicon');
if(!html.includes('lang="zh-CN"') || !html.includes('id="experience"')) throw new Error('Missing page sections');
console.log('Static output: '+projects.length+' project links, '+projects.length+' thumbnails and 5 gallery images verified.');
