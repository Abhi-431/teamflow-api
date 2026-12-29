const MAX=5;//No of request per 5 minutes
const WINDOW_MS=10*1000;//Time
const visitor=new Map();// Store data together for limiting 



const limiter=async(req,res,next)=>{
    const key=req.ip;
    const now=Date.now();

    const entry = visitor.get(key);

    if(!entry || (now-entry.start>WINDOW_MS)){
        visitor.set(key,{count:1,start:now});
        return next()
    }
    if(entry.count>MAX){
        const Second_left=(WINDOW_MS-(now-entry.start))
        .status(429)
      .json({ message: `Too many requests. Try again in ${secondsLeft} seconds.` });
  }

  // 3. otherwise count this request and allow it
  entry.count += 1;
  next();
}