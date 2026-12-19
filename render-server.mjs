import http from 'node:http';
import pg from 'pg';
import worker from './game/dist/server/index.js';
const {Pool,types}=pg;
types.setTypeParser(20,Number);
if(!process.env.DATABASE_URL) throw Error('DATABASE_URL not configured');
const pool=new Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:20000,idleTimeoutMillis:30000});
pool.on('error',()=>console.error('Conexão ociosa encerrada pelo banco.'));
const db={prepare(query){
  let i=0;
  let text=query.replace(/\?/g,()=>'$'+(++i));
  const registration=query.startsWith('INSERT INTO members');
  if(registration) text=text.replace('SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9','SELECT $1::text,$2::text,$3::text,$4::text,$5::bigint,$6::bigint,$7::text,$8::text,$9::text');
  return {bind(...values){
    async function execute(){
      if(!registration) return pool.query(text,values);
      const client=await pool.connect();
      try{
        await client.query('BEGIN');
        await client.query('SELECT code FROM rooms WHERE code=$1 FOR UPDATE',[values[1]]);
        const result=await client.query(text,values);
        await client.query('COMMIT');
        return result;
      }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e;}
      finally{client.release();}
    }
    return {first:async()=> (await execute()).rows[0]??null,all:async()=>({results:(await execute()).rows}),run:async()=>({meta:{changes:(await execute()).rowCount}})};
  }};
}};
await pool.query('SELECT 1 FROM rooms LIMIT 1');
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'https://clube-do-crime.local');
    if(url.pathname==='/healthz'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}');return;}
    const method=req.method;
    if(!['GET','HEAD','POST'].includes(method)){res.writeHead(405);res.end();return;}
    let body;
    if(method==='POST'){
      const chunks=[];let size=0;
      for await(const chunk of req){
        size+=chunk.length;
        if(size>10000){res.writeHead(413,{'Content-Type':'application/json','Connection':'close'});res.end('{"error":"Pedido muito grande."}');return;}
        chunks.push(chunk);
      }
      body=Buffer.concat(chunks);
    }
    const response=await worker.fetch(new Request(url,{method,headers:req.headers,...(body!==undefined?{body}: {})}),{DB:db});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));
  }catch(e){
    console.error('Falha HTTP:',e?.name);
    if(!res.headersSent) res.writeHead(500,{'Content-Type':'application/json'});
    res.end('{"error":"Serviço temporariamente indisponível."}');
  }
});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Clube do Crime online'));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>pool.end().finally(()=>process.exit(0))));
