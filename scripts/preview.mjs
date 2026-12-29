import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('preview',{recursive:true})
fs.cpSync('assets','preview/assets',{recursive:true})
fs.writeFileSync('preview/index.html',read('_layouts/dashboard.html').replace('<script src="assets/app','<script>window.snapshot='+read('data/archive.json').replaceAll('<','\\u003c')+'</script><script src="assets/app'))
