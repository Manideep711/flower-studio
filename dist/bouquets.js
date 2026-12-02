export const catalog=[{id:'rose',name:'Rose',color:'#dd9fae'},{id:'lily',name:'Lily',color:'#dd8ca7'},{id:'sunflower',name:'Sunflower',color:'#efb722'},{id:'tulip',name:'Tulip',color:'#e8a06b'},{id:'daisy',name:'Daisy',color:'#fff9dd'},{id:'cosmos',name:'Cosmos',color:'#b384b5'},{id:'ranunculus',name:'Ranunculus',color:'#e1bb64'},{id:'lavender',name:'Lavender',color:'#9886b8'}];
export const colors=['#dd9fae','#b51f3b','#fff9dd','#e8a06b','#efb722','#b384b5','#9bad84'];
export const wraps=[['#eee3bc','Buttercream'],['#c4ccac','Sage green'],['#d8bec8','Blush pink'],['#c9bedc','Lilac'],['#c9a67e','Kraft paper'],['#26272a','Midnight black'],['#f2eee3','Ivory']];
export const ribbons=[['#b97985','Rose satin'],['#792639','Burgundy'],['#e7d7a9','Champagne'],['#353036','Black satin']];
const stem=(kind,color,size=1)=>({kind,color,size});
export const arrangements=[
 {id:'blush',name:'Blush & lilies',description:'Pink lilies · blush roses',wrap:'#d8bec8',ribbon:'#b97985',foliage:'lush',stems:[stem('lily','#dd8ca7',1.12),stem('rose','#dd9fae',.94),stem('rose','#fff9dd',.9),stem('rose','#dd9fae',1),stem('lily','#dd8ca7',1),stem('rose','#fff9dd',.88),stem('rose','#dd9fae',.96),stem('rose','#dd9fae',.9),stem('rose','#fff9dd',.85)]},
 {id:'sunlit',name:'A little sunshine',description:'Sunflowers · ivory lilies',wrap:'#c9a67e',ribbon:'#e7d7a9',foliage:'airy',stems:[stem('sunflower','#efb722',1.14),stem('lily','#fff9dd',1.05),stem('rose','#fff9dd',.85),stem('sunflower','#efb722',1),stem('lily','#fff9dd',1.05),stem('sunflower','#efb722',1.06),stem('rose','#dd9fae',.85),stem('rose','#fff9dd',.9)]},
 {id:'velvet',name:'Red velvet',description:'Deep red roses · black wrap',wrap:'#26272a',ribbon:'#792639',foliage:'lush',stems:Array.from({length:11},(_,i)=>stem('rose',i%3===0?'#9f1731':'#b51f3b',.93+i%3*.04))},
 {id:'soft',name:'Softly yours',description:'Blush & ivory · tiny daisies',wrap:'#f2eee3',ribbon:'#b97985',foliage:'lush',stems:Array.from({length:13},(_,i)=>i===5||i===10?stem('daisy','#fff9dd',.5):stem('rose',i%3?'#dd9fae':'#fff9dd',.85+i%3*.06))}
];
export const initial=()=>validate({v:1,...structuredClone(arrangements[0]),to:'',from:'',message:''});
// Old gift URLs remain valid: new presentation fields have safe defaults.
export function validate(value){
 if(!value||value.v!==1||!Array.isArray(value.stems)||value.stems.length<1||value.stems.length>16)throw Error('Invalid bouquet');
 const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
 if(!wraps.some(w=>w[0]===value.wrap))throw Error('Invalid wrap');
 for(const s of value.stems)if(!s||!catalog.some(f=>f.id===s.kind)||!color(s.color)||!Number.isFinite(s.size)||s.size<.5||s.size>1.4)throw Error('Invalid flower');
 for(const [key,max] of [['to',40],['from',40],['message',400]])if(typeof value[key]!=='string'||value[key].length>max)throw Error('Invalid note');
 if(value.ribbon!==undefined&&!ribbons.some(r=>r[0]===value.ribbon))throw Error('Invalid ribbon');
 if(value.foliage!==undefined&&!['airy','lush','bare'].includes(value.foliage))throw Error('Invalid foliage');
 if(value.view!==undefined&&!['3d','illustrated'].includes(value.view))throw Error('Invalid view');
 return{v:1,view:value.view||'3d',stems:value.stems.map(({kind,color,size})=>({kind,color,size})),wrap:value.wrap,ribbon:value.ribbon||'#b97985',foliage:value.foliage||'airy',to:value.to,from:value.from,message:value.message};
}
