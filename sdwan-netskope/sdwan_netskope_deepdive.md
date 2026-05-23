# SD-WAN Deep Dive: Netskope Perspective

## Table of Contents

1. [SD-WAN Fundamentals](#1-sd-wan-fundamentals)
2. [Traditional WAN vs SD-WAN](#2-traditional-wan-vs-sd-wan)
3. [Netskope's SD-WAN Position: Borderless SD-WAN](#3-netskopes-sd-wan-position-borderless-sd-wan)
4. [SASE Architecture & SD-WAN Integration](#4-sase-architecture--sd-wan-integration)
5. [Netskope NewEdge Network](#5-netskope-newedge-network)
6. [Traffic Steering & Intelligent Routing](#6-traffic-steering--intelligent-routing)
7. [Security Stack Integration](#7-security-stack-integration)
8. [Zero Trust Network Access (ZTNA) & SD-WAN](#8-zero-trust-network-access-ztna--sd-wan)
9. [Cloud On-Ramp & SaaS Optimization](#9-cloud-on-ramp--saas-optimization)
10. [Branch & Remote User Architecture](#10-branch--remote-user-architecture)
11. [Deployment Models](#11-deployment-models)
12. [Key Protocols & Technologies](#12-key-protocols--technologies)
13. [Visibility, Analytics & Observability](#13-visibility-analytics--observability)
14. [Use Cases & Reference Architectures](#14-use-cases--reference-architectures)
15. [Competitive Landscape](#15-competitive-landscape)
16. [Migration & Adoption Playbook](#16-migration--adoption-playbook)

---

## 1. SD-WAN Fundamentals

### What is SD-WAN?

Software-Defined Wide Area Network (SD-WAN) decouples the WAN control plane from the data/forwarding plane, enabling centralized management, policy-driven traffic steering, and transport-agnostic connectivity across multiple underlay links (MPLS, broadband internet, LTE/5G, satellite).

### Core SD-WAN Principles

| Principle | Description |
|-----------|-------------|
| **Transport Independence** | Abstract away the physical underlay; use any mix of MPLS, broadband, LTE, 5G |
| **Centralized Orchestration** | Single pane of glass for policy, topology, and configuration |
| **Application-Aware Routing** | Steer traffic per application based on SLA, not just IP routing |
| **Dynamic Path Selection** | Real-time measurement of latency, jitter, packet-loss to pick best path |
| **Zero-Touch Provisioning (ZTP)** | Remote branch bring-up without on-site networking expertise |
| **VPN Overlay** | Encrypted tunnels over untrusted public internet |

### SD-WAN Building Blocks

```
┌──────────────────────────────────────────────────────────┐
│                   SD-WAN Architecture                    │
│                                                          │
│  ┌──────────────┐    ┌────────────────────────────────┐  │
│  │  Management  │    │       Orchestration Layer       │  │
│  │    Plane     │◄──►│  (Policies, Topology, ZTP)     │  │
│  └──────────────┘    └────────────────────────────────┘  │
│          │                        │                       │
│  ┌───────▼───────────────────────▼──────────────────┐    │
│  │               Control Plane                       │    │
│  │   (Routing, Path Selection, SLA Monitoring)       │    │
│  └───────────────────────┬──────────────────────────┘    │
│                          │                                │
│  ┌───────────────────────▼──────────────────────────┐    │
│  │               Data Plane / Forwarding             │    │
│  │    CPE/Edge Device  ──  Underlay Transports       │    │
│  │    (MPLS | Broadband | LTE/5G | Satellite)        │    │
│  └──────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Traditional WAN vs SD-WAN

### Traditional Hub-and-Spoke WAN

- All branch traffic hair-pinned through HQ or data center
- MPLS as primary (expensive, long lead times)
- Manual router/firewall configurations per site
- Poor cloud performance (SaaS traffic backhauled)
- No granular application visibility

### SD-WAN Advantages

| Dimension | Traditional WAN | SD-WAN |
|-----------|----------------|--------|
| Transport | MPLS-only | MPLS + Internet + LTE + 5G |
| Cost | High (MPLS $$$) | Lower (commodity internet) |
| Provisioning | Weeks/months | Hours (ZTP) |
| Application Awareness | None | Deep packet inspection, L7 |
| Cloud Access | Backhauled | Local breakout / direct-to-cloud |
| Management | Per-device CLI | Centralized policy |
| Resilience | Manual failover | Sub-second automated failover |
| Security | Perimeter-only | Integrated or service-chained |

### The Cloud Gap Problem (Why SD-WAN Alone Is Not Enough)

```
Traditional SD-WAN:
Branch ──[Internet breakout]──► SaaS/Cloud
                ↑
         Who secures this?
         No visibility into encrypted SaaS traffic
         No CASB / DLP / Threat Protection
         
Netskope Answer:
Branch ──[SD-WAN]──► Netskope NewEdge PoP ──► SaaS/Cloud
                              ↑
                    Inline security: CASB, SWG,
                    DLP, Threat Protection, ZTNA
```

---

## 3. Netskope's SD-WAN Position: Borderless SD-WAN

### What is Netskope Borderless SD-WAN?

Netskope Borderless SD-WAN is Netskope's native SD-WAN capability (acquired via **Infiot** in 2022) tightly integrated into the Netskope SASE platform. It delivers:

- SD-WAN edge device (physical or virtual) at branches/locations
- Native tunnel integration into Netskope's NewEdge security cloud
- Single-vendor SASE: networking + security from one platform
- Eliminates the need to stitch together separate SD-WAN + SSE products

### Netskope Borderless SD-WAN Key Differentiators

1. **Security-first design**: Traffic steered inline to Netskope SSE (not bolted on)
2. **NewEdge integration**: Branch tunnels terminate at the nearest NewEdge PoP (100+ globally)
3. **Unified policy**: Single policy engine for networking AND security
4. **AI/ML-driven routing**: Intelligent path selection using ML models, not just threshold-based
5. **IoT/OT support**: Device profiling and policy enforcement for unmanaged endpoints
6. **Cloud-native management**: Zero-touch provisioning via Netskope tenant console

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Netskope SASE Platform                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   NewEdge Network                        │   │
│  │  PoP ── PoP ── PoP ── PoP ── PoP ── PoP ── PoP ── PoP  │   │
│  │  (100+ locations, peered with SaaS/IaaS providers)      │   │
│  └─────────────────────────┬────────────────────────────────┘   │
│                            │ IPsec / GRE Tunnels                │
│                 ┌──────────┴──────────┐                         │
│                 │                     │                         │
│    ┌────────────▼───┐      ┌──────────▼──────────┐             │
│    │  Branch Office  │      │   Remote Users      │             │
│    │                 │      │   (Netskope Client) │             │
│    │ ┌─────────────┐ │      └─────────────────────┘             │
│    │ │Borderless   │ │                                           │
│    │ │SD-WAN Edge  │ │                                           │
│    │ │(Physical or │ │                                           │
│    │ │ Virtual CPE)│ │                                           │
│    │ └──────┬──────┘ │                                           │
│    │        │        │                                           │
│    │ ┌──────▼──────┐ │                                           │
│    │ │  Underlay   │ │                                           │
│    │ │MPLS/BB/LTE  │ │                                           │
│    │ └─────────────┘ │                                           │
│    └─────────────────┘                                           │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. SASE Architecture & SD-WAN Integration

### SASE Components

SASE (Secure Access Service Edge), coined by Gartner in 2019, converges:

**Networking (SD-WAN side):**
- SD-WAN
- WAN optimization
- QoS

**Security Service Edge (SSE side):**
- Secure Web Gateway (SWG)
- Cloud Access Security Broker (CASB)
- Zero Trust Network Access (ZTNA)
- Firewall as a Service (FWaaS)
- Data Loss Prevention (DLP)
- Cloud Security Posture Management (CSPM)

### How Netskope Integrates SD-WAN into SASE

```
                        NETSKOPE SASE
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌─────────────────────┐    ┌────────────────────────────┐  │
│  │   SD-WAN (Networking)│    │    SSE (Security)          │  │
│  │                      │    │                            │  │
│  │ • Borderless SD-WAN  │    │ • Next-Gen SWG             │  │
│  │ • Path intelligence  │    │ • CASB (inline + API)      │  │
│  │ • QoS / Traffic      │◄──►│ • ZTNA / Private Access    │  │
│  │   shaping            │    │ • Advanced DLP             │  │
│  │ • WAN optimization   │    │ • Threat Protection        │  │
│  │ • ZTP provisioning   │    │ • FWaaS                    │  │
│  └─────────────────────┘    │ • RBI (Remote Browser)     │  │
│                              │ • Digital Experience Mgmt  │  │
│                              └────────────────────────────┘  │
│                                                              │
│              Unified: Policy | Management | Data             │
│                    Plane | Control Plane                     │
└──────────────────────────────────────────────────────────────┘
```

### SD-WAN + SSE Integration Points

| Integration Point | Description |
|-------------------|-------------|
| **Tunnel to PoP** | SD-WAN CPE establishes IPsec/GRE to nearest NewEdge PoP |
| **Policy Inheritance** | Security policies applied automatically once tunnel is established |
| **Application Classification** | SD-WAN app-awareness feeds into SWG/CASB policy |
| **User Identity** | SAML/OIDC identity propagated through for user-aware security |
| **DEM** | Digital Experience Monitoring spans the SD-WAN underlay to application endpoint |

---

## 5. Netskope NewEdge Network

### NewEdge Architecture

NewEdge is Netskope's purpose-built security cloud, not a proxy service riding on shared CDN infrastructure. Key attributes:

- **100+ PoPs** across 6 continents (as of 2025)
- **Peering relationships** with major SaaS providers (Microsoft 365, Google Workspace, Salesforce, AWS, Azure, GCP) — traffic stays within the same facility or campus
- **Full SSE stack at every PoP** — no capability degradation based on location
- **Private backbone** — inter-PoP traffic rides a private network, not public internet

### Why NewEdge Matters for SD-WAN

Traditional SD-WAN vendors send internet-bound traffic directly to the internet from the branch. Netskope routes branch traffic through NewEdge:

```
Without Netskope:
Branch ──[SD-WAN breakout]──[Public Internet]──► Office 365
         ↑ No security, no visibility, performance varies

With Netskope Borderless SD-WAN:
Branch ──[SD-WAN CPE]──[IPsec tunnel]──► NewEdge PoP ──► Office 365
                                              ↑              ↑
                                      Inline security   Direct peering
                                      SWG/CASB/DLP     (same datacenter)
```

### NewEdge PoP Services

Each NewEdge PoP runs:

```
┌────────────────────────────────────────────────┐
│              NewEdge PoP                        │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │   SWG    │  │   CASB   │  │    ZTNA      │  │
│  │(Proxy +  │  │(Inline + │  │ (App-level   │  │
│  │ TLS insp)│  │ API mode)│  │  access)     │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │   DLP    │  │  FWaaS   │  │    RBI       │  │
│  │(sensitive│  │(L3-L7    │  │(Remote       │  │
│  │  data)   │  │ firewall)│  │ Browser)     │  │
│  └──────────┘  └──────────┘  └──────────────┘  │
│  ┌──────────┐  ┌──────────────────────────────┐ │
│  │ Threat   │  │   Digital Experience Mgmt    │ │
│  │Protection│  │   (DEM / Proactive DEM)      │ │
│  └──────────┘  └──────────────────────────────┘ │
└────────────────────────────────────────────────┘
```

---

## 6. Traffic Steering & Intelligent Routing

### Traffic Classification in Netskope SD-WAN

Netskope Borderless SD-WAN classifies traffic at the edge CPE using:

1. **Deep Packet Inspection (DPI)** — identifies 3000+ applications
2. **DNS-based classification** — domain → app mapping
3. **IP/Port heuristics** — fallback for unknown traffic
4. **Cloud application signatures** — continuously updated by Netskope Threat Research

### Traffic Steering Decisions

```
Branch Traffic
     │
     ▼
┌──────────────────────────────────────────────────────┐
│              Traffic Classification Engine           │
└───────────────────────────┬──────────────────────────┘
                            │
         ┌──────────────────┼──────────────────────┐
         │                  │                      │
         ▼                  ▼                      ▼
┌────────────────┐  ┌───────────────┐  ┌──────────────────┐
│Trusted SaaS    │  │Private/Data   │  │Untrusted/General │
│(O365, Google,  │  │Center Apps    │  │Internet           │
│ Salesforce)    │  │               │  │                  │
└───────┬────────┘  └───────┬───────┘  └────────┬─────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌───────────────┐  ┌────────────────┐  ┌────────────────────┐
│Tunnel →       │  │Tunnel →        │  │Tunnel →            │
│NewEdge PoP    │  │Netskope Private│  │NewEdge PoP (SWG +  │
│(CASB inline)  │  │Access (ZTNA)   │  │Threat Protection)  │
└───────────────┘  └────────────────┘  └────────────────────┘
```

### Path Selection Logic

Netskope SD-WAN continuously measures each WAN link:

| Metric | Measurement Interval | Action Trigger |
|--------|---------------------|----------------|
| Latency (RTT) | Every 100ms | Reroute if threshold exceeded |
| Packet Loss | Per-packet tracking | Automatic path failover |
| Jitter | Rolling window | VoIP/Video priority adjustment |
| Bandwidth | Continuous | Load balancing across links |
| MOS Score | Calculated | UCaaS application optimization |

### SLA-based Policy Example

```yaml
# Example: Steering policy logic (conceptual)
policy_name: "Microsoft Teams Optimization"
application: "Microsoft Teams"
traffic_type: "RTP / Media"

path_preference:
  primary:
    link: broadband_1
    max_latency_ms: 100
    max_jitter_ms: 30
    max_loss_pct: 0.5
  secondary:
    link: lte_failover
    condition: primary_degraded
  tertiary:
    link: mpls
    condition: primary_and_secondary_degraded

security_profile:
  forward_to: newedge_pop
  inspect: true
  casb_policy: "SaaS-Collaboration-Policy"
```

### Packet Duplication & FEC

For latency-sensitive applications (VoIP, video conferencing), Netskope SD-WAN supports:

- **Packet Duplication**: Send same packet on multiple paths simultaneously; receiver picks first arrival
- **Forward Error Correction (FEC)**: Reconstruct lost packets without retransmission
- **Per-packet load balancing**: Distribute across links based on real-time conditions (not just per-flow)

---

## 7. Security Stack Integration

### Inline Security via NewEdge

When SD-WAN traffic is forwarded to NewEdge, every packet passes through the security stack:

```
SD-WAN CPE ──[IPsec]──► NewEdge PoP Security Chain
                                │
                    ┌───────────▼────────────┐
                    │   TLS Inspection        │
                    │   (SSL/TLS decryption)  │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │   App Identification    │
                    │   (5000+ cloud apps)    │
                    └───────────┬────────────┘
                                │
               ┌────────────────┼──────────────────┐
               │                │                  │
    ┌──────────▼──────┐ ┌───────▼──────┐ ┌────────▼──────┐
    │  Threat         │ │  CASB Policy │ │  DLP           │
    │  Protection     │ │  Engine      │ │  (data         │
    │  (malware,      │ │  (allow/     │ │   inspection)  │
    │   phishing,     │ │   block/     │ └───────────────┘
    │   C2 detection) │ │   coach)     │
    └─────────────────┘ └─────────────┘
```

### Netskope CASB in SD-WAN Context

With SD-WAN + CASB inline:

- **Shadow IT discovery**: All SaaS traffic is visible even if encrypted (TLS inspected)
- **Activity-level control**: Not just "allow/block Box" but "allow upload to corporate Box, block personal Box"
- **Instance awareness**: Distinguish corporate Google Drive from personal Google Drive
- **Coaching**: Real-time user notification when accessing risky apps (instead of hard block)
- **API-mode CASB**: Complements inline — scans existing data at rest in SaaS platforms

### DLP in SD-WAN Traffic

Netskope DLP inspects traffic flowing through NewEdge:

| DLP Capability | SD-WAN Relevance |
|---------------|-----------------|
| Exact Data Match (EDM) | Detect specific sensitive records (SSN, credit card, PII) in uploads |
| Document Fingerprinting | Detect proprietary documents being exfiltrated |
| Regex/Keyword patterns | Custom patterns for industry compliance |
| Image analysis | OCR on images to detect text-based sensitive data |
| Encrypted content | Inspect after TLS decryption |

### Threat Protection

SD-WAN internet breakout without security = direct exposure to:
- Phishing pages (credential theft)
- Malware downloads
- Command-and-control (C2) communication
- DNS-based attacks

Netskope addresses this via:
- **Next-gen SWG**: URL filtering, reputation scoring, category blocking
- **AI-powered threat detection**: ML models trained on Netskope's telemetry (billions of daily transactions)
- **Cloud Sandbox**: Execute suspicious files in isolated environment before delivery
- **DNS Security**: Block malicious domains at resolution time
- **RBI (Remote Browser Isolation)**: Risky sites rendered remotely, only pixels sent to user

---

## 8. Zero Trust Network Access (ZTNA) & SD-WAN

### The Problem: VPN vs. ZTNA

Traditional VPN grants broad network access once authenticated:

```
VPN Model:
User authenticates ──► Full LAN access granted
                             ↑
                    "Castle and moat" — lateral movement possible

ZTNA Model:
User authenticates ──► Access to SPECIFIC app only
                        No network-level access
                        Continuous trust verification
```

### Netskope Private Access (NPA) — ZTNA Component

NPA is Netskope's ZTNA product, integrated with SD-WAN:

```
┌─────────────────────────────────────────────────────────────┐
│              ZTNA with Netskope Private Access              │
│                                                             │
│  Remote User ──[Netskope Client]──► NewEdge PoP            │
│       │                                  │                  │
│       │  Identity verified               │                  │
│       │  Device posture checked          │                  │
│       │                                  ▼                  │
│       │                         Netskope Private Access     │
│       │                         Policy Engine               │
│       │                                  │                  │
│       │                    ┌─────────────▼──────────────┐   │
│       │                    │  Publisher (lightweight     │   │
│       └───────────────────►│  connector in DC/cloud)     │   │
│                            │                            │   │
│                            │  App: SAP, Jenkins,        │   │
│                            │  Internal Wiki, etc.       │   │
│                            └────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### SD-WAN + ZTNA Convergence for Branch

Branch offices benefit from both SD-WAN (site connectivity) AND ZTNA (application-level access):

```
Branch User
    │
    ▼
Borderless SD-WAN CPE
    │
    ├──── Internet/SaaS traffic ──► NewEdge PoP (SWG/CASB)
    │
    ├──── Private app traffic ──► NewEdge PoP ──► NPA Publisher ──► App
    │                              (ZTNA policy enforced)
    │
    └──── Data center traffic ──► MPLS or IPsec to DC
```

### ZTNA Policy Factors

Netskope NPA evaluates access based on:

| Factor | Examples |
|--------|---------|
| User identity | SAML/OIDC from IdP (Okta, Azure AD, Ping) |
| Device posture | OS version, patch level, EDR status, disk encryption |
| Location | Office, home, public wifi |
| Application | Specific app + specific action (read vs write) |
| Risk score | Adaptive trust score based on behavior |
| Time | Business hours enforcement |

---

## 9. Cloud On-Ramp & SaaS Optimization

### The SaaS Performance Challenge

When branch users access SaaS through a central hub:

```
Latency = Branch→HQ + HQ→Internet + Internet→SaaS
         = 20ms   +   5ms        +    40ms       = 65ms

With Netskope SD-WAN local breakout via nearest NewEdge PoP:
Latency = Branch→NewEdge PoP + NewEdge→SaaS (peered)
         = 15ms              +    2ms        = 17ms
```

### Microsoft 365 Optimization

Netskope has specific optimizations for Microsoft 365:

1. **Differentiated traffic categories** (per Microsoft's published recommendations):
   - **Optimize**: Teams media, SharePoint/OneDrive large transfers → highest priority, direct breakout
   - **Allow**: Microsoft 365 core services → local breakout via NewEdge
   - **Default**: Other traffic → standard SWG inspection

2. **Microsoft Azure peering**: NewEdge PoPs are co-located or directly peered with Azure front doors

3. **Teams QoS**: DSCP marking preserved through SD-WAN tunnels

### IaaS On-Ramp

For AWS/Azure/GCP access:

```
Branch ──[SD-WAN]──► NewEdge PoP ──► AWS Direct Connect / 
                          │           Azure ExpressRoute /
                          │           GCP Interconnect
                          │
                    (NewEdge PoPs have
                     cloud provider peering)
```

- Eliminates need for separate cloud connectivity from each branch
- Security policy applied before traffic hits cloud VPC/VNet
- Consistent access policy whether user is at branch or remote

---

## 10. Branch & Remote User Architecture

### Branch Architecture with Netskope Borderless SD-WAN

```
┌──────────────────────────────────────────────────────┐
│                    Branch Office                      │
│                                                       │
│  ┌──────────────────────────────────────────────┐    │
│  │           LAN Segment                         │    │
│  │  PCs | Phones | Printers | IoT Devices        │    │
│  └────────────────────┬─────────────────────────┘    │
│                       │ LAN                           │
│           ┌───────────▼──────────────┐                │
│           │   Borderless SD-WAN Edge  │                │
│           │   (Hardware or vCPE)      │                │
│           │                           │                │
│           │  ┌──────────────────────┐ │                │
│           │  │ App Classification   │ │                │
│           │  │ Path Selection       │ │                │
│           │  │ QoS / Traffic Shaper │ │                │
│           │  │ Firewall (L4)        │ │                │
│           │  │ NAT                  │ │                │
│           │  └──────────────────────┘ │                │
│           └───┬──────────┬────────────┘                │
│               │          │                             │
│    ┌──────────▼──┐  ┌────▼──────────┐                 │
│    │  Broadband   │  │   4G/5G LTE   │                 │
│    │  (Primary)   │  │  (Secondary)  │                 │
│    └──────────────┘  └───────────────┘                 │
└──────────────────────────────────────────────────────┘
                │               │
                └───────┬───────┘
                        │ IPsec Tunnels
                        ▼
               NewEdge PoP (nearest)
```

### Remote User Architecture

```
┌─────────────────────────────────────────────────┐
│              Remote / Home User                  │
│                                                  │
│  ┌─────────────────────────────────────────┐    │
│  │           Laptop / Mobile               │    │
│  │                                         │    │
│  │  ┌─────────────────────────────────┐   │    │
│  │  │    Netskope Client (Agent)       │   │    │
│  │  │                                  │   │    │
│  │  │  • Steers traffic to NewEdge     │   │    │
│  │  │  • Device posture check          │   │    │
│  │  │  • User identity propagation     │   │    │
│  │  │  • Split tunnel support          │   │    │
│  │  └─────────────────────────────────┘   │    │
│  └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
         │ Home ISP / Cellular
         ▼
    NewEdge PoP
         │
    ┌────┴──────────────────────────────┐
    │  SWG | CASB | ZTNA | DLP | FWaaS │
    └───────────────────────────────────┘
```

### Agentless Access (Clientless ZTNA)

For unmanaged devices (contractors, BYOD, partners):

```
Unmanaged Device ──► Browser ──► Netskope Reverse Proxy ──► Internal App
                                       ↑
                          (No agent required)
                          Identity via IdP login
                          Limited access policy
                          Watermarking / screenshot prevention
```

---

## 11. Deployment Models

### Model 1: Greenfield (SD-WAN + SSE from Day 1)

Best for new deployments or full refreshes:

- Deploy Borderless SD-WAN CPE at all branches
- Retire MPLS or keep as secondary link
- All internet traffic via NewEdge (no separate proxy needed)
- ZTNA replaces VPN for remote access

### Model 2: SD-WAN Integration (Existing SD-WAN → Netskope SSE)

For organizations with existing SD-WAN (Cisco Viptela, VMware VeloCloud, Fortinet, etc.):

```
Existing SD-WAN CPE ──[IPsec/GRE]──► Netskope NewEdge PoP
                                            │
                                     SSE services applied
                                     (SWG, CASB, DLP, etc.)
```

Supported via:
- **IPsec tunnel**: Standard IKEv2 integration
- **GRE tunnel**: Where IPsec overhead is a concern
- **Certified integrations**: Cisco SD-WAN, VMware VeloCloud, Versa, Aruba EdgeConnect

### Model 3: Client-Only (No SD-WAN CPE)

Branch users use Netskope Client directly:
- Best for small offices or fully-remote organizations
- No hardware required
- Less WAN optimization capability

### Model 4: Hybrid (Phased Migration)

```
Phase 1: Deploy Netskope Client for remote users
Phase 2: Stand up Netskope PoP tunnels from existing SD-WAN
Phase 3: Replace SD-WAN CPE with Borderless SD-WAN Edge
Phase 4: Decommission VPN, reduce/eliminate MPLS
```

---

## 12. Key Protocols & Technologies

### Tunnel Protocols

| Protocol | Use Case | Netskope Support |
|----------|---------|-----------------|
| IPsec IKEv2 | Branch-to-PoP, PoP-to-DC | Yes (primary) |
| GRE | Tunnel aggregation | Yes |
| DTLS | Netskope Client (UDP-based for lower latency) | Yes |
| TLS | Netskope Client (TCP fallback) | Yes |
| WireGuard | Modern VPN alternative | Roadmap |

### Routing Protocols

| Protocol | Context |
|---------|---------|
| BGP | Exchange routes between SD-WAN and DC; MPLS integration |
| OSPF | Internal campus/branch routing |
| Static | Simple branch deployments |
| SD-WAN overlay routing | Policy-based, app-aware (proprietary) |

### QoS & Traffic Shaping

- **DSCP preservation**: Honor and propagate QoS markings through tunnels
- **Shaping at ingress/egress**: Rate limiting per application class
- **Priority queuing**: Real-time traffic (VoIP, video) ahead of bulk (backup, updates)
- **Application-based bandwidth allocation**: Guaranteed minimum bandwidth per app

### Encryption

| Component | Encryption Standard |
|-----------|---------------------|
| Branch-to-PoP tunnels | AES-256-GCM |
| TLS inspection | TLS 1.2 / 1.3 |
| Client-to-PoP | TLS 1.3 / DTLS 1.2 |
| Data at rest | AES-256 |
| Management plane | TLS 1.3 |

---

## 13. Visibility, Analytics & Observability

### Netskope Advanced Analytics

All SD-WAN + security telemetry flows into Netskope's unified data lake:

```
┌─────────────────────────────────────────────────────────────┐
│                 Netskope Advanced Analytics                  │
│                                                             │
│  Inputs:                                                    │
│  • SD-WAN path metrics (latency, loss, jitter)              │
│  • Application usage per user/branch                         │
│  • Security events (threats, DLP violations, CASB alerts)   │
│  • User behavior anomalies                                   │
│  • Device posture signals                                    │
│                                                             │
│  Dashboards:                                                │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Network     │  │  Security    │  │  User/App         │  │
│  │ Performance │  │  Posture     │  │  Experience       │  │
│  │ Dashboard   │  │  Dashboard   │  │  Dashboard        │  │
│  └─────────────┘  └──────────────┘  └───────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Digital Experience Management (DEM)

Netskope DEM (Proactive DEM) provides:

- **Synthetic monitoring**: Simulated user transactions to SaaS endpoints from each branch/PoP
- **Real User Monitoring (RUM)**: Actual user session performance data
- **Hop-by-hop analysis**: Identify where latency is introduced (LAN, underlay, PoP, SaaS)
- **Correlation**: Correlate network issues with security events

```
Branch User → LAN → SD-WAN CPE → Underlay → NewEdge PoP → SaaS
    ↑           ↑        ↑           ↑              ↑         ↑
   DEM         DEM      DEM         DEM            DEM       DEM
 measures    checks   path      WAN link         PoP      App
 app perf    LAN      perf       metrics        health   response
```

### SIEM & SOAR Integration

Netskope exports telemetry to:
- **Splunk** (certified app available)
- **Microsoft Sentinel**
- **IBM QRadar**
- **Elastic SIEM**
- **Generic syslog / CEF**

Via:
- REST API (pull-based)
- Syslog (push-based)
- Cloud Storage export (AWS S3, GCS, Azure Blob)

---

## 14. Use Cases & Reference Architectures

### Use Case 1: Branch Internet Breakout with Security

**Problem**: Branches accessing internet directly (SD-WAN breakout) without security controls.

**Netskope Solution**:
```
Branch CPE ──[IPsec]──► NewEdge PoP (SWG + Threat Prot) ──► Internet
```

**Outcome**: Full URL filtering, malware protection, application control on all branch internet traffic.

### Use Case 2: Cloud Application Governance (Shadow IT)

**Problem**: Employees using unapproved SaaS apps from branch networks.

**Netskope Solution**:
- CASB inline inspects all cloud traffic
- Application Risk Score assigned to 65,000+ cloud apps
- Real-time blocking of high-risk apps
- Coaching messages for borderline apps
- Audit logs for compliance

### Use Case 3: Secure Remote Access (VPN Replacement)

**Problem**: VPN gives broad network access; difficult to scale; poor UX.

**Netskope Solution**:
```
Remote User ──[Netskope Client]──► NewEdge ──► NPA Publisher ──► App
                                       ↑
                              Identity + Device posture
                              App-level access only
                              No network-level exposure
```

### Use Case 4: M&A Integration

**Problem**: Merging network of acquired company is complex, risky, time-consuming.

**Netskope Solution**:
- Deploy Netskope Client or SD-WAN CPE at acquired company sites
- Apply Netskope security policies immediately (no network changes needed)
- Acquired users access corporate apps via NPA (no network routing required)
- Phased network integration without security gaps

### Use Case 5: Retail Branch Rollout

**Problem**: 500+ retail locations, each need secure internet + POS connectivity.

**Netskope Solution**:
- Zero-touch provisioning of Borderless SD-WAN CPE
- Dual ISP (broadband + LTE) for resilience
- POS traffic segmented and secured
- Guest WiFi isolated and inspected
- IoT devices (cameras, HVAC) on separate VLAN with policy enforcement

### Use Case 6: OT/IoT Security at Industrial Sites

**Problem**: OT devices (PLCs, SCADA, sensors) on same network as IT.

**Netskope Solution**:
- Device profiling at SD-WAN edge (fingerprinting by traffic patterns, DHCP, mDNS)
- Micro-segmentation via SD-WAN policy
- Anomaly detection on OT traffic patterns
- IT/OT traffic separation enforced at CPE

---

## 15. Competitive Landscape

### SD-WAN Market Context

| Vendor | SD-WAN Product | Security Integration |
|--------|---------------|---------------------|
| **Netskope** | Borderless SD-WAN (Infiot) | Native SASE (SWG/CASB/ZTNA/DLP built-in) |
| Cisco | SD-WAN (Viptela) | Umbrella (separate product, integrations) |
| VMware/Broadcom | VeloCloud | SASE with Symantec (acquired) |
| Fortinet | FortiSD-WAN | FortiSASE (integrated security) |
| Palo Alto | Prisma SD-WAN (CloudGenix) | Prisma Access (SSE) |
| Cato Networks | Cato SD-WAN | Cato SASE Cloud |
| Aryaka | Aryaka SD-WAN | Aryaka SASE (SmartSecure) |
| Versa | Versa SD-WAN | Versa SASE |

### Netskope Differentiation

1. **Security-first heritage**: Started as CASB leader, not SD-WAN first — security is the strength
2. **NewEdge quality**: Private backbone, full-stack at every PoP (competitors may offer limited services at smaller PoPs)
3. **Data context**: Deep understanding of SaaS app activity (not just URLs) — instance awareness, activity control
4. **ML/AI**: Cloud Access Connector trained on Netskope's unique telemetry dataset (billions of transactions daily)
5. **CASB depth**: #1 in CASB — others integrating SD-WAN into lighter CASB capabilities

### When Netskope SD-WAN is the Best Fit

- Organizations prioritizing security-first SASE approach
- Heavy SaaS usage (Microsoft 365, Google Workspace, Salesforce, Box)
- Sensitive data (regulated industries: financial, healthcare, legal)
- Strong DLP requirements
- Mixed workforce (employees + contractors + BYOD)
- Multi-cloud environments

---

## 16. Migration & Adoption Playbook

### Phase 1: Assessment (Weeks 1–4)

```
□ Inventory all branch sites (count, size, connectivity)
□ Document current WAN topology (MPLS circuits, bandwidth, cost)
□ Identify top 20 applications used by branch users
□ Assess current security posture (existing firewalls, proxies, CASB)
□ Define success metrics (latency targets, security KPIs, cost reduction goals)
□ Identify pilot sites (2–3 representative branches)
```

### Phase 2: Pilot (Weeks 5–12)

```
□ Deploy Netskope tenant, configure IdP integration (Okta/Azure AD)
□ Set up NewEdge tunnel from pilot site SD-WAN CPE or existing SD-WAN
□ Enable SWG with permissive policy (monitor-only initially)
□ Identify shadow IT discovered in pilot sites
□ Enable CASB for Microsoft 365 and Salesforce
□ Validate DEM baseline performance metrics
□ Iterate policy with security team feedback
```

### Phase 3: Rollout (Months 3–9)

```
□ Deploy ZTP-provisioned Borderless SD-WAN CPE to all branches
□ Cutover internet traffic from local breakout to NewEdge tunnels
□ Enable DLP policies (start with high-confidence rules)
□ Roll out Netskope Client to all managed devices
□ Configure NPA for top 10 internal applications (VPN replacement)
□ Train helpdesk on Netskope dashboards and alerts
□ Establish runbook for security incident response
```

### Phase 4: Optimization (Month 10+)

```
□ Tune QoS policies based on real traffic data
□ Expand DLP rules based on data discovery findings
□ Enable advanced threat protection features (sandbox, RBI)
□ Integrate Netskope telemetry with SIEM
□ Review MPLS contracts for cost reduction/elimination
□ Quarterly business review: security posture improvements, cost savings
```

### Key Success Metrics

| Metric | Baseline | Target |
|--------|---------|--------|
| Microsoft 365 latency | 80ms (hub breakout) | <20ms (NewEdge) |
| VPN connection time | 30+ seconds | <5s (ZTNA) |
| Shadow IT visibility | 0% | 100% |
| DLP incidents detected | Unknown | Measured & trending |
| MPLS cost | $X/month | Reduced by 40–60% |
| Mean time to detect threat | Days | Minutes |
| Branch provisioning time | 2–4 weeks | <4 hours (ZTP) |

---

## Summary: Netskope SD-WAN Value Proposition

```
┌─────────────────────────────────────────────────────────────────┐
│                  Netskope SASE Value Summary                    │
│                                                                 │
│  CONNECTIVITY                    SECURITY                       │
│  ─────────────                   ──────────                     │
│  ✓ Any transport (MPLS/BB/LTE)   ✓ Inline TLS inspection       │
│  ✓ Zero-touch provisioning       ✓ CASB (inline + API)         │
│  ✓ Application-aware routing     ✓ Advanced DLP                 │
│  ✓ Sub-second failover           ✓ Threat protection            │
│  ✓ WAN optimization              ✓ ZTNA (VPN replacement)      │
│  ✓ 100+ global PoPs              ✓ Remote browser isolation     │
│                                                                 │
│  EXPERIENCE                      OPERATIONS                     │
│  ──────────                      ──────────                     │
│  ✓ SaaS performance (NewEdge     ✓ Single management console    │
│    peering with O365/Google)     ✓ Unified policy engine        │
│  ✓ Digital experience monitoring ✓ Advanced analytics           │
│  ✓ Proactive issue detection     ✓ SIEM integration             │
│  ✓ Consistent UX branch/remote   ✓ Compliance reporting         │
└─────────────────────────────────────────────────────────────────┘
```

**The core Netskope SD-WAN thesis**: Traditional SD-WAN solves the connectivity problem but creates a security gap at the internet breakout. Netskope closes that gap by making the security cloud (NewEdge) the destination for all branch internet traffic — so connectivity and security are unified, not bolted together.
