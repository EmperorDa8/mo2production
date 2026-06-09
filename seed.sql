-- =============================================================================
-- seed.sql — starter catalog covering all 5 product patterns.
-- Run AFTER schema.sql. Safe to re-run? No — inserts only. Truncate first if needed.
-- =============================================================================

-- Fulfilment options (shared) --------------------------------------------------
insert into fulfilment_options (code, label, kind, lead_time, price_modifier) values
  ('collect_20m',   'Collect in 20 minutes', 'collect',  '20 minutes', 0),
  ('collect_5d',    'Collect in 5 days',     'collect',  '5 days',     0),
  ('delivery_next', 'Next-day delivery',     'delivery', '1-2 days',   399);

-- Categories (for the mega-menu) ----------------------------------------------
insert into categories (slug, name, sort_order) values
  ('photo-prints',     'Photo Prints',     1),
  ('wall-art',         'Canvas & Wall Art',2),
  ('business-printing','Business Printing',3),
  ('document-printing','Document Printing', 4),
  ('passport-id',      'Passport & ID',    5);

-- ---------------------------------------------------------------------------
-- 1) size_matrix — 6x4 photo prints (many sizes, mixed-qty, bulk tiers)
-- ---------------------------------------------------------------------------
with c as (select id from categories where slug = 'photo-prints'),
p as (
  insert into products (category_id, product_type, slug, title, description, base_price, requires_login)
  select c.id, 'size_matrix', '6x4-photo-prints', '6x4" Photo Prints',
         'Bring your photos to life. Print more, save more.', 9, true
  from c returning id
),
v as (
  insert into product_variants (product_id, sku, label, base_price, width_mm, height_mm, min_dpi, sort_order)
  select p.id, x.sku, x.label, x.price, x.w, x.h, 150, x.so from p, (values
    ('PRINT-6X4','6x4"',   9,  152, 102, 1),
    ('PRINT-7X5','7x5"',   18, 178, 127, 2),
    ('PRINT-8X6','8x6"',   20, 203, 152, 3),
    ('PRINT-A4', 'A4',     900,297, 210, 4)
  ) as x(sku,label,price,w,h,so)
  returning id, sku
)
-- bulk tiers for the 6x4 variant on the cheaper 5-day collection
insert into price_tiers (variant_id, fulfilment_id, min_qty, unit_price)
select v.id, f.id, t.min_qty, t.unit
from v
join fulfilment_options f on f.code = 'collect_5d'
cross join (values (1, 9), (50, 6), (100, 5), (500, 4)) as t(min_qty, unit)
where v.sku = 'PRINT-6X4';

-- ---------------------------------------------------------------------------
-- 2) photo_editor — Gallery canvas (upload → crop → size + qty)
-- ---------------------------------------------------------------------------
with c as (select id from categories where slug = 'wall-art'),
p as (
  insert into products (category_id, product_type, slug, title, description, base_price, requires_login)
  select c.id, 'photo_editor', 'gallery-canvas', 'Gallery Wrapped Canvas',
         'Your photo, gallery-wrapped on premium canvas.', 4500, true
  from c returning id
)
insert into product_variants (product_id, sku, label, base_price, width_mm, height_mm, min_dpi, sort_order)
select p.id, x.sku, x.label, x.price, x.w, x.h, 100, x.so from p, (values
  ('CANVAS-12X12','12x12"', 4500, 305, 305, 1),
  ('CANVAS-16X20','16x20"', 6000, 406, 508, 2),
  ('CANVAS-20X30','20x30"', 8500, 508, 762, 3)
) as x(sku,label,price,w,h,so);

-- ---------------------------------------------------------------------------
-- 3) configurable — Leaflets & flyers (gsm × sides × quantity attributes)
-- ---------------------------------------------------------------------------
with c as (select id from categories where slug = 'business-printing'),
p as (
  insert into products (category_id, product_type, slug, title, description, base_price)
  select c.id, 'configurable', 'leaflets-flyers', 'Leaflets & Flyers',
         'Full-colour leaflets on your choice of paper.', 1500
  from c returning id
),
a_paper as (
  insert into product_attributes (product_id, code, label, sort_order)
  select p.id, 'paper_weight', 'Paper Weight', 1 from p returning id
),
a_sides as (
  insert into product_attributes (product_id, code, label, sort_order)
  select p.id, 'sides', 'Printed Sides', 2 from p returning id
)
insert into product_attribute_values (attribute_id, value, price_modifier, sort_order)
select a_paper.id, x.val, x.mod, x.so from a_paper, (values
  ('170gsm Light', 0, 1), ('250gsm Medium', 400, 2), ('350gsm Heavy', 900, 3)
) as x(val,mod,so)
union all
select a_sides.id, y.val, y.mod, y.so from a_sides, (values
  ('Single sided', 0, 1), ('Double sided', 300, 2)
) as y(val,mod,so);

-- ---------------------------------------------------------------------------
-- 4) id_passport — country-specific passport photos + specs
-- ---------------------------------------------------------------------------
insert into passport_specs (country_code, label, photo_width_mm, photo_height_mm, head_min_ratio, head_max_ratio, allows_digital_code, notes) values
  ('GB', 'British Passport Photo',  35, 45, 0.62, 0.69, true,  'HMPO biometric standard'),
  ('US', 'US Passport Photo',       51, 51, 0.50, 0.69, false, 'Printed at 2x2 inch'),
  ('IN', 'Indian Passport / OCI',   51, 51, 0.50, 0.69, false, 'VFS guidelines'),
  ('IE', 'Irish Passport Photo',    35, 45, 0.62, 0.69, false, 'Digital code not supported'),
  ('CA', 'Canadian Passport Photo', 50, 70, 0.44, 0.51, false, 'IRCC standard'),
  ('EU', 'EU / Other & Visa Photo', 35, 45, 0.62, 0.69, false, 'Generic Schengen-style');

with c as (select id from categories where slug = 'passport-id')
insert into products (category_id, product_type, slug, title, description, base_price, config)
select c.id, 'id_passport', s.slug, s.label,
       'Upload your photo, we check it meets the standard, then print or issue a digital code.',
       999,
       jsonb_build_object('country_code', s.cc)
from c, (values
  ('GB','british-passport-photo','British Passport Photo'),
  ('US','us-passport-photo','US Passport Photo'),
  ('IN','indian-passport-photo','Indian Passport / OCI Photo'),
  ('IE','irish-passport-photo','Irish Passport Photo'),
  ('CA','canadian-passport-photo','Canadian Passport Photo'),
  ('EU','eu-passport-visa-photo','EU & Other / Visa Photo')
) as s(cc, slug, label);

-- ---------------------------------------------------------------------------
-- 5) document_quote — document printing (rates live in products.config)
-- ---------------------------------------------------------------------------
with c as (select id from categories where slug = 'document-printing')
insert into products (category_id, product_type, slug, title, description, base_price, config)
select c.id, 'document_quote', 'document-printing', 'Document Printing',
       'Upload reports, essays or presentations. Pick finishing. We print and deliver.',
       0,
       '{"doc":{"perPage":{"A4":10,"A3":20},"colourMultiplier":2,
                "binding":{"wire":250},"stapling":{"left_corner":0}}}'::jsonb
from c;

-- A starter discount code (BOGO-half, like Max's seasonal promos) -------------
insert into discount_codes (code, kind, value, min_subtotal, is_active)
values ('FIFTYPRINTS', 'fixed', 600, 3000, true);
