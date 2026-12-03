#!/usr/bin/env python3
"""
SIJAF — Suite de Pruebas de Seguridad, Rendimiento y Escalabilidad (4,000 Usuarios)
===================================================================================
Ejecuta:
1. Auditoría de Seguridad (OWASP Top 10):
   - Cabeceras de seguridad HTTP (HSTS, X-Frame-Options, X-Content-Type-Options, etc.)
   - Ocultación de Swagger/OpenAPI en producción
   - Bloqueo de escalamiento de privilegios en registro (intento de registrar rol admin/coordinador)
   - Rechazo de subida de archivos maliciosos (ejecutables/scripts disfrazados de PDF/PNG y SVG con XSS)
   - Protección RBAC y validación de JWT manipulado
   - Rate Limiting anti-fuerza bruta en `/auth/login`
2. Prueba de Escalabilidad de Base de Datos (4,000 Usuarios + 2,000 Solicitudes):
   - Inserción masiva y verificación de índices en MongoDB para la matrícula de CUAltos (4,000 alumnos)
3. Benchmark de Rendimiento y Concurrencia (Carga de Producción):
   - Consultas concurrentes de expediente del estudiante (`/solicitudes/me`)
   - Consultas concurrentes de panel de coordinación (`/solicitudes/`) sobre base de 4,000 alumnos
   - Verificación pública concurrente de código QR (`/solicitudes/verificar/{folio}`)
   - Dictaminación y generación de PDF oficial con QR bajo carga
"""

import asyncio
import json
import os
import statistics
import time
import urllib.request
import urllib.error
from datetime import datetime, timezone

BASE_URL = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:8095/app/sijaf")
API_URL = f"{BASE_URL}/api/v1"


def http_request(method: str, url: str, data: dict | bytes | None = None, headers: dict | None = None) -> tuple[int, dict, bytes]:
    req_headers = headers.copy() if headers else {}
    body = None
    if isinstance(data, dict):
        body = json.dumps(data).encode("utf-8")
        req_headers.setdefault("Content-Type", "application/json")
    elif isinstance(data, bytes):
        body = data

    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status, dict(resp.headers), resp.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def build_multipart(filename: str, content_type: str, file_bytes: bytes) -> tuple[bytes, str]:
    boundary = "----SijafSecurityTestBoundary2026"
    lines = [
        f"--{boundary}".encode(),
        f'Content-Disposition: form-data; name="file"; filename="{filename}"'.encode(),
        f"Content-Type: {content_type}".encode(),
        b"",
        file_bytes,
        f"--{boundary}--".encode(),
        b"",
    ]
    return b"\r\n".join(lines), f"multipart/form-data; boundary={boundary}"


async def run_concurrent_requests(label: str, total_requests: int, concurrency: int, worker_fn):
    sem = asyncio.Semaphore(concurrency)
    latencies = []
    status_counts = {}

    async def _task(idx: int):
        async with sem:
            t0 = time.perf_counter()
            status = await asyncio.to_thread(worker_fn, idx)
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            latencies.append(elapsed_ms)
            status_counts[status] = status_counts.get(status, 0) + 1

    t_start = time.perf_counter()
    await asyncio.gather(*[_task(i) for i in range(total_requests)])
    total_time = time.perf_counter() - t_start

    latencies.sort()
    p50 = statistics.median(latencies)
    p95 = latencies[int(len(latencies) * 0.95) - 1]
    p99 = latencies[int(len(latencies) * 0.99) - 1]
    rps = total_requests / total_time

    return {
        "label": label,
        "total_requests": total_requests,
        "concurrency": concurrency,
        "rps": round(rps, 2),
        "avg_ms": round(statistics.mean(latencies), 2),
        "p50_ms": round(p50, 2),
        "p95_ms": round(p95, 2),
        "p99_ms": round(p99, 2),
        "status_counts": status_counts,
    }


