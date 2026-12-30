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
if (!html.includes('id="studio"') || !html.includes('id="room-inventory"') || !html.includes('id="room-future"')) {
  throw new Error('Interactive studio or static reserve area missing.');
}
for (const p of projects) {
  if(!html.includes('id="project-'+p.id+'"') || !html.includes('data-ri-panel="'+p.id+'"')) {
    throw new Error('Missing studio detail or accessible static project anchor: '+p.id);
  }
}
console.log('Studio: all '+projects.length+' exhibits have public detail panels and static anchors.');
if (!html.includes('data-room-hud') || !html.includes('data-room-canvas') || !html.includes('data-hud-minimap') || !html.includes('data-hud-player')) {
  throw new Error('First-person room or map HUD missing.');
}
if (html.includes('id="workflow"') || html.includes('href="#workflow"')) {
  throw new Error('Website-building introduction must not return.');
}
console.log('First-person workspace and map HUD present; project listing remains available.');
