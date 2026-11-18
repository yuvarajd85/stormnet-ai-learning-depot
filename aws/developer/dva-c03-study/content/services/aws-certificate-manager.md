---
id: svc-aws-certificate-manager
kind: service
domain: services
title: "AWS Certificate Manager (ACM) for developers"
tasks: ["2.2"]
skills: []
services: ["AWS Certificate Manager (ACM)"]
sources:
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html
  - https://docs.aws.amazon.com/acm/latest/userguide/gs-acm-request-public.html
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-renewal.html
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-limits.html
diagram:
  nodes:
    - { id: req, label: "Request certificate", x: 0, y: 0, what: "Console/CLI request for domain names (wildcards allowed)", why: "Prove domain control", tip: "DNS validation preferred" }
    - { id: val, label: "DNS validation (Route 53 CNAME)", x: 220, y: 0, what: "ACM checks a CNAME record you add", why: "Enables hands-free renewal", tip: "Keep the CNAME in place or renewal fails" }
    - { id: acm, label: "ACM certificate", x: 440, y: 0, what: "Public cert, private key managed by ACM", why: "Free for integrated services", tip: "Cannot export private key of public cert for EC2 install `[unverified: exportable-cert option]`" }
    - { id: cf, label: "CloudFront (us-east-1 cert)", x: 660, y: -80, what: "Edge TLS termination", why: "Custom domain HTTPS", tip: "ACM cert must be in us-east-1" }
    - { id: alb, label: "ALB / API Gateway (same Region)", x: 660, y: 80, what: "Regional TLS termination", why: "HTTPS listener", tip: "Regional cert in the same Region as resource" }
  edges:
    - { from: req, to: val, label: "validate" }
    - { from: val, to: acm, label: "issued" }
    - { from: acm, to: cf, label: "attach" }
    - { from: acm, to: alb, label: "attach" }