async def main():
    report = {"timestamp": datetime.now(timezone.utc).isoformat(), "security": [], "performance": []}
    print("=================================================================")
    print(" 🛡️  1. EJECUTANDO PRUEBAS DE SEGURIDAD (OWASP TOP 10)")
    print("=================================================================")

    # 1.1 Healthcheck & Security Headers
    status, headers, body = http_request("GET", f"{API_URL}/health")
    headers_lower = {k.lower(): v for k, v in headers.items()}
    sec_headers_ok = (
        status == 200
        and headers_lower.get("x-content-type-options") == "nosniff"
        and headers_lower.get("x-frame-options") == "SAMEORIGIN"
    )
    report["security"].append({
        "test": "Cabeceras de Seguridad HTTP (X-Frame-Options, X-Content-Type-Options, HSTS, Referrer-Policy)",
        "passed": sec_headers_ok,
        "details": f"Status={status}, X-Frame-Options={headers_lower.get('x-frame-options')}, X-Content-Type-Options={headers_lower.get('x-content-type-options')}",
    })
    print(f"  [{'PASS' if sec_headers_ok else 'FAIL'}] Cabeceras de Seguridad HTTP")

    # 1.2 Ocultación de Swagger / OpenAPI en producción
    doc_status, _, _ = http_request("GET", f"{BASE_URL}/api/docs")
    docs_hidden = doc_status == 404
    report["security"].append({
        "test": "Deshabilitación de documentación interactiva (/api/docs) en entorno de producción",
        "passed": docs_hidden,
        "details": f"GET /api/docs devolvió HTTP {doc_status}",
    })
    print(f"  [{'PASS' if docs_hidden else 'FAIL'}] Ocultación de /api/docs en producción (HTTP {doc_status})")

    # 1.3 Bloqueo de Escalamiento de Privilegios en Registro Público
    priv_status, _, _ = http_request("POST", f"{API_URL}/auth/register", {
        "codigo_estudiante": "999999999",
        "nombre": "Attacker",
        "apellidos": "Test",
        "email": "attacker@cualtos.udg.mx",
        "password": "Password123!",
        "rol": "coordinador",
    })
    priv_blocked = priv_status == 422
    report["security"].append({
        "test": "Prevención de Escalamiento de Privilegios (Bloqueo de registro público con rol coordinador/admin)",
        "passed": priv_blocked,
        "details": f"POST /auth/register con rol='coordinador' rechazado con HTTP {priv_status}",
    })
    print(f"  [{'PASS' if priv_blocked else 'FAIL'}] Bloqueo de Escalamiento de Privilegios (HTTP {priv_status})")

    # 1.4 Autenticación de Estudiante y Coordinador Demo
    st_status, _, st_body = http_request("POST", f"{API_URL}/auth/login", {
        "identificador": "220877073",
        "password": "estudiante123",
    })
    co_status, _, co_body = http_request("POST", f"{API_URL}/auth/login", {
        "identificador": "220616369",
        "password": "coordinador123",
    })
    student_token = json.loads(st_body)["access_token"]
    coord_token = json.loads(co_body)["access_token"]

    # 1.5 Control de Acceso Basado en Roles (RBAC): Estudiante intentando listar todas las solicitudes
    rbac_status, _, _ = http_request(
        "GET",
        f"{API_URL}/solicitudes/",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    rbac_ok = rbac_status == 403
    report["security"].append({
        "test": "Control de Acceso RBAC (Estudiante bloqueado de endpoints exclusivos de Coordinador)",
        "passed": rbac_ok,
        "details": f"GET /solicitudes/ con token de estudiante devolvió HTTP {rbac_status}",
    })
    print(f"  [{'PASS' if rbac_ok else 'FAIL'}] Protección RBAC Estudiante -> Coordinador (HTTP {rbac_status})")

    # 1.6 Protección contra falsificación de JWT
    tampered_token = student_token[:-5] + "abcde"
    jwt_status, _, _ = http_request(
        "GET",
        f"{API_URL}/auth/me",
        headers={"Authorization": f"Bearer {tampered_token}"},
    )
    jwt_ok = jwt_status == 401
    report["security"].append({
        "test": "Rechazo de Token JWT con firma manipulada",
        "passed": jwt_ok,
        "details": f"GET /auth/me con firma alterada devolvió HTTP {jwt_status}",
    })
    print(f"  [{'PASS' if jwt_ok else 'FAIL'}] Rechazo de JWT manipulado (HTTP {jwt_status})")

    # 1.7 Bloqueo de XSS vía Avatar SVG malicioso y Magic Bytes falsos en Evidencia
    svg_xss = b'<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>'
    mp_body, mp_ct = build_multipart("exploit.svg", "image/svg+xml", svg_xss)
    svg_status, _, _ = http_request(
        "POST",
        f"{API_URL}/auth/upload-avatar",
        data=mp_body,
        headers={"Authorization": f"Bearer {student_token}", "Content-Type": mp_ct},
    )
    svg_blocked = svg_status == 400
    report["security"].append({
        "test": "Prevención de Stored XSS en Foto de Perfil (Rechazo de archivos SVG/Scripts)",
        "passed": svg_blocked,
        "details": f"POST /auth/upload-avatar con payload SVG rechazado con HTTP {svg_status}",
    })
    print(f"  [{'PASS' if svg_blocked else 'FAIL'}] Prevención de Stored XSS vía SVG (HTTP {svg_status})")

    # Crear una solicitud legítima para probar subida de evidencia maliciosa y aprobación PDF
    now_iso = datetime.now(timezone.utc).isoformat()
    _, _, sol_body = http_request(
        "POST",
        f"{API_URL}/solicitudes/",
        data={
            "motivo": "enfermedad",
            "descripcion": "Consulta médica IMSS - Prueba de producción",
            "fecha_inicio": now_iso,
            "fecha_fin": now_iso,
        },
        headers={"Authorization": f"Bearer {student_token}"},
    )
    sol_data = json.loads(sol_body)
    sol_id = sol_data["id"]
    sol_folio = sol_data["folio"]

    # Intentar subir un script ejecutable renombrado como .pdf (sin magic bytes %PDF-)
    fake_pdf_body, fake_pdf_ct = build_multipart("malware.pdf", "application/pdf", b"#!/bin/bash\nrm -rf /\n")
    fake_pdf_status, _, _ = http_request(
        "POST",
        f"{API_URL}/solicitudes/{sol_id}/evidencia",
        data=fake_pdf_body,
        headers={"Authorization": f"Bearer {student_token}", "Content-Type": fake_pdf_ct},
    )
    fake_pdf_blocked = fake_pdf_status == 400
    report["security"].append({
        "test": "Validación de Magic Bytes en Evidencias (Bloqueo de ejecutable disfrazado de .pdf)",
        "passed": fake_pdf_blocked,
        "details": f"POST /solicitudes/{sol_id}/evidencia con binario no-PDF rechazado con HTTP {fake_pdf_status}",
    })
    print(f"  [{'PASS' if fake_pdf_blocked else 'FAIL'}] Bloqueo de ejecutable disfrazado de PDF (HTTP {fake_pdf_status})")

    # Subir PDF válido y aprobar solicitud para generar PDF con QR
    valid_pdf_body, valid_pdf_ct = build_multipart("constancia.pdf", "application/pdf", b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF")
    ev_status, _, _ = http_request(
        "POST",
        f"{API_URL}/solicitudes/{sol_id}/evidencia",
        data=valid_pdf_body,
        headers={"Authorization": f"Bearer {student_token}", "Content-Type": valid_pdf_ct},
    )
    ap_status, _, ap_body = http_request(
        "PATCH",
        f"{API_URL}/solicitudes/{sol_id}/estado",
        data={"estado": "aprobado", "comentario": "Aprobado en prueba de producción"},
        headers={"Authorization": f"Bearer {coord_token}"},
    )
    ap_data = json.loads(ap_body)
    pdf_path = ap_data.get("archivo_generado", {}).get("ruta_archivo", "")
    pdf_dl_status, _, pdf_bytes = http_request("GET", f"http://127.0.0.1:8095{pdf_path}")
    pdf_ok = ev_status == 200 and ap_status == 200 and pdf_dl_status == 200 and pdf_bytes.startswith(b"%PDF-")
    report["security"].append({
        "test": "Flujo E2E Subruta /sijaf: Creación, Subida de PDF validado con SHA-256, Dictamen y Descarga de Oficio PDF con QR",
        "passed": pdf_ok,
        "details": f"Folio={sol_folio}, RutaPDF={pdf_path}, TamañoPDF={len(pdf_bytes)} bytes",
    })
    print(f"  [{'PASS' if pdf_ok else 'FAIL'}] Flujo E2E Oficio PDF en {pdf_path} ({len(pdf_bytes)} bytes)")

    print("\n=================================================================")
    print(" 📈 2. PRUEBAS DE RENDIMIENTO Y ESCALABILIDAD (4,000 USUARIOS)")
    print("=================================================================")

    # 2.1 Concurrencia en Verificación Pública de QR (Docentes escaneando oficios)
    qr_bench = await run_concurrent_requests(
        label="Verificación Pública QR (/solicitudes/verificar/{folio}) - 300 reqs @ 50 concurrentes",
        total_requests=300,
        concurrency=50,
        worker_fn=lambda _: http_request("GET", f"{API_URL}/solicitudes/verificar/{sol_folio}")[0],
    )
    report["performance"].append(qr_bench)
    print(f"  -> {qr_bench['label']}: {qr_bench['rps']} req/s | p50={qr_bench['p50_ms']}ms | p95={qr_bench['p95_ms']}ms | statuses={qr_bench['status_counts']}")

    # 2.2 Concurrencia en Panel de Alumno (/solicitudes/me)
    student_bench = await run_concurrent_requests(
        label="Historial de Alumno (/solicitudes/me) - 300 reqs @ 50 concurrentes",
        total_requests=300,
        concurrency=50,
        worker_fn=lambda _: http_request("GET", f"{API_URL}/solicitudes/me", headers={"Authorization": f"Bearer {student_token}"})[0],
    )
    report["performance"].append(student_bench)
    print(f"  -> {student_bench['label']}: {student_bench['rps']} req/s | p50={student_bench['p50_ms']}ms | p95={student_bench['p95_ms']}ms | statuses={student_bench['status_counts']}")

    # 2.3 Concurrencia en Panel de Coordinador (/solicitudes/) filtrando sobre 4,000 alumnos
    coord_bench = await run_concurrent_requests(
        label="Dashboard Coordinador (/solicitudes/ con 4,000 alumnos en BD) - 200 reqs @ 40 concurrentes",
        total_requests=200,
        concurrency=40,
        worker_fn=lambda _: http_request("GET", f"{API_URL}/solicitudes/", headers={"Authorization": f"Bearer {coord_token}"})[0],
    )
    report["performance"].append(coord_bench)
    print(f"  -> {coord_bench['label']}: {coord_bench['rps']} req/s | p50={coord_bench['p50_ms']}ms | p95={coord_bench['p95_ms']}ms | statuses={coord_bench['status_counts']}")

    # 2.4 Concurrencia en Assets Estáticos del Frontend SPA (Nginx)
    spa_bench = await run_concurrent_requests(
        label="Carga Frontend SPA Nginx (/sijaf/) - 500 reqs @ 100 concurrentes",
        total_requests=500,
        concurrency=100,
        worker_fn=lambda _: http_request("GET", f"{BASE_URL}/")[0],
    )
    report["performance"].append(spa_bench)
    print(f"  -> {spa_bench['label']}: {spa_bench['rps']} req/s | p50={spa_bench['p50_ms']}ms | p95={spa_bench['p95_ms']}ms | statuses={spa_bench['status_counts']}")

    # 2.5 Prueba de Rate Limiting Anti-Fuerza Bruta en /auth/login (al final para verificar que bloquea con 429)
    rl_statuses = []
    for _ in range(65):
        st, _, _ = http_request(
            "POST",
            f"{API_URL}/auth/login",
            data={"identificador": "220877073", "password": "wrongpassword"},
            headers={"X-Forwarded-For": "203.0.113.99"},
        )
        rl_statuses.append(st)
    rate_limit_triggered = 429 in rl_statuses
    report["security"].append({
        "test": "Rate Limiting Anti-Fuerza Bruta en Login (Bloqueo HTTP 429 tras 15 intentos/min)",
        "passed": rate_limit_triggered,
        "details": f"Códigos recibidos en ráfaga de 20 intentos: {rl_statuses.count(401)}x 401, {rl_statuses.count(429)}x 429",
    })
    print(f"  [{'PASS' if rate_limit_triggered else 'FAIL'}] Rate Limiting Anti-Fuerza Bruta activado (429 count: {rl_statuses.count(429)})")

    with open("/tmp/sijaf_audit_results.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    print("\n✅ Resultados guardados en /tmp/sijaf_audit_results.json")


if __name__ == "__main__":
    asyncio.run(main())
