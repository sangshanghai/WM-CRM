CREATE TABLE IF NOT EXISTS shop_product (
    id BIGINT NOT NULL AUTO_INCREMENT,
    version BIGINT NOT NULL DEFAULT 0,
    sku VARCHAR(40) NOT NULL,
    category VARCHAR(12) NOT NULL,
    name_zh VARCHAR(120) NOT NULL,
    name_en VARCHAR(120) NOT NULL,
    name_de VARCHAR(120) NOT NULL,
    name_ru VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    specs VARCHAR(250),
    units_per_case INT NOT NULL,
    usd_price DECIMAL(12,2) NOT NULL,
    eur_price DECIMAL(12,2) NOT NULL,
    rub_price DECIMAL(12,2) NOT NULL,
    published BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    UNIQUE KEY uq_shop_product_sku (sku),
    KEY idx_shop_product_published (published, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS shop_announcement (
    id BIGINT NOT NULL AUTO_INCREMENT,
    version BIGINT NOT NULL DEFAULT 0,
    title VARCHAR(120) NOT NULL,
    content VARCHAR(2000) NOT NULL,
    language VARCHAR(3) NOT NULL,
    published BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    KEY idx_shop_announcement_published (published, language, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS shop_inquiry (
    id BIGINT NOT NULL AUTO_INCREMENT,
    version BIGINT NOT NULL DEFAULT 0,
    request_id VARCHAR(36) NOT NULL,
    product_sku VARCHAR(40) NOT NULL,
    product_name VARCHAR(120) NOT NULL,
    cases INT NOT NULL,
    units_per_case INT NOT NULL,
    total_units INT NOT NULL,
    country VARCHAR(2) NOT NULL,
    contact_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    message VARCHAR(1000),
    status VARCHAR(12) NOT NULL,
    quote_amount DECIMAL(12,2),
    follow_up_note VARCHAR(1000),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_shop_inquiry_request (request_id),
    KEY idx_shop_inquiry_status (status, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

START TRANSACTION;

-- 将原型中的三个商品作为可编辑、可下架的初始样品。
INSERT INTO shop_product
    (sku, category, name_zh, name_en, name_de, name_ru, units_per_case, usd_price, eur_price, rub_price, published)
VALUES
    ('mug', 'KITCHEN', '晴天陶瓷杯', 'Sunny ceramic mug', 'Sunny Keramikbecher', 'Керамическая кружка Санни', 24, 12, 11, 990, b'1'),
    ('box', 'STORAGE', '糖果收纳盒', 'Pop storage box', 'Pop Aufbewahrungsbox', 'Контейнер Поп', 12, 18, 17, 1490, b'1'),
    ('pump', 'BATH', '泡泡洗手液瓶', 'Bubble soap pump', 'Bubble Seifenspender', 'Дозатор для мыла Бабл', 24, 16, 15, 1290, b'1')
ON DUPLICATE KEY UPDATE sku = shop_product.sku;

INSERT INTO sys_menu
    (pid, sub_count, type, title, name, component, menu_sort, icon, path, i_frame, cache, hidden, permission, create_time)
VALUES
    (NULL, 3, 0, '商城管理', 'ShopOperations', NULL, 25, 'shopping', 'shop', b'0', b'0', b'0', NULL, NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

SET @shop_menu_id := (SELECT menu_id FROM sys_menu WHERE name = 'ShopOperations');

INSERT INTO sys_menu
    (pid, sub_count, type, title, name, component, menu_sort, icon, path, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_menu_id, 1, 1, '商品管理', 'ShopProducts', 'shop/products/index', 1, 'list', 'products', b'0', b'0', b'0', 'shopProduct:list', NOW()),
    (@shop_menu_id, 1, 1, '公告管理', 'ShopAnnouncements', 'shop/announcements/index', 2, 'gonggao', 'announcements', b'0', b'0', b'0', 'shopAnnouncement:list', NOW()),
    (@shop_menu_id, 1, 1, '批发询盘', 'ShopInquiries', 'shop/inquiries/index', 3, 'message', 'inquiries', b'0', b'0', b'0', 'shopInquiry:list', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

SET @shop_products_id := (SELECT menu_id FROM sys_menu WHERE name = 'ShopProducts');
SET @shop_announcements_id := (SELECT menu_id FROM sys_menu WHERE name = 'ShopAnnouncements');
SET @shop_inquiries_id := (SELECT menu_id FROM sys_menu WHERE name = 'ShopInquiries');
SET @shop_child_count := (SELECT COUNT(*) FROM sys_menu WHERE pid = @shop_menu_id);

UPDATE sys_menu SET title = '商城管理', sub_count = @shop_child_count WHERE menu_id = @shop_menu_id;
UPDATE sys_menu SET title = '商品管理' WHERE menu_id = @shop_products_id;
UPDATE sys_menu SET menu_sort = 3 WHERE menu_id = @shop_inquiries_id;

INSERT INTO sys_menu
    (pid, sub_count, type, title, menu_sort, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_products_id, 0, 2, '编辑商城商品', 1, b'0', b'0', b'0', 'shopProduct:edit', NOW()),
    (@shop_announcements_id, 0, 2, '编辑商城公告', 1, b'0', b'0', b'0', 'shopAnnouncement:edit', NOW()),
    (@shop_inquiries_id, 0, 2, '跟进批发询盘', 1, b'0', b'0', b'0', 'shopInquiry:edit', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

INSERT INTO sys_roles_menus (menu_id, role_id)
SELECT m.menu_id, r.role_id
FROM sys_menu m
CROSS JOIN sys_role r
WHERE r.code = 'super_admin'
  AND (m.name IN ('ShopOperations', 'ShopProducts', 'ShopAnnouncements', 'ShopInquiries')
       OR m.permission IN ('shopProduct:edit', 'shopAnnouncement:edit', 'shopInquiry:edit'))
ON DUPLICATE KEY UPDATE role_id = sys_roles_menus.role_id;

COMMIT;
