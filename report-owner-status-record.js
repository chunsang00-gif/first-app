'use strict';
// Owner-status entry read only. A truly absent entry returns null; any
// present but nonregular, dangling, malformed or changed entry is unknown.
// Never follow a final-component symlink or open a blocking FIFO.
const fs=require('node:fs');
const MAX_BYTES=16*1024*1024;
const invalid=()=>{throw Error('OWNER_STATUS_RECORD_UNVERIFIED')};
const same=(a,b)=>a.isFile()&&b.isFile()&&a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs;
function readOwnerStatusRecord(file){
 let entry;
 try{entry=fs.lstatSync(file)}catch(e){if(e.code==='ENOENT')return null;throw e}
 if(!entry.isFile()||entry.size<=0||entry.size>MAX_BYTES||
  typeof fs.constants.O_NOFOLLOW!=='number'||typeof fs.constants.O_NONBLOCK!=='number')invalid();
 // Once an entry was observed, no later ENOENT is interpreted as absence.
 const fd=fs.openSync(file,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
 try{
  const before=fs.fstatSync(fd);
  if(!same(entry,before))invalid();
  const bytes=Buffer.alloc(before.size);
  let n=0;
  while(n<bytes.length){
   const count=fs.readSync(fd,bytes,n,bytes.length-n,n);if(!count)invalid();
   n+=count;
  }
  if(!same(before,fs.fstatSync(fd))||!same(before,fs.lstatSync(file)))invalid();
  const record=JSON.parse(bytes.toString('utf8'));
  if(!record||typeof record!=='object'||Array.isArray(record))invalid();
  return record;
 }finally{fs.closeSync(fd)}
}
module.exports={readOwnerStatusRecord};
