// Serve a snapshot of the built game. No directory access, save API or uploads.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { lookup } from 'node:dns/promises'
import { networkInterfaces } from 'node:os'
import { gzipSync } from 'node:zlib'

const name = process.argv[2]?.toLowerCase()
const port = Number(process.argv[3] ?? 8787)
const privateIP = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
const local = Object.values(networkInterfaces()).flat()
  .filter(i => i.family === 'IPv4' && !i.internal && privateIP(i.address))
  .map(i => i.address)
function fail(message) {
  console.error(message)
  process.exit(1)
}
if (!name || !Number.isInteger(port) || port < 1024 || port > 65535)
  fail('Usage: node lan.mjs HOSTNAME-OR-PRIVATE-IP [PORT]')
const answers = await lookup(name, {family:4, all:true}).catch(()=>[])
const host = answers.find(a => local.includes(a.address))?.address
if (!host) fail('Choose a local private IPv4 address or its DNS name. Found: '+local.join(', '))
let html
try { html = readFileSync(new URL('./Unabridged.html', import.meta.url)) }
catch { fail('Run node build.mjs before starting the LAN server.') }
const compressed = gzipSync(html, {level:3})
const hosts = new Set([name+':'+port, host+':'+port])
const server = createServer((req,res) => {
  if (!privateIP(req.socket.remoteAddress) || !hosts.has(req.headers.host?.toLowerCase()))
    return res.writeHead(403).end()
  if (req.method !== 'GET' && req.method !== 'HEAD')
    return res.writeHead(405, {Allow:'GET, HEAD'}).end()
  if (!['/', '/Unabridged.html'].includes(req.url.split('?')[0]))
    return res.writeHead(404).end()
  const gzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '')
  const body = gzip ? compressed : html
  res.writeHead(200,{
    'Content-Type':'text/html; charset=utf-8',
    'Content-Length':body.length,
    'Cache-Control':'no-cache',
    'Vary':'Accept-Encoding',
    ...(gzip ? {'Content-Encoding':'gzip'} : {})
  })
  res.end(req.method==='HEAD' ? undefined : body)
})
server.on('error',e=>fail('Cannot listen on '+host+':'+port+' ('+e.code+')'))
server.listen(port,host,()=>{
  for(const addr of hosts) console.log('http://'+addr+'/')
})
