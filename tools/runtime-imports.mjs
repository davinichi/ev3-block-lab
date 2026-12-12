// Build/test helper only. Type imports in JSDoc are not browser requests.
import ts from 'typescript';
export function runtimeImports(source){
 const file=ts.createSourceFile('module.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),result=[];
 function visit(node){
  if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteralLike(node.moduleSpecifier))result.push(node.moduleSpecifier.text);
  if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&node.arguments[0]&&ts.isStringLiteralLike(node.arguments[0]))result.push(node.arguments[0].text);
  ts.forEachChild(node,visit);
 }
 visit(file);return result.filter(name=>name.startsWith('./')||name.startsWith('../'));
}
