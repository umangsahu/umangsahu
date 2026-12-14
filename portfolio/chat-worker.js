// This worker is created only for a generation requested after consent.
let parameters;
let W;
async function loadParameters() {
  const response = await fetch('chat-weights.json');
  if (!response.ok) throw new Error('Could not load model');
  const {words, weights} = await response.json();
  W = Object.fromEntries(Object.entries(weights).map(([name, data]) => [
    name, new Float32Array(Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer)
  ]));
  return words;
}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
function linear(x,weight,bias){
  return W[bias].map((v,i)=>{
    for(let j=0;j<x.length;j++) v+=x[j]*W[weight][i*x.length+j];
    return v;
  });
}
function norm(x,key){
  const mean=x.reduce((a,b)=>a+b,0)/x.length;
  const scale=Math.sqrt(x.reduce((a,b)=>a+(b-mean)**2,0)/x.length+1e-5);
  return x.map((v,i)=>(v-mean)/scale*W[key+'.weight'][i]+W[key+'.bias'][i]);
}
function predict(ids){
  let rows=ids.slice(-16).map((id,t)=>add(W['tokens.weight'].subarray(id*64,id*64+64),W['positions.weight'].subarray(t*64,t*64+64)));
  for(let layer=0;layer<2;layer++){
    const k='blocks.'+layer+'.', a=k+'self_attn.';
    const qkv=rows.map(x=>linear(norm(x,k+'norm1'),a+'in_proj_weight',a+'in_proj_bias'));
    rows=rows.map((row,t)=>{
      const mixed=new Float32Array(64);
      for(let h=0;h<64;h+=16){
        const scores=qkv.slice(0,t+1).map(key=>{
          let s=0; for(let j=h;j<h+16;j++) s+=qkv[t][j]*key[64+j]; return s/4;
        });
        const max=Math.max(...scores), exp=scores.map(s=>Math.exp(s-max)), sum=exp.reduce((a,b)=>a+b,0);
        exp.forEach((p,i)=>{for(let j=h;j<h+16;j++) mixed[j]+=p/sum*qkv[i][128+j];});
      }
      const y=add(row,linear(mixed,a+'out_proj.weight',a+'out_proj.bias'));
      const z=linear(norm(y,k+'norm2'),k+'linear1.weight',k+'linear1.bias').map(v=>v*.5*(1+Math.tanh(.79788456*(v+.044715*v**3))));
      return add(y,linear(z,k+'linear2.weight',k+'linear2.bias'));
    });
  }
  const logits=linear(norm(rows.at(-1),'norm'),'head.weight','head.bias');
  return logits.indexOf(Math.max(...logits));
}

self.onmessage = async ({data: prompt}) => {
  try {
    const words = await (parameters ??= loadParameters());
    const ids = prompt.trim().split(/\s+/).map(word => words.indexOf(word));
    if (ids.includes(-1)) {
      postMessage({text: 'Try “My backend stack” or “At Great Learning,” using the same capitalization.', done: true});
      return;
    }
    for (let n = 0; n < 24; n++) {
      ids.push(predict(ids));
      const done = n === 23 || /[.!?]$/.test(words[ids.at(-1)]);
      postMessage({text: ids.map(id => words[id]).join(' '), done});
      if (done) break;
    }
  } catch {
    parameters = undefined;
    postMessage({text: 'The model could not load. Please try again.', done: true});
  }
};
