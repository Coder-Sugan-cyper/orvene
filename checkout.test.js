import test from 'node:test'
import assert from 'node:assert/strict'
import checkout from './api/checkout.js'
function submit(body,method='POST'){
 return checkout({body,method},{status:code=>({json:data=>({code,...data})})})
}
test('LKR total for two perfumes and a cream',()=>assert.equal(submit({'01':2,'11':1}).total,43900))
test('reject incorrect quantities and variants',()=>{
 for(const body of [{},{'99':1},{'10':-1},{'01':0},{'02':1.2},{'01':11},{price:1},null])assert.equal(submit(body).code,400)
})
test('POST only',()=>assert.equal(submit({},'GET').code,405))

test('new items and express delivery',()=>assert.equal(submit({items:{'41':1,'72':1},shipping:500}).grandTotal,30300))
test('reject tampered shipping',()=>assert.equal(submit({items:{'61':1},shipping:-500}).code,400))
