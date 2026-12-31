CREATE TABLE IF NOT EXISTS shop_storefront_featured (
    id BIGINT NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    display_mode VARCHAR(12) NOT NULL DEFAULT 'PRODUCTS',
    product_ids JSON NOT NULL,
    banner_images JSON NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

START TRANSACTION;

INSERT INTO shop_storefront_featured (id, version, product_ids, banner_images)
SELECT 1, 0, CONCAT('[', COALESCE(GROUP_CONCAT(id ORDER BY FIELD(sku, 'mug', 'box', 'pump')), ''), ']'), JSON_ARRAY()
FROM shop_product
WHERE sku IN ('mug', 'box', 'pump')
ON DUPLICATE KEY UPDATE version = shop_storefront_featured.version;

SET @shop_featured_parent := (SELECT menu_id FROM sys_menu WHERE name = 'ShopOperations');

INSERT INTO sys_menu
    (pid, sub_count, type, title, name, component, menu_sort, icon, path, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_featured_parent, 1, 1, '首页推荐', 'ShopFeatured', 'shop/featured/index', 5, 'list', 'featured', b'0', b'0', b'0', 'shopFeatured:list', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

SET @shop_featured_menu := (SELECT menu_id FROM sys_menu WHERE name = 'ShopFeatured');
SET @shop_featured_count := (SELECT COUNT(*) FROM sys_menu WHERE pid = @shop_featured_parent);
UPDATE sys_menu SET sub_count = @shop_featured_count WHERE menu_id = @shop_featured_parent;

INSERT INTO sys_menu
    (pid, sub_count, type, title, menu_sort, i_frame, cache, hidden, permission, create_time)
VALUES
    (@shop_featured_menu, 0, 2, '编辑首页推荐', 1, b'0', b'0', b'0', 'shopFeatured:edit', NOW())
ON DUPLICATE KEY UPDATE menu_id = sys_menu.menu_id;

INSERT INTO sys_roles_menus (menu_id, role_id)
SELECT m.menu_id, r.role_id
FROM sys_menu m CROSS JOIN sys_role r
WHERE r.code = 'super_admin' AND (m.name = 'ShopFeatured' OR m.permission = 'shopFeatured:edit')
ON DUPLICATE KEY UPDATE role_id = sys_roles_menus.role_id;

COMMIT;
