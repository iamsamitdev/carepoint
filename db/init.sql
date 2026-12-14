-- CarePoint Service Platform: schema + fictional seed data (training only)
CREATE TABLE IF NOT EXISTS tickets (
    id          SERIAL PRIMARY KEY,
    customer    TEXT        NOT NULL,
    device      TEXT        NOT NULL,
    issue       TEXT        NOT NULL,
    status      TEXT        NOT NULL DEFAULT 'received'
                CHECK (status IN ('received', 'diagnosing', 'repairing', 'done')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO tickets (customer, device, issue, status) VALUES
    ('ลูกค้าสมมติ A', 'Smartphone X1',   'แบตเตอรี่เสื่อม เครื่องดับเอง',        'repairing'),
    ('ลูกค้าสมมติ B', 'Smartphone X2',   'หน้าจอแตก ทัชไม่ได้บางจุด',           'diagnosing'),
    ('ลูกค้าสมมติ C', 'Tablet T1',       'ชาร์จไม่เข้า',                       'received'),
    ('ลูกค้าสมมติ D', 'Smartwatch W1',   'สายรัดหลุด ต้องการเปลี่ยนใหม่',        'done'),
    ('ลูกค้าสมมติ E', 'Wireless Buds B1', 'หูฟังข้างซ้ายไม่มีเสียง',              'received');
