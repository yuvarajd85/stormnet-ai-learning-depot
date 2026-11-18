---
id: svc-aws-private-ca
kind: service
domain: services
title: "AWS Private CA for developers"
tasks: ["2.2"]
skills: []
services: ["AWS Private CA"]
sources:
  - https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
  - https://docs.aws.amazon.com/privateca/latest/userguide/PcaCreateCa.html
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html
  - https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html
diagram:
  nodes:
    - { id: root, label: "Root CA", x: 0, y: 0, what: "Top of private hierarchy, rarely used", why: "Trust anchor", tip: "Keep root offline-ish; issue from subordinate" }
    - { id: sub, label: "Subordinate CA", x: 220, y: 0, what: "Issues end-entity certificates", why: "Daily issuance, revocable", tip: "Hierarchy up to 5 levels `[unverified]`" }
    - { id: iss, label: "IssueCertificate / ACM RequestCertificate", x: 440, y: 0, what: "API or ACM requests a private cert", why: "Certificates for services, devices, users", tip: "ACM can auto-renew private certs for integrated services" }
    - { id: wl, label: "Workloads", x: 660, y: 0, what: "ALB, API Gateway, EKS, EC2, IoT devices", why: "mTLS, internal HTTPS, code signing", tip: "Clients must trust the root CA" }
    - { id: rev, label: "CRL / OCSP", x: 440, y: 120, what: "Revocation info published", why: "Invalidate compromised certs", tip: "CRL is written to S3" }
  edges:
    - { from: root, to: sub, label: "signs" }
    - { from: sub, to: iss, label: "" }
    - { from: iss, to: wl, label: "certificate" }
    - { from: sub, to: rev, label: "revoke" }
quiz:
  - q: "A company needs TLS certificates for internal microservices that are not publicly reachable, issued under its own trust hierarchy. Which service?"
    type: single
    options:
      - { text: "AWS Private CA", correct: true, explain: "Private CA creates private root and subordinate CAs that issue private certificates." }
      - { text: "ACM public certificate", correct: false, explain: "Public certs require publicly resolvable domains and publicly trusted CA." }
      - { text: "KMS asymmetric key", correct: false, explain: "KMS keys are not X.509 certificate authorities." }
      - { text: "Secrets Manager", correct: false, explain: "Stores secrets, does not issue certs." }
    source: https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
  - q: "Private certificates issued via ACM from a Private CA should renew automatically. What is required?"
    type: single
    options:
      - { text: "Request the certificate through ACM (with the CA ARN) for use with an integrated service", correct: true, explain: "ACM manages renewal of private certs it issued, for integrated services." }
      - { text: "Call IssueCertificate directly and store the PEM", correct: false, explain: "Directly issued certs are your responsibility to renew." }
      - { text: "Import into IAM", correct: false, explain: "Not applicable." }
      - { text: "Email validation", correct: false, explain: "Not used for private CA certs." }
    source: https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html
  - q: "Which statements about Private CA are true? Choose TWO."
    type: multi
    options:
      - { text: "Clients must be configured to trust the private root CA certificate", correct: true, explain: "Private roots are not in public trust stores." }
      - { text: "You can publish revocation information using CRL or OCSP", correct: true, explain: "Private CA supports revocation." }
      - { text: "Certificates are trusted by all browsers", correct: false, explain: "Only public CAs are." }
      - { text: "It is free", correct: false, explain: "You pay per CA per month and per certificate issued." }
      - { text: "It replaces KMS", correct: false, explain: "Different purpose." }
    source: https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
  - q: "Which use case is best for AWS Private CA?"
    type: single
    options:
      - { text: "Mutual TLS between services or devices with certificates issued by the organization", correct: true, explain: "Private CA is designed for private PKI use such as mTLS." }
      - { text: "Public website for customers", correct: false, explain: "Use ACM public certificate." }
      - { text: "Encrypting S3 objects", correct: false, explain: "Use KMS." }
      - { text: "Storing database passwords", correct: false, explain: "Secrets Manager." }
    source: https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
  - q: "An internal service name such as api.corp.internal needs a certificate. Why can't a public ACM certificate be issued for it?"
    type: single
    options:
      - { text: "Public ACM certificates require publicly verifiable domain ownership; use Private CA for internal names", correct: true, explain: "Private CA issues certificates for private names without public validation." }
      - { text: "ACM never supports DNS names", correct: false, explain: "It does for public domains." }
      - { text: "KMS must sign it first", correct: false, explain: "Not part of issuance." }
      - { text: "Names must be under amazonaws.com", correct: false, explain: "Not required." }
    source: https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
---

## 1. What it is and when to use it
AWS Private CA is a managed private certificate authority. Use it for internal TLS/mTLS, device and workload identity, and code signing where public CA trust is neither needed nor wanted. It integrates with ACM so integrated services get private certificates with managed renewal.

## 2. Key concepts, limits, quotas, pricing dimensions
- **CA types**: root and subordinate; hierarchy can be built entirely in AWS or chain to an external root. Modes: general purpose vs short-lived certificates `[unverified: mode details]`.
- **Operations**: `CreateCertificateAuthority`, `IssueCertificate`, `GetCertificate`, `RevokeCertificate`, `ExportCertificate` (via ACM for exportable). Templates control extensions and validity.
- **Revocation**: CRL (S3-hosted) and OCSP.
- **Access**: IAM policies plus CA resource policies for cross-account sharing (RAM).
- **Pricing**: monthly per CA + per certificate issued `[unverified: rates]`; ACM-managed private certs are billed as Private CA certificates.
- **Audit**: audit report to S3, CloudTrail logs.

## 3. Architecture and integration patterns
- ACM private certs on ALB/API Gateway/Nitro Enclaves; Kubernetes cert-manager plugin and EKS; IoT Core device certificates; Active Directory/Matter/SCEP connectors `[unverified: connectors]`.
- Share a CA across accounts with AWS RAM.
- Dev/test PKI: generate throwaway CA for development certificates (skill 2.2.5).

## 4. Exam focus
**Signal keywords -> answer**
- "internal CA", "private certificates", "mTLS" -> Private CA
- "internal domain, not publicly resolvable" -> Private CA (public ACM cannot validate)
- "revoke compromised certificate" -> CRL/OCSP from Private CA

| X vs Y | X | Y |
|---|---|---|
| Private CA vs ACM public | Private trust hierarchy, costs | Public trust, free for integrated services |
| IssueCertificate vs ACM request | Manual, you renew | Managed renewal for integrated services |

**Traps**: ACM public certificates cannot be issued for private/internal-only DNS names; private certs need the root distributed to clients; deleting a CA has a restore period `[unverified: days]`.

## 5. Security, governance, cost, and performance
- Protect the root, restrict `IssueCertificate` to specific templates, use short validity for workloads, monitor with CloudTrail, enable revocation.
- Cost scales with CAs and certificates; use short-lived mode for high-volume ephemeral certs `[unverified]`.

## 6. Diagram
Root -> subordinate -> issue certificates to workloads, with revocation list.

## 7. Section quiz
Rendered from frontmatter `quiz`. Leave this line only.

## 8. Sources
- https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html (overview)
- https://docs.aws.amazon.com/privateca/latest/userguide/PcaCreateCa.html (create CA)
- https://docs.aws.amazon.com/acm/latest/userguide/acm-overview.html (ACM integration)
- https://docs.aws.amazon.com/acm/latest/userguide/acm-services.html (integrated services)
