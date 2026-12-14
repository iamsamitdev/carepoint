#!/usr/bin/env bash
# CarePoint chaos scenarios for Lab 14.2 (Docker in Practice DOP-11)
# ผู้เรียน: ห้ามเปิดอ่านไฟล์นี้ก่อนแก้ปัญหาเสร็จ
# usage: sudo bash chaos.sh 1|2|3|reset
set -euo pipefail

API=carepoint-prod-api-1
NET=carepoint-prod_backend
MEM=${CHAOS_MEM:-48m}
DEPLOY_DIR=${DEPLOY_DIR:-$(getent passwd "${SUDO_USER:-ubuntu}" | cut -d: -f6)/deploy}

case "${1:-}" in
  1)
    docker update --memory "$MEM" --memory-swap "$MEM" "$API" >/dev/null
    ( for i in $(seq 1 300); do
        curl -sk -o /dev/null https://localhost/api/stats &
        curl -sk -o /dev/null https://localhost/api/tickets &
        sleep 0.2
      done; wait ) >/dev/null 2>&1 &
    echo "สถานการณ์ 1 เริ่มแล้ว: ผู้ใช้แจ้งว่าหน้าเว็บขึ้น 502 เป็นระยะ ๆ แล้วหายเอง"
    ;;
  2)
    docker network disconnect "$NET" "$API"
    echo "สถานการณ์ 2 เริ่มแล้ว: ผู้ใช้แจ้งว่าหน้าเว็บเปิดได้ แต่รายการงานซ่อมไม่ขึ้น"
    ;;
  3)
    iptables -I DOCKER-USER -p tcp --dport 443 -j DROP
    echo "สถานการณ์ 3 เริ่มแล้ว: จากออฟฟิศเปิด HTTPS ไม่ได้ แต่ทีม Infra ทดสอบบนเครื่องผ่าน"
    ;;
  reset)
    while iptables -D DOCKER-USER -p tcp --dport 443 -j DROP 2>/dev/null; do :; done
    docker network connect "$NET" "$API" 2>/dev/null || true
    (cd "$DEPLOY_DIR" && docker compose -f compose.prod.yaml up -d --force-recreate api)
    echo "คืนค่าระบบแล้ว"
    ;;
  *)
    echo "usage: sudo bash $0 1|2|3|reset" >&2
    exit 1
    ;;
esac
