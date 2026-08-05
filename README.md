# 🌎 Latam Model Index (LMI)

<div align="center">

# Building the Open Infrastructure for AI Model Evaluation in Latin America

### **The first open platform dedicated to evaluating, certifying, benchmarking, and comparing Large Language Models (LLMs) developed for Chile and Latin America.**

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
![Status](https://img.shields.io/badge/Status-Active%20Development-success)
![Research](https://img.shields.io/badge/Research-Infrastructure-purple)
![Open Source](https://img.shields.io/badge/Open%20Source-❤-red)
![AI](https://img.shields.io/badge/Artificial%20Intelligence-LLMs-blueviolet)
![Version](https://img.shields.io/badge/version-v0.1-orange)

*"Infrastructure, not another model repository."*

</div>

---

# 🚀 Vision

**Latam Model Index (LMI)** is an open scientific infrastructure that aims to become the **standard evaluation platform** for Artificial Intelligence models across Chile and Latin America.

Unlike Hugging Face, which focuses on model distribution, or Chatbot Arena, which specializes in pairwise comparisons, **LMI integrates the complete evaluation ecosystem** into a single platform.

Our mission is simple:

> **Every AI model developed in Latin America should be evaluated before being deployed.**

---

# 🎯 Mission

Develop an open, transparent, reproducible, and collaborative ecosystem that enables researchers, universities, startups, governments, and companies to objectively evaluate AI models under standardized methodologies.

---

# 🌎 Why Latin America Needs LMI

The AI ecosystem currently lacks an infrastructure focused on the realities of Latin America.

Existing platforms evaluate mostly English-language models using English benchmarks.

However, they do not evaluate:

- 🇨🇱 Chilean Spanish
- 🇲🇽 Mexican Spanish
- 🇦🇷 Argentine Spanish
- 🇨🇴 Colombian Spanish
- 🇵🇪 Peruvian Spanish
- Regional legislation
- Local education
- Public administration
- Latin American culture
- Regional knowledge

LMI fills this gap.

---

# ✨ Main Features

## 📚 Model Registry

A centralized registry where every AI model has its own technical profile.

Each model includes:

- Base Model
- Architecture
- Parameters
- Context Length
- Fine-tuning Method
- LoRA Configuration
- Training Dataset
- License
- Organization
- Author
- Publication Date
- Version History
- Evaluation Results

---

## 🧪 Evaluation Hub

Automatic benchmarking platform.

Supports:

- Reasoning
- Mathematics
- Coding
- Hallucination Detection
- Safety
- Instruction Following
- Tool Use
- Long Context
- Spanish Evaluation
- Regional Benchmarks

Every benchmark is reproducible.

---

## ⚔️ Arena

Inspired by LMSYS Chatbot Arena.

Users compare anonymous model responses.

Features:

- Blind comparisons
- Elo Ranking
- Bradley-Terry Ranking
- Community Voting
- Confidence Intervals
- Human Evaluation

---

## 🔬 Fine-Tuning Laboratory

Designed for researchers.

Supports experiments using:

- LoRA
- QLoRA
- Unsloth
- PEFT
- DPO
- PPO
- ORPO

Tracks:

- Hyperparameters
- Adapters
- Checkpoints
- GGUF Models
- Merged Models
- Training Curves
- Evaluation Metrics

---

## 📈 Latam Model Index (LMI)

Every model receives an overall quality score.

The LMI score combines:

| Dimension | Weight |
|------------|---------|
| Response Quality | ✓ |
| Robustness | ✓ |
| Hallucination Resistance | ✓ |
| Safety | ✓ |
| Latency | ✓ |
| Cost | ✓ |
| Memory Consumption | ✓ |
| Spanish Fluency | ✓ |
| Regional Knowledge | ✓ |
| Reproducibility | ✓ |

The methodology is fully open and versioned.

---

# 🏛 Platform Architecture

```
                         +----------------------+
                         |   Web Application    |
                         +----------+-----------+
                                    |
          -----------------------------------------------------
          |            |             |            |            |
          |            |             |            |            |
     Model Registry  Arena     Evaluation Hub  Fine-Tuning  API
                                         |
                                  Benchmark Engine
                                         |
         ---------------------------------------------------------
         |             |             |             |             |
     MMLU        HumanEval      GSM8K      Spanish Benchmarks   Custom Tests
                                         |
                          HuggingFace / Ollama / llama.cpp
```

---

# 🤖 Supported Models

Current roadmap includes:

- Llama
- Qwen
- Mistral
- Gemma
- DeepSeek
- Phi
- GPT OSS
- Falcon
- GGUF Models
- Hugging Face Models
- Ollama Models
- LoRA Adapters

---

# 🛠 Technology Stack

## Backend

- FastAPI
- Python
- Pydantic
- SQLAlchemy

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Database

- Firebase Firestore

## Authentication

- Firebase Auth

## AI Inference

- Ollama
- llama.cpp
- Hugging Face Inference
- OpenAI Compatible APIs

## Fine-Tuning

- Unsloth
- PEFT
- Transformers
- TRL

## Evaluation

- lm-evaluation-harness
- HumanEval
- MMLU
- GSM8K
- BBH
- HELM
- MT-Bench
- Custom Latam Benchmarks

## Infrastructure

- Docker
- GitHub Actions
- Vercel
- Cloud Run

---

# 📊 Future Benchmarks

The platform will include evaluation suites for:

- Education
- Law
- Healthcare
- Government
- Finance
- Programming
- Mathematics
- Scientific Writing
- Spanish NLP
- Chilean Knowledge
- Latin American Culture

---

# 🔥 Research Areas

LMI promotes research in:

- Model Evaluation
- AI Benchmarking
- Fine-Tuning
- LoRA Merging
- Model Soups
- TIES-Merging
- DARE
- Reinforcement Learning
- AI Safety
- Explainability
- Responsible AI
- AI Governance

---

# 📅 Roadmap

## Phase 1

- ✅ Model Registry
- ✅ Authentication
- ✅ Dashboard

---

## Phase 2

- Evaluation Engine
- Benchmark Execution
- Automatic Reports

---

## Phase 3

- Arena
- Elo Rankings
- Community Voting

---

## Phase 4

- Fine-Tuning Laboratory
- Experiment Tracking
- Hyperparameter Comparison

---

## Phase 5

- Latam Model Index
- Public Leaderboards

---

## Phase 6

- University Rankings
- Company Rankings
- Government Evaluation Portal

---

## Phase 7

- Public Research API
- Dataset Registry
- Open Benchmark Marketplace

---

# 🤝 Contributing

We welcome contributions from:

- Researchers
- Universities
- AI Engineers
- Data Scientists
- Government Institutions
- Open Source Communities

Together we can build the AI evaluation infrastructure that Latin America deserves.

---

# 🎓 Academic Vision

Latam Model Index is more than software.

It is an **open scientific infrastructure** designed to:

- Standardize AI evaluation.
- Promote reproducible research.
- Encourage collaboration.
- Advance trustworthy AI.
- Create regional benchmarks.
- Support public policy.
- Accelerate AI innovation.

---

# 🌟 Long-Term Goal

Our vision is that, in the near future:

> **Every AI model developed in Chile and Latin America will be evaluated, benchmarked, and certified through Latam Model Index before deployment.**

---

# 📄 Citation

Coming Soon

---

# 📜 License

Apache License 2.0

---

# 👨‍💻 Founder

## Ángel Troncoso

**AI Researcher | Professor | Open Source Advocate**

Building the future of trustworthy AI infrastructure for Latin America.

---

<div align="center">

## ⭐ If you believe Latin America deserves its own AI evaluation infrastructure, give this repository a Star.

**Building the future of AI evaluation, one benchmark at a time.**

</div>
