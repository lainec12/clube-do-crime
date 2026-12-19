import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {unzipSync} from 'fflate';
const dest=path.resolve('game');
fs.mkdirSync(dest,{recursive:true});
for(const archive of ['Clube_do_Crime_v0.6.zip','Clube_do_Crime_v0.7-perfis.zip']) for(const [name,data] of Object.entries(unzipSync(fs.readFileSync(archive)))){
  const target=path.resolve(dest,name);
  if(!target.startsWith(dest+path.sep)) throw Error('Invalid ZIP entry');
  if(name.endsWith('/')) fs.mkdirSync(target,{recursive:true});
  else {fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);}
}
const build=spawnSync(process.execPath,['scripts/build.mjs'],{cwd:dest,stdio:'inherit'});
if(build.status!==0) process.exit(build.status??1);
