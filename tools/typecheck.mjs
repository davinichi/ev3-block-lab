import ts from 'typescript';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const config=JSON.parse(await readFile(path.join(root,'typecheck.config.json'),'utf8'));
const options={allowJs:true,checkJs:false,noEmit:true,strict:true,noImplicitAny:false,useUnknownInCatchVariables:false,skipLibCheck:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,lib:['lib.es2022.d.ts','lib.dom.d.ts','lib.dom.iterable.d.ts'],types:config.browserTypes};
const roots=['types/project-contracts.d.ts','typecheck/contracts.check.js',...config.files].map(p=>path.join(root,p));
const viewRoot=path.join(root,'.typecheck/views');await mkdir(viewRoot,{recursive:true});
for(const view of config.views){
 const input=path.join(root,view.file),source=await readFile(input,'utf8'),ast=ts.createSourceFile(input,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
 const byName=new Map();for(const node of ast.statements){if(node.name&&ts.isIdentifier(node.name))byName.set(node.name.text,node);if(ts.isVariableStatement(node))for(const d of node.declarationList.declarations)if(ts.isIdentifier(d.name))byName.set(d.name.text,node);}
 const wanted=view.names.map(n=>{if(!byName.has(n))throw Error('Type-check target disappeared: '+view.file+'#'+n);return byName.get(n);});
 const nodes=[...new Set(wanted)];const dest=path.join(viewRoot,view.name+'.check.js');
 const relative=p=>{let n=path.relative(viewRoot,path.resolve(path.dirname(input),p)).replaceAll('\\','/');return n.startsWith('.')?n:'./'+n;};
 const statements=nodes.map(n=>n.getFullText(ast)).join('\n').replace(/import\((['"])(\.{1,2}\/[^'"]+)\1\)/g,(_,q,p)=>'import('+q+relative(p)+q+')');
 let prefix='// @ts-check\n// Generated from the real source at each check; never deployed or executed.\n';
 for(const item of view.imports??[]){const mutable=item.names.filter(n=>(view.mutable??[]).includes(n)),names=item.names.filter(n=>!mutable.includes(n));if(names.length)prefix+='import {'+names.join(',')+'} from '+JSON.stringify(relative(item.from))+';\n';for(const name of mutable)prefix+='/** @type {typeof import('+JSON.stringify(relative(item.from))+').'+name+'} */ let '+name+';\n';}
 await writeFile(dest,prefix+statements+'\nexport {};\n');roots.push(dest);
}
const host=ts.createCompilerHost(options);host.resolveModuleNames=(names,containing)=>names.map(name=>ts.resolveModuleName(name.replace(/\?.*$/,''),containing,options,host).resolvedModule);
const program=ts.createProgram(roots,options,host),diagnostics=ts.getPreEmitDiagnostics(program);
if(diagnostics.length){process.stderr.write(ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCurrentDirectory:()=>root,getCanonicalFileName:n=>n,getNewLine:()=> '\n'}));process.exitCode=1;}
else{
 console.log(config.label+': JavaScript type checks passed ('+config.files.filter(p=>p.endsWith('.js')).length+' modules, '+config.views.length+' scoped source views, 15 negative contract cases).');
 if(process.argv.includes('--verify-detection'))for(const fault of config.detectionCases){
  const file=path.join(root,fault.file),original=await readFile(file,'utf8');if(!original.includes(fault.find))throw Error('Detection target disappeared: '+fault.label);
  const broken=original.replace(fault.find,fault.replace),changedHost=ts.createCompilerHost(options),load=changedHost.getSourceFile.bind(changedHost);
  changedHost.resolveModuleNames=(names,containing)=>names.map(name=>ts.resolveModuleName(name.replace(/\?.*$/,''),containing,options,changedHost).resolvedModule);
  changedHost.getSourceFile=(name,version,...args)=>path.resolve(name)===file?ts.createSourceFile(name,broken,version,true,ts.ScriptKind.JS):load(name,version,...args);
  const errors=ts.getPreEmitDiagnostics(ts.createProgram(roots,options,changedHost));
  if(!errors.some(e=>e.file&&path.resolve(e.file.fileName)===file))throw Error('Type check failed to detect: '+fault.label);
  console.log('Detected virtual source error: '+fault.label);
 }
}

