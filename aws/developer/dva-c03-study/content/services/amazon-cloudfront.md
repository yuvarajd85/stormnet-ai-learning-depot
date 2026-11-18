---
id: svc-amazon-cloudfront
kind: service
domain: services
title: "Amazon CloudFront for developers"
tasks: ["4.3", "2.1"]
skills: []
services: ["Amazon CloudFront"]
sources:
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html
  - https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html
diagram:
  nodes:
    - { id: viewer, label: "Viewer", x: 0, y: 0, what: "Browser or app", why: "Requests content over HTTPS", tip: "Cache-Control in viewer requests is ignored by CloudFront" }
    - { id: vreq, label: "Viewer request function", x: 220, y: 0, what: "CloudFront Function or Lambda@Edge before cache lookup", why: "Rewrite URL, normalize cache key, check JWT", tip: "Runs on every request, even cache hits" }
    - { id: edge, label: "Edge cache", x: 440, y: 0, what: "Cache behavior (path pattern) with cache policy", why: "Serves hits without touching origin", tip: "Cache key = what makes objects distinct" }
    - { id: oreq, label: "Origin request function", x: 660, y: 0, what: "Lambda@Edge only, runs on cache miss", why: "Change origin, add auth headers, access body", tip: "Not available to CloudFront Functions" }
    - { id: origin, label: "Origin (S3 via OAC / ALB)", x: 880, y: 0, what: "Source of truth", why: "Only reachable through CloudFront when locked down", tip: "OAC replaces legacy OAI" }
  edges:
    - { from: viewer, to: vreq, label: "request" }
    - { from: vreq, to: edge, label: "lookup" }
    - { from: edge, to: oreq, label: "miss" }
    - { from: oreq, to: origin, label: "signed fetch" }
