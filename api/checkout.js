import products from '../catalog.js'
import {randomUUID} from 'node:crypto'
export default function checkout(req,res){
 if(req.method!=='POST')return res.status(405).json({})
 const bag=req.body?.items??req.body
 const shipping=req.body?.items?req.body.shipping:0
 if(![0,500].includes(shipping))return res.status(400).json({})
 if(!bag||typeof bag!=='object'||Array.isArray(bag)||!Object.keys(bag).length)return res.status(400).json({})
 let total=0
 for(const [key,n] of Object.entries(bag)){
  if(!/^[0-7][0-2]$/.test(key)||!Number.isInteger(n)||n<1||n>10)return res.status(400).json({})
  total+=products[key[0]][3][key[1]]*n
 }
 return res.status(200).json({demo:true,reference:randomUUID().slice(0,8).toUpperCase(),total,shipping,grandTotal:total+shipping})
}
