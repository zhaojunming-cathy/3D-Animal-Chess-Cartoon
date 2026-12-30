export const seal=`<svg class="seal" viewBox="0 0 88 88" aria-hidden="true">
<path stroke="currentColor" fill="none" stroke-width="1.6" d="M44 2A42 42 0 1 0 44 86A42 42 0 1 0 44 2Z"/><path stroke="currentColor" fill="none" stroke-width=".8" d="M44 6A38 38 0 1 0 44 82A38 38 0 1 0 44 6Z"/>
<path fill="currentColor" d="M44 71C41 56 36 51 27 47C17 43 16 27 16 27C39 27 45 43 44 52C43 41 51 24 73 20C72 37 65 44 56 47C47 51 46 60 46 71Z"/>
<path fill="none" stroke="#0e423d" stroke-width="1.7" stroke-linecap="round" d="M64 30Q51 38 44 55Q37 38 25 35"/>
<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4" d="M22 53C36 54 42 63 44 70Q49 58 65 52"/>
<circle cx="37" cy="23" r="3.6" fill="currentColor"/></svg>`
export const icon='<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,'+Buffer.from(seal.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" color="#f3cd7b" ').replace('true">','true"><circle cx="44" cy="44" r="43" fill="#093d36"/>')).toString('base64')+'">'
