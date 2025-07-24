import { Redis } from '@upstash/redis'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { cdkey, udid } = req.body
  if (!cdkey || !udid) {
    return res.status(400).json({ error: 'Missing cdkey or UserID' })
  }

  const redis = Redis.fromEnv()
  
  try {
    // Rate limiting by IP (5 requests per minute)
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const rateLimitKey = `rate_limit:${ip}`;
    
    // Get current timestamp in seconds
    const now = Math.floor(Date.now() / 1000);
    const windowSize = 60; // 1 minute
    
    // Get existing request timestamps
    let timestamps = await redis.lrange(rateLimitKey, 0, -1) || [];
    
    // Filter requests within current window
    timestamps = timestamps.filter(ts => now - ts < windowSize);
    
    // Check if request count exceeds limit
    if (timestamps.length >= 5) {
      return res.status(429).json({
        error: 'Too many requests. Try loading the game, or trying the cd key again in one minute'
      });
    }
    
    // Add current request timestamp
    await redis.lpush(rateLimitKey, now);
    // Set expiration to automatically clean up old entries
    await redis.expire(rateLimitKey, windowSize);
    
    // Check if key exists in valid keys set
    const isValid = await redis.sismember('valid_keys', cdkey);
    if (!isValid) return res.status(400).json({ valid: false, error: 'Invalid key' });

    // Check if key is already used
    const existingUdid = await redis.hget('used_keys', cdkey);
    
    if (existingUdid) {
      // If key is already used by this same UDID, allow access
      if (existingUdid === udid) {
        return res.status(200).json({ valid: true });
      }
      
      // Otherwise, key is used by someone else
      return res.status(400).json({
        valid: false,
        error: 'Key already in use by another device'
      });
    }

    // If key not used, bind it to UDID
    await redis.hset('used_keys', { [cdkey]: udid });
    return res.status(200).json({ valid: true });
  } catch (error) {
    console.error('Redis error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}