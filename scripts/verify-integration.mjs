import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
function load(file,imports={}){const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;const out={};new Function('require','exports',source)(name=>imports[name]??require(name),out);return out;}
const data=load('lib/data.ts');const schemas=load('lib/admin-validation.ts',{'./data':data});
const e={id:'test-probe',sport:'cricket',category:'Boys',start_day:7,end_day:10,label:'',venue:'',time_label:'',event_status:'scheduled',published:false};
assert.equal(schemas.eventSchema.parse(e).venue,null);
for(const invalid of [{...e,end_day:6},{...e,start_day:14,end_day:14},{...e,sport:'unknown'},{...e,published:'true'},{...e,event_status:'automatically-live'}])assert.equal(schemas.eventSchema.safeParse(invalid).success,false);
assert.equal(schemas.noticeSchema.safeParse({id:'bad-id',title:'Notice',body:'Text',pinned:false,published:true}).success,false);
assert.equal(schemas.resultSchema.safeParse({id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',sport:'cricket',category:'Boys',title:'Final',winner:'',runner_up:'',summary:'',published:true}).success,false);
assert.equal(schemas.gallerySchema.safeParse({id:'81f27c02-25a0-43e7-9503-2f996ef46ca0',caption:'Photo',sport:null,category:null,event_day:15,image_path:'photo.jpg',published:true}).success,false);
assert.deepEqual(data.dates.map(d=>data.events.filter(e=>e.start<=d&&e.end>=d).length),[4,3,3,4,2,2,2,4,3]);
assert.ok(data.events.filter(e=>e.category==='Girls').every(e=>!e.venue));
assert.ok(data.calendar(data.events.filter(e=>e.sport==='cricket')).includes('DTEND;VALUE=DATE:20261211'));
console.log('Passed integration validation and all nine confirmed schedule days. Run supabase/tests/rls.sql against Supabase to verify database policies.');
