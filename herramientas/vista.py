import base64
h=open('index.html').read()
h=h.replace('<link rel="stylesheet" href="estilos.css">','<style>\n'+open('estilos.css').read()+'</style>')
for f in ['config.js','productos.js','tienda.js']:
    h=h.replace(f'<script src="{f}"></script>','<script>\n'+open(f).read()+'</script>')
h=h.replace('src="img/laly.svg"','src="data:image/svg+xml;base64,'+base64.b64encode(open('img/laly.svg','rb').read()).decode()+'"')
open('/home/user/vista/index.html','w').write(h)
