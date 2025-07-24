# CD Key Authentication System

This Vercel serverless function validates CD keys using Upstash Redis.

## Setup
1. Create Upstash Redis database
2. Set environment variables:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Install dependencies: `npm install`
4. Run locally: `npm run dev`

## Usage
Send POST request to `/api/validate` with JSON body:
```json
{
  "cdkey": "YOUR_CD_KEY",
  "udid": "DEVICE_UDID"
}
```

## Response
- Valid key: `{ "valid": true }`
- Invalid key: `{ "valid": false, "error": "Invalid key" }`
- Used key: `{ "valid": false, "error": "Key already used", "boundTo": "EXISTING_UDID" }`

## Adding Valid Keys
Use Upstash console to add keys to the `valid_keys` set:
```
SADD valid_keys "KEY1" "KEY2"