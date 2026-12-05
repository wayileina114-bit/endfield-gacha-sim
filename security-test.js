'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const { server } = require('./server');
const req = (port, method, path, origin) => new Promise((resolve,reject)=>{ const r=http.request({hostname:'127.0.0.1',port,method,path,headers:origin?{Origin:origin}:{}},res=>{let b='';res.on('data',c=>b+=c);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:b}));});r.on('error',reject);r.end(); });
(async()=>{ await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); const port=server.address().port; try {
  const bad=await req(port,'GET','/api/state','https://evil.example'); assert.equal(bad.status,403);
  const pre=await req(port,'OPTIONS','/api/state','http://127.0.0.1:'+port); assert.equal(pre.status,204); assert.equal(pre.headers['access-control-allow-origin'],'http://127.0.0.1:'+port);
  const good=await req(port,'GET','/api/state','http://127.0.0.1:'+port); assert.equal(good.status,200); assert.equal(good.headers['access-control-allow-origin'],'http://127.0.0.1:'+port);
  const nul=await req(port,'GET','/api/history','null'); assert.equal(nul.status,200); assert.equal(nul.headers['access-control-allow-origin'],'null');
  const ignored=fs.readFileSync('.gitignore','utf8');
  assert.match(ignored,/data\/official-auth\.json/); assert.match(ignored,/data\/official-records\.json/);
  assert.match(ignored,/data\/save\.json/); assert.match(ignored,/data\/imgcache\//);
 } finally { await new Promise(resolve=>server.close(resolve)); } console.log('security smoke passed'); })().catch(e=>{console.error(e);process.exitCode=1});
