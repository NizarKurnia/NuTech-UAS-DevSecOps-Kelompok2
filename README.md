# NuTech Digital — E-Commerce DevSecOps Pipeline

Proyek Akhir (UAS) Mata Kuliah **DevOpsSec** — Program Studi Teknik Informatika, STT Terpadu Nurul Fikri.  
Repositori ini berisi aplikasi web e-commerce sederhana berbasis **Node.js (Express)** beserta implementasi pipeline **DevSecOps** terintegrasi secara *end-to-end*, mulai dari *Version Control*, *CI/CD*, *SAST*, *Configuration Management*, *Containerization*, *Monitoring & Alerting*, hingga *Centralized Logging*.

---

## Arsitektur Sistem

![Arsitektur Sistem NuTech Digital](docs/architecture.png)

**Alur Pipeline End-to-End:**
1. **Source Control (GitHub & GitFlow):** Developer melakukan *push* ke branch `feature/*` dan membuat Pull Request ke `develop` atau `main`.
2. **Continuous Integration & SAST (GitHub Actions + SonarQube):** Pipeline otomatis menjalankan *build*, *unit test* (coverage $\ge 70\%$), pemindaian keamanan kode via SonarQube (*Quality Gate*), dan *archive artifact*, serta mengirim notifikasi ke Discord.
3. **Continuous Deployment & Config Management (GitHub Actions + Ansible):** Jika CI lolos, Ansible men-deploy stack ke server *staging* secara *idempotent* dengan kredensial terenkripsi (*Ansible Vault*), dilanjutkan *health check* (`/health`). Deployment ke *production* melalui *manual approval* (*Production Gate*) dan dilengkapi *automatic rollback* bila gagal.
4. **Kontainerisasi & Orkestrasi (Docker & Docker Compose):** Aplikasi berjalan menggunakan *multi-stage Dockerfile* di balik Nginx reverse proxy bersama database PostgreSQL.
5. **Monitoring & Alerting (Prometheus + Alertmanager + Grafana):** Metrik dari `/metrics`, `node-exporter`, `cAdvisor`, dan Nginx dipantau secara *real-time* di Grafana serta memicu alert otomatis saat terjadi anomali.
6. **Manajemen Log Terpusat (ELK Stack + Filebeat):** Log container Nginx dan aplikasi dikumpulkan otomatis oleh Filebeat, di-parsing oleh Logstash, disimpan di Elasticsearch (`nginx-logs-*` & `app-logs-*`), dan divisualisasikan di Kibana.

---

## Struktur Direktori

```text
nutech-kelompokA/
├── .github/workflows/   # Konfigurasi CI/CD pipeline (GitHub Actions)
├── ansible/             # Playbook provision.yml, deploy.yml, inventory & vault
├── docs/                # Dokumentasi teknis & diagram arsitektur (architecture.png)
├── elk/                 # Konfigurasi Elasticsearch, Logstash, Kibana, & Filebeat
├── grafana/             # File provisioning YAML & dashboard JSON Grafana
├── monitoring/          # Konfigurasi prometheus.yml, alert.rules.yml, & alertmanager.yml
├── nginx/               # Konfigurasi reverse proxy (nginx.conf)
├── src/                 # Source code aplikasi Express (app.js, server.js)
├── tests/               # Unit test suite (Jest & Supertest)
├── Dockerfile           # Multi-stage build (builder & production alpine)
├── docker-compose.yml   # Orkestrasi service (app, db, nginx, prometheus)
└── package.json         # Dependensi & script npm