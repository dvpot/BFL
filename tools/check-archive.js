"use strict";
const ANCHOR = "87699a252e2c80fb0b43a300d5f2ff4e91c49d89";
const validId = id => typeof id === "string" && /^[0-9]{8}T[0-9]{4}Z(?:-[a-z0-9-]+)?$/.test(id);
function validate(oldFiles,newFiles,oldIds,newIds) {
  const errors=[];
  for (const [path,sha] of Object.entries(oldFiles)) {
    if (newFiles[path] !== sha) errors.push("Archive changed or removed: "+path);
  }
  if (!Array.isArray(oldIds) || !Array.isArray(newIds)) return [...errors,"Invalid index"];
  if (!newIds.every(validId) || new Set(newIds).size !== newIds.length) errors.push("Invalid or duplicate index ID");
  if (oldIds.length > newIds.length || oldIds.some((id,i)=>newIds[i]!==id)) errors.push("Published index prefix changed");
  for (const id of newIds) if (validId(id) && !Object.hasOwn(newFiles,"site/data/windows/"+id+".json")) errors.push("Missing indexed record: "+id);
  return errors;
}
function run(refs) {
  const {execFileSync}=require("node:child_process");
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024});
  function files(ref) {
    const out={};
    for (const entry of git("ls-tree","-r","-z",ref,"--","research/","site/data/windows/").split("\0").filter(Boolean)) {
      const tab=entry.indexOf("\t"),meta=entry.slice(0,tab).split(" "),path=entry.slice(tab+1);
      if (meta[1]==="blob" && path.endsWith(".json")) out[path]=meta[2];
    }
    return out;
  }
  function index(ref) {
    const r=JSON.parse(git("show",ref+":site/data/index.json"));
    if(r.schema_version!==1 || !Array.isArray(r.windows))throw Error("Unsupported index format: "+ref);
    return r.windows;
  }
  const currentFiles=files("HEAD"),currentIds=index("HEAD");
  const bases=[...new Set([ANCHOR,...refs.filter(r=>r&&!/^0+$/.test(r))])];
  for(const ref of bases){
    if(!/^[0-9a-f]{40}$/.test(ref))throw Error("Invalid base SHA");
    // Missing ancestry or base must fail closed, not skip the comparison.
    git("merge-base","--is-ancestor",ref,"HEAD");
    const errors=validate(files(ref),currentFiles,index(ref),currentIds);
    if(errors.length)throw Error(ref+"\n"+errors.join("\n"));
  }
  console.log("Archive integrity OK against "+bases.length+" reference(s); "+Object.keys(currentFiles).length+" JSON blobs, "+currentIds.length+" indexed records.");
}
module.exports={validate,run};
if(require.main===module){try{run(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}}
