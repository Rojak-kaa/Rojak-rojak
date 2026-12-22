import { createClient } from '@supabase/supabase-js'
import { runRooms } from '../server/rooms.js'
import { AYU_OUTFIT, CHEFS } from '../shared/profile.mjs'

// Only the publishable key is shipped. The relay never receives account credentials.
const relay = createClient('https://antfltfmkocuzucopapt.supabase.co', 'sb_publishable_Enuu6_FplDOMxAEowemLrg_r7X-UgwT', {
  auth: {persistSession:false, autoRefreshToken:false, detectSessionInUrl:false}
})
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => alphabet[n % alphabet.length]).join('')
const uuid = () => crypto.randomUUID()

export function friendSocket(currentChef, earn) {
  const handlers = new Map(), pending = new Map(), peers = new Map()
  const id = uuid()
  let channel, timer, heartbeat, attach, owner, code, lastSeen, me, previous, lastSent, lastMove
  const notify = (event, data) => handlers.get(event)?.(data)
  function send(payload) {
    if (channel?.state === 'joined') void channel.send({type:'broadcast',event:'play',payload})
  }
  function display(room) {
    if (!me) return
    if (!room.training && room.game) {
      const served = room.players.find(p=>p.id===me)?.served ?? 0
      const score = room.phase==='results' && previous?.phase!=='results' ? room.game.score : undefined
      const orders = room.game.served - (previous?.orders ?? 0)
      if (orders>0 || score!==undefined) {
        earn(Math.max(0,orders), Math.max(0,served-(previous?.served??0)), score)
          ?.catch(()=>notify('notice','Could not save game progress.'))
      }
      previous = {served,orders:room.game.served,phase:room.phase}
    } else previous = null
    notify('room',room)
  }
  function publish(room) {
    display(structuredClone(room))
    if (channel && (room.phase!=='playing' || room.now-lastSent>=88)) {
      send({room})
      lastSent=room.now
    }
  }
  function stop() {
    clearInterval(timer)
    clearInterval(heartbeat)
    if (channel) void relay.removeChannel(channel)
    channel=null
    peers.clear()
    pending.clear()
    owner=false
    me=null
    previous=null
    lastMove=null
    lastSent=0
  }
  function closed() {
    stop()
    notify('ended','The host left or the room disconnected.')
  }
  function respond({request,reply}) {
    const cb=pending.get(request)
    if (!cb) return
    pending.delete(request)
    if (reply.id) me=reply.id
    cb(null,reply)
  }
  function receive({from,event,data,request,chef}) {
    if (typeof from!=='string' || !['enter','act','move','lobby','leave','ping'].includes(event)) return
    let peer=peers.get(from)
    const reply = result => {
      const answer={to:from,request,reply:{...result,token:'friends'}}
      if (from===id) respond(answer)
      else send(answer)
    }
    if (!peer && event==='enter') {
      if (peers.size>=4) return reply({error:'This kitchen is full.'})
      const callbacks=new Map()
      peer={callbacks}
      peers.set(from,peer)
      const remote={id:from, outfit:Object.hasOwn(CHEFS,chef?.outfit?.chef)?chef.outfit:AYU_OUTFIT,
        gear:{knife:Math.min(3,Number(chef?.gear?.knife)||0),pan:Math.min(3,Number(chef?.gear?.pan)||0)}}
      attach({id:from,data:{},request:{headers:from===id?currentChef():remote},
        on:(name,fn)=>callbacks.set(name,fn),join(){},leave(){},
        emit:(_,notice)=>from===id?notify('notice',notice):send({to:from,notice})})
      if (from!==id) data={name:data?.name,code,create:false}
    }
    if (!peer) return
    peer.last=Date.now()
    if (event==='leave') {
      peer.callbacks.get('leave')()
      peers.delete(from)
    } else if (event!=='ping') peer.callbacks.get(event)(data,result=>{
      if(event==='enter' && result.error) peers.delete(from)
      reply(result)
    })
  }
  async function enter(data,cb) {
    stop()
    owner=!!data.create
    code=owner?randomCode():data.code.trim().toUpperCase()
    if (!/^[A-Z0-9]{6}$/.test(code)) return cb(null,{error:'Room code not found.'})
    if (!data.solo) {
      const active = relay.channel('kitchen-v1-'+code)
      channel=active
      active.on('broadcast',{event:'play'},({payload:msg})=>{
        if(channel!==active || !msg) return
        if(owner) {
          if(msg.from!==id) receive(msg)
        } else if(msg.room || msg.pulse || msg.to===id || msg.end) {
          lastSeen=Date.now()
          if(msg.end) closed()
          else if(msg.room) display(msg.room)
          else if(msg.notice) notify('notice',msg.notice)
          else if(msg.reply) respond(msg)
        }
      })
      try {
        await new Promise((resolve,reject)=>active.subscribe(status=>{
          if (status==='SUBSCRIBED') resolve()
          if (['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)) reject(Error(status))
        }))
      } catch {
        if (channel===active) { stop(); cb(null,{error:'Unable to connect to online rooms.'}) }
        return
      }
      if(channel!==active) return
      lastSeen=Date.now()
      heartbeat=setInterval(()=>{
        if(owner) {
          send({pulse:true})
          for(const [from,peer] of peers) if(from!==id && Date.now()-peer.last>20000) receive({from,event:'leave'})
        } else if(Date.now()-lastSeen>20000) closed()
        else send({from:id,event:'ping'})
      },3000)
    }
    if(owner) {
      const io={on:(_,fn)=>{attach=fn},to:()=>({emit:(_,room)=>publish(room)})}
      timer=runRooms(io,{identify:chef=>chef,serve(){},completeRound(){}},{newCode:()=>code,newToken:uuid})
    }
    const {outfit,gear}=currentChef()
    dispatch('enter',data,cb,{outfit,gear})
  }
  function dispatch(event,data,cb,chef) {
    const request=cb?uuid():undefined
    if(cb) pending.set(request,cb)
    const msg={from:id,event,data,request,chef}
    if(owner) receive(msg)
    else send(msg)
  }
  const socket={
    connected:false,
    on(name,fn){handlers.set(name,fn);return socket},
    off(name){handlers.delete(name);return socket},
    connect(){socket.connected=true;notify('connect')},
    disconnect(){socket.emit('leave');socket.connected=false},
    get volatile(){return socket},
    timeout(ms){return {emit(event,data,cb){
      if(event==='resume') return cb(null,{error:'Please rejoin your friends with the room code.'})
      let done=false
      const timeout=setTimeout(()=>{
        done=true
        if(event==='enter') stop()
        cb(null,{error:event==='enter'?'Room code not found.':'Connection timed out.'})
      },Math.max(ms,10000))
      const complete=(err,reply)=>{
        if(done) return
        clearTimeout(timeout)
        done=true
        if(event==='enter' && reply?.error) stop()
        cb(err,reply)
      }
      if(event==='enter') void enter(data,complete).catch(complete)
      else dispatch(event,data,complete)
    }}},
    emit(event,data){
      if(event==='leave'){
        if(owner) send({end:true})
        else send({from:id,event})
        stop()
        return
      }
      if(event==='move'){
        const now=Date.now()
        if (lastMove) {
          const change = Math.hypot(data.x-lastMove.x, data.y-lastMove.y)
          if (!change && now-lastMove.time < 125) return
          // Send turns, starts and releases immediately. Coalesce small joystick drift.
          if (change < .25 && (data.x || data.y) && (lastMove.x || lastMove.y) && now-lastMove.time < 65) return
        }
        lastMove={...data,time:now}
      }
      dispatch(event,data)
    }
  }
  return socket
}