quiz:
  - q: "A distribution on CloudFront must serve https://www.example.com using an ACM certificate. In which Region must the certificate be requested?"
    type: single
    options:
      - { text: "US East (N. Virginia) us-east-1", correct: true, explain: "CloudFront only uses ACM certificates from us-east-1." }
      - { text: "The Region of the S3 origin", correct: false, explain: "Not for CloudFront." }
      - { text: "Any Region", correct: false, explain: "Must be us-east-1." }
      - { text: "eu-west-1 only", correct: false, explain: "Not valid." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html
  - q: "An ACM public certificate was validated by email. The company wants renewals to need no manual steps. What should be used?"
    type: single
    options:
      - { text: "DNS validation with the CNAME record kept in the hosted zone", correct: true, explain: "ACM renews DNS-validated certificates automatically while the record exists." }
      - { text: "Re-request each year", correct: false, explain: "Unneeded." }
      - { text: "Import a self-signed certificate", correct: false, explain: "Imported certs are not auto-renewed by ACM." }
      - { text: "Use a longer validity", correct: false, explain: "Validity is controlled by ACM." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-renewal.html
  - q: "A developer wants to install an ACM public certificate directly on an EC2 web server's nginx. What is the situation?"
    type: single
    options:
      - { text: "ACM public certificates are used with integrated services such as ELB, CloudFront and API Gateway; terminate TLS there or use a different certificate on EC2", correct: true, explain: "ACM manages the private key and deploys to integrated services." }
      - { text: "Download the private key from the console", correct: false, explain: "Private keys of ACM public certs are not exposed this way." }
      - { text: "Use KMS to export the cert", correct: false, explain: "KMS does not hold ACM certificate keys for export." }
      - { text: "Use IAM server certificates", correct: false, explain: "Legacy." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html
  - q: "Which statements about ACM are correct? Choose TWO."
    type: multi
    options:
      - { text: "Public certificates issued by ACM for integrated services have no charge", correct: true, explain: "You pay for the AWS resources, not the public certificate." }
      - { text: "Wildcard names like *.example.com are supported", correct: true, explain: "ACM supports wildcard domain names." }
      - { text: "ACM auto-renews imported certificates", correct: false, explain: "You must reimport before expiry." }
      - { text: "ACM public certs can be used on Network Load Balancer UDP listeners", correct: false, explain: "Not a documented ACM use." }
      - { text: "ACM certs are global and usable in all Regions", correct: false, explain: "Certificates are regional resources." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html
  - q: "An API Gateway regional custom domain in eu-west-1 needs a certificate. Where must the ACM certificate live?"
    type: single
    options:
      - { text: "eu-west-1, the same Region as the regional endpoint", correct: true, explain: "Regional endpoints use certificates from the same Region." }
      - { text: "us-east-1", correct: false, explain: "Only for edge-optimized/CloudFront." }
      - { text: "None needed", correct: false, explain: "Custom domains require a certificate." }
      - { text: "ap-southeast-2", correct: false, explain: "Wrong Region." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html
---

## 1. What it is and when to use it
ACM provisions, deploys and renews TLS/SSL certificates. Use it to put HTTPS on ELB, CloudFront, API Gateway, and other integrated services without handling private keys or renewals, and to import third-party certificates or issue private ones through AWS Private CA.

## 2. Key concepts, limits, quotas, pricing dimensions
- **Certificate types**: public (free for integrated services), imported (you manage renewal), private (from Private CA, billed through the CA).
- **Validation**: DNS (CNAME; supports auto renewal; Route 53 button) or email. Wildcard supported. Multiple names (SANs) per cert.
- **Renewal**: managed renewal starts before expiry (about 60 days `[unverified]`) for DNS-valid, in-use certs; CloudWatch/EventBridge/Health events warn on failure (`DaysToExpiry` metric).
- **Regional**: a cert exists in one Region. CloudFront and edge-optimized API Gateway need us-east-1. ALB/NLB/regional API Gateway need same-Region certs.
- **Not for**: direct install on EC2 or on-prem for public certs (no private key export for ACM public certs by default; Private CA certs are exportable via `ExportCertificate`).
- Quotas: certificates per account per year, names per cert etc. `[unverified: see acm-limits page]`.
- **Pricing**: public certs free with integrated services; private cert cost via Private CA.

## 3. Architecture and integration patterns
- Route 53 + ACM DNS validation (CNAME) + CloudFront/ALB.
- Amplify, Elastic Beanstalk, App Runner, AppSync custom domains, Nitro Enclaves integration `[unverified]`.
- TLS to origin: ALB with ACM cert, CloudFront-to-ALB HTTPS.
- Internal mTLS: Private CA-issued certs via ACM.

## 4. Exam focus
**Signal keywords -> answer**
- "free managed TLS cert for load balancer/CloudFront" -> ACM
- "certificate for CloudFront" -> us-east-1
- "automatic renewal" -> DNS validation, ACM-issued
- "own CA, internal services" -> Private CA via ACM
- "certificate expiring" -> imported cert needs manual replace
- "third-party cert already purchased" -> import into ACM (certificate body, private key, chain)

| X vs Y | X | Y |
|---|---|---|
| ACM public vs imported | Auto renew | Manual renew |
| DNS vs email validation | Auto-renewable | Needs human click |
| ACM vs KMS | X.509 TLS certificates | Cryptographic keys |

**Traps**: wrong Region; deleting validation CNAME; trying to use ACM cert on EC2/ELB in another Region; HTTP-to-HTTPS redirect is an ALB/CloudFront config, not ACM.

## 5. Security, governance, cost, and performance
- TLS 1.2+ security policies on ELB/CloudFront; HSTS; monitor expiry with EventBridge/CloudWatch alarms.
- Private keys stay in ACM (KMS-protected) and never leave for integrated services.
- Cost: no certificate fee for public; pay for resources and Private CA.

## 6. Diagram
Request, DNS validation, and attach to CloudFront (us-east-1) or regional ALB/API Gateway.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html (overview)
- https://docs.aws.amazon.com/acm/latest/userguide/gs-acm-request-public.html (request public cert)
- https://docs.aws.amazon.com/acm/latest/userguide/acm-renewal.html (renewal)
- https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html (integrated services)
- https://docs.aws.amazon.com/acm/latest/userguide/acm-limits.html (quotas)
