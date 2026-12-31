// const MAX=5;//No of request per 5 minutes
// const WINDOW_MS=10*1000;//Time
// const visitor=new Map();// Store data together for limiting 



// const limiter=async(req,res,next)=>{
//     const key=req.ip;
//     const now=Date.now();

//     const entry = visitor.get(key);

//     if(!entry || (now-entry.start>WINDOW_MS)){
//         visitor.set(key,{count:1,start:now});
//         return next()
//     }
//     if(entry.count>MAX){
//         const Second_left=(WINDOW_MS-(now-entry.start))
//         .status(429)
//       .json({ message: `Too many requests. Try again in ${secondsLeft} seconds.` });
//   }

//   // 3. otherwise count this request and allow it
//   entry.count += 1;
//   next();
// }




class TokenbucketLimiter{
    constructor({capacity=10, rifillrate=1, maxkeys=10000}){
        this.capacity=capacity,
        this.rifillrate=rifillrate,
        this.maxkeys=maxkeys,
        this.buckets= new Map();
    }
    consume(key,token=1){
        const now=Date.now()
        const bucket=this.buckets.get(key);
        if(!bucket){
            bucket={tokens:this.capacity,lastRefill:now}
        }else {
            this.buckets.delete(key);
            const elapsedTime=(now-bucket.lastRefill)/1000;
            bucket.token=Math.min(this.capacity,bucket.tokens+elapsedTime*this.rifillrate);
            bucket.lastRefill(now)
        }
        if(bucket.token>=token){
            bucket.token-=token;
            this.buckets.set(key,bucket);
            this.#evictIfNeeded();

      return {
        allowed: true,
        remaining: Math.floor(bucket.tokens),
        retryAfter: 0,
      };
        }
        this.buckets.set(key,bucket)
        this.#evictIfNeeded()
        const deficit=token-bucket.tokens;
        const retryAfter = Math.ceil(deficit / this.rifillrate);
        return {
      allowed: false,
      remaining: 0,
      retryAfter,
    }
    }
#evictIfNeeded() {
    if (this.buckets.size > this.maxKeys) {
      const oldestKey = this.buckets.keys().next().value;
      this.buckets.delete(oldestKey);
    }
  }
}
export function createRateLimitMiddleware(options) {
  const limiter = new TokenBucketLimiter(options);

  return (req, res, next) => {
    const key = req.user?.id || req.ip;
    const result = limiter.consume(key);

    res.set("RateLimit-Limit", String(limiter.capacity));
    res.set("RateLimit-Remaining", String(result.remaining));

    if (!result.allowed) {
      res.set("Retry-After", String(result.retryAfter));
      return res.status(429).json({
        error: "Too Many Requests",
        retryAfterSeconds: result.retryAfter,
      });
    }

    next();
  };
}