// Owner-only CLI. Passwords remain in an ignored, owner-readable local file.
import {randomBytes,randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const credentialFile=new URL('../.env.editor-credentials.json',import.meta.url);
const membershipFile=new URL('../.env.editor-memberships.sql',import.meta.url);
const save=rows=>writeFileSync(credentialFile,JSON.stringify(rows,null,2)+'\n',{mode:0o600});
if(process.argv[2]==='--generate'){
  if(existsSync(credentialFile))throw new Error('Credentials already exist. Keeping the original passwords.');
  save(Array.from({length:5},(_,i)=>({slot:i+1,name:`Editor ${i+1}`,username:`editor${i+1}`,password:'O!'+randomBytes(18).toString('base64url'),provisioningId:randomUUID(),status:'prepared'})));
  console.log('Prepared five unique passwords in .env.editor-credentials.json (0600). Accounts are not created yet.');
}else if(process.argv[2]==='--create'){
  const key=process.env.CLERK_SECRET_KEY;
  if(!key?.startsWith('sk_live_'))throw new Error('Set the intended production CLERK_SECRET_KEY in the environment. No accounts created.');
  const rows=JSON.parse(readFileSync(credentialFile,'utf8'));
  if(rows.length!==5||rows.some((r,i)=>r.slot!==i+1||r.username!==`editor${i+1}`||typeof r.password!=='string'))throw new Error('Invalid credential file.');
  async function api(path,body,method=body?'POST':'GET'){
    const response=await fetch('https://api.clerk.com/v1/'+path,{method,headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw new Error(`Clerk request failed (${response.status}). Check application settings. No passwords were logged.`);
    return response.json();
  }
  // Preflight all names before creating any users. Never reset an existing user's password.
  for(const row of rows){
    const matches=await api('users?username='+encodeURIComponent(row.username));
    if(matches.length){
      const user=matches[0];
      if(matches.length!==1||user.private_metadata?.olympiaProvisioningId!==row.provisioningId)throw new Error(`Username ${row.username} is already taken. No existing account was modified.`);
      row.userId=user.id;row.status='created';save(rows);
    }else if(row.userId)throw new Error(`Previously created ${row.username} is missing. Review it before continuing.`);
  }
  for(const row of rows){
    if(row.userId)continue;
    const user=await api('users',{username:row.username,password:row.password,first_name:'Editor',last_name:String(row.slot),private_metadata:{olympiaProvisioningId:row.provisioningId}});
    if(!/^user_[A-Za-z0-9]+$/.test(user.id))throw new Error('Unexpected Clerk user ID.');
    row.userId=user.id;row.status='created';save(rows);
    console.log(`Created ${row.name}. Database membership still needs to be applied.`);
  }
  for(const row of rows){
    await api('users/'+row.userId,{create_organization_enabled:false,delete_self_enabled:false},'PATCH');
  }
  const values=rows.map(r=>`(${r.slot},'${r.userId}')`).join(',\n');
  writeFileSync(membershipFile,`begin;\ncreate temporary table editor_assignments(slot smallint,clerk_user_id text) on commit drop;\ninsert into editor_assignments values\n${values};\ndo $$ begin\n if exists(select 1 from public.olympia_editors e join editor_assignments a using(slot) where e.clerk_user_id<>a.clerk_user_id) then raise exception 'Editor slot already assigned. No membership changed.';end if;\n if exists(select 1 from public.olympia_admins e join editor_assignments a using(clerk_user_id)) then raise exception 'Editor account has admin membership. Review before proceeding.';end if;\nend $$;\ninsert into public.olympia_editors(slot,clerk_user_id) select slot,clerk_user_id from editor_assignments on conflict(slot) do update set active=true;\ncommit;\n`,{mode:0o600});
  console.log('Created all five accounts. Apply .env.editor-memberships.sql as the database owner after the score-editor migration.');
}else throw new Error('Use --generate to prepare passwords, or --create to provision production Clerk accounts.');
