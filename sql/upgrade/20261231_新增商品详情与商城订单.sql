CREATE TABLE IF NOT EXISTS shop_product_presentation (
    product_id BIGINT NOT NULL,
    cover VARCHAR(600),
    content JSON NOT NULL,
    PRIMARY KEY (product_id),
    CONSTRAINT fk_shop_presentation_product FOREIGN KEY (product_id) REFERENCES shop_product(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS shop_sales_order (
    id BIGINT NOT NULL AUTO_INCREMENT,
    version BIGINT NOT NULL DEFAULT 0,
    request_id VARCHAR(36) NOT NULL,
    country VARCHAR(2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    order_lines JSON NOT NULL,
    total DECIMAL(18,2) NOT NULL,
    contact_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    address VARCHAR(500) NOT NULL,
    status VARCHAR(12) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_shop_order_request (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

START TRANSACTION;

SET @shop_order_parent := (SELECT menu_id FROM sys_menu WHERE name = 'ShopOperations');

INSERT INTO sys_menu
    (pid, sub_count, type, title, name, component, menu_sort, icon, path, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_order_parent, 1, 1, '商城订单', 'ShopOrders', 'shop/orders/index', 4, 'list', 'orders', b'0', b'0', b'0', 'shopOrder:list', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

SET @shop_order_menu := (SELECT menu_id FROM sys_menu WHERE name = 'ShopOrders');
SET @shop_order_child_count := (SELECT COUNT(*) FROM sys_menu WHERE pid = @shop_order_parent);
UPDATE sys_menu SET sub_count = @shop_order_child_count WHERE menu_id = @shop_order_parent;

INSERT INTO sys_menu
    (pid, sub_count, type, title, menu_sort, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_order_menu, 0, 2, '处理商城订单', 1, b'0', b'0', b'0', 'shopOrder:edit', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

INSERT INTO sys_roles_menus (menu_id, role_id)
SELECT m.menu_id, r.role_id
FROM sys_menu m CROSS JOIN sys_role r
WHERE r.code = 'super_admin' AND (m.name = 'ShopOrders' OR m.permission = 'shopOrder:edit')
ON DUPLICATE KEY UPDATE role_id = sys_roles_menus.role_id;

COMMIT;