quiz:
  - q: "A static site on S3 is updated daily. The team calls CreateInvalidation on /* after every deploy and still sees browsers serving old files. What is the more reliable and cheaper approach?"
    type: single
    options:
      - { text: "Use versioned file names (for example app.v42.js) so each release has a new URL", correct: true, explain: "AWS recommends file versioning for frequent updates: it controls what viewers get even with local or proxy caches, and avoids invalidation charges." }
      - { text: "Set the minimum TTL to 0 and keep invalidating", correct: false, explain: "Invalidation does not clear browser or proxy caches." }
      - { text: "Send Cache-Control no-cache in the viewer request", correct: false, explain: "CloudFront ignores Cache-Control and Pragma in viewer GET requests." }
      - { text: "Switch the origin to an ALB", correct: false, explain: "The origin type does not change cache behavior." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html
  - q: "An origin returns Cache-Control max-age=60 for an object. The cache policy has minimum TTL 300 and maximum TTL 3600. How long does CloudFront cache it?"
    type: single
    options:
      - { text: "300 seconds", correct: true, explain: "When min TTL is greater than 0 and max-age is below it, CloudFront caches for the minimum TTL." }
      - { text: "60 seconds", correct: false, explain: "Only applies when minimum TTL is 0." }
      - { text: "3600 seconds", correct: false, explain: "That is the cap used when max-age exceeds maximum TTL." }
      - { text: "24 hours", correct: false, explain: "The 24 hour default TTL applies only when the origin sends no max-age (and no cache policy)." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html
  - q: "A premium video player requests many HLS segment files and the team does not want to change any URLs. How should access be restricted?"
    type: single
    options:
      - { text: "CloudFront signed cookies", correct: true, explain: "Signed cookies suit access to multiple restricted files such as all HLS files, and keep URLs unchanged." }
      - { text: "CloudFront signed URLs for each segment", correct: false, explain: "Signed URLs fit single files or clients without cookie support and change the URL." }
      - { text: "S3 pre-signed URLs from the app server", correct: false, explain: "Bypasses CloudFront caching and is not what the CloudFront private-content feature provides." }
      - { text: "Origin access control only", correct: false, explain: "OAC protects the S3 origin from direct access, not individual viewers." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html
  - q: "You need logic that rewrites URLs and normalizes the cache key in under a millisecond for millions of requests per second. Which option fits?"
    type: single
    options:
      - { text: "CloudFront Functions", correct: true, explain: "Submillisecond, JavaScript, viewer request/response only, scales to millions of requests per second, ideal for URL rewrite and cache key normalization." }
      - { text: "Lambda@Edge origin request", correct: false, explain: "Slower, up to 10,000 requests per second per Region, meant for heavier work." }
      - { text: "Lambda behind API Gateway", correct: false, explain: "Not an edge function." }
      - { text: "AWS WAF", correct: false, explain: "Filters requests, does not rewrite URLs." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html
  - q: "Which tasks require Lambda@Edge rather than CloudFront Functions? Choose TWO."
    type: multi
    options:
      - { text: "Calling an external API or the AWS SDK during request processing", correct: true, explain: "Lambda@Edge has network access and can use third-party libraries; CloudFront Functions have no network access." }
      - { text: "Reading the HTTP request body", correct: true, explain: "Only Lambda@Edge has access to the request body." }
      - { text: "Adding a True-Client-IP header", correct: false, explain: "Header manipulation is a CloudFront Functions use case." }
      - { text: "Redirecting /old to /new", correct: false, explain: "URL redirects are a CloudFront Functions use case." }
      - { text: "Validating a JWT by inspecting the Authorization header", correct: false, explain: "Hashed token validation is listed as a CloudFront Functions use case." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html
  - q: "A private S3 bucket encrypted with SSE-KMS serves a CloudFront distribution. Which configuration is recommended?"
    type: single
    options:
      - { text: "Origin access control (OAC) with a bucket policy for the cloudfront.amazonaws.com principal, plus KMS key policy access", correct: true, explain: "OAC supports SSE-KMS; you grant the CloudFront service principal (conditioned on the distribution ARN) access to the bucket and the key." }
      - { text: "Origin access identity (OAI)", correct: false, explain: "OAI does not support SSE-KMS buckets without workarounds and is legacy." }
      - { text: "Make the bucket public", correct: false, explain: "Defeats origin protection." }
      - { text: "Use the S3 website endpoint with OAC", correct: false, explain: "Website endpoints must be custom origins; OAC cannot be used." }
    source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html
---

## 1. What it is and when to use it
CloudFront is AWS's CDN: edge locations cache content from origins (S3, ALB, API Gateway, custom HTTP) to cut latency and origin load, and it fronts dynamic APIs too. Use it for static assets, global APIs, private content, and edge logic.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Distribution** -> **origins** -> **cache behaviors** (path pattern, origin, viewer protocol policy, allowed methods, cache policy, origin request policy, function associations).
- **Cache key** = URL plus whichever headers, cookies, query strings the cache policy includes. Forward fewer values to raise hit ratio.
- **TTL**: min/max/default TTL in the cache policy. Without a cache policy default TTL is 24 hours. Origin `Cache-Control: max-age` (browser and CloudFront) and `s-maxage` (CloudFront only) are clamped by min and max TTL; `max-age` wins over `Expires`. `no-cache/no-store/private` honored only when min TTL is 0. `stale-while-revalidate` and `stale-if-error` serve stale content (bounded by max TTL).
- Viewer `Cache-Control`/`Pragma` headers are ignored by CloudFront.
- **Invalidation**: remove objects before expiry by path (wildcards allowed); prefer versioned file names. First 1,000 paths per month free [unverified, not in fetched page]. Invalidations clear edge caches, not browsers.
- **Private content**: signed URLs (one file, non-cookie clients) vs signed cookies (many files, keep URLs); both use key groups and either a canned or custom policy. Signed URL beats cookie if both present. URLs containing `Expires`, `Policy`, `Signature`, `Key-Pair-Id`, `Hash-Algorithm` query parameters are treated as signed.
- **OAC** (recommended) vs OAI (legacy): OAC supports all Regions, SSE-KMS, and PUT/DELETE; S3 Object Ownership must be Bucket owner enforced (or preferred if ACLs needed). S3 website endpoints cannot use OAC.
- **Edge compute**: see table in section 4.
- Pricing dimensions: data transfer out, request count, invalidations beyond free tier, function invocations, optional features.

## 3. Architecture and integration patterns
- S3 + OAC for static sites; ACM certificate (must be in us-east-1 for CloudFront [unverified]); Route 53 alias to the distribution.
- ALB/API Gateway origins with origin request policy forwarding auth headers; cache only GETs that are safe to cache.
- Lambda@Edge/CloudFront Functions for A/B tests, redirects, auth.
- WAF attaches to the distribution; CloudWatch metrics for 4xx/5xx and cache hit rate.

## 4. Exam focus
| Need | Answer |
|---|---|
| Update files now, frequent releases | Versioned file names (invalidate only for emergencies) |
| Restrict S3 to CloudFront only | OAC (not OAI, not public bucket) |
| One file, e.g. installer, paid download | Signed URL |
| Many files, area of site, HLS, same URLs | Signed cookies |
| Rewrite URL/headers/JWT check, tiny, huge scale | CloudFront Functions |
| Network calls, body, SDK, longer than 1 ms | Lambda@Edge |
| Change behavior by path | Multiple cache behaviors |

| Feature | CloudFront Functions | Lambda@Edge |
|---|---|---|
| Language | JavaScript (ES 5.1) | Node.js, Python |
| Triggers | Viewer req/resp | Viewer and origin req/resp |
| Duration | Submillisecond | Up to 30 s |
| Memory | 2 MB | 128 MB viewer, up to 10 GB origin |
| Code size | 10 KB | 50 MB |
| Network/file/body access | No | Yes |
| Scale | Millions rps | 10,000 rps per Region |

Traps: invalidation does not purge browser caches; min TTL > 0 overrides `no-store`; OAC will not work with S3 website endpoints; signed cookies needed when URLs must not change; a viewer-sent `Cache-Control: no-cache` does not bypass the cache.

## 5. Security, governance, cost, and performance
- Force HTTPS with viewer protocol policy; field-level encryption and WAF available.
- Bucket policy conditions on `AWS:SourceArn` of the distribution (confused-deputy protection).
- Increase hit ratio: normalize query strings/headers, long TTL + versioned names, Origin Shield [unverified].
- Cost: versioning avoids invalidation fees; compress objects.

## 6. Diagram
Request path: viewer request function, edge cache lookup, origin request function on miss, then OAC-protected origin.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html (TTL rules, stale directives)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html (invalidate vs version)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html (CloudFront Functions vs Lambda@Edge)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html (signed URLs vs cookies)
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html (OAC/OAI)
