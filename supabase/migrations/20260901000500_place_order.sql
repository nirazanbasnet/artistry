-- Placing an order, atomically, at authoritative prices.
--
-- Two things are true at once and this function is how both hold:
--
--   1. An order and its lines must land together or not at all. A function
--      body is one transaction, so any `raise` below rolls the whole thing
--      back — there is no window in which an order exists with no items.
--   2. The price is the catalog's, never the client's. The cart sends what it
--      displayed; that number is a display value and treating it as
--      authoritative is how a checkout gets exploited. Deriving it here rather
--      than in the server action puts it somewhere a future caller cannot
--      forget to do.

create or replace function place_order(
  p_reference text,
  p_brand     brand_enum,
  p_name      text,
  p_phone     text,
  p_email     text,
  p_delivery  delivery_method,
  p_address   text,
  p_notes     text,
  p_lines     jsonb
)
returns table (order_id uuid, order_reference text, subtotal integer)
language plpgsql
as $$
declare
  v_order_id uuid;
  v_subtotal integer := 0;
  v_line     jsonb;
  v_product  public.products%rowtype;
  v_quantity integer;
begin
  if p_lines is null or jsonb_array_length(p_lines) = 0 then
    raise exception 'ORDER_EMPTY';
  end if;

  insert into orders (reference, brand, name, phone, email, delivery, address, notes, subtotal)
  values (
    p_reference, p_brand, p_name, p_phone, p_email, p_delivery,
    nullif(p_address, ''), nullif(p_notes, ''),
    0 -- replaced below, once the lines have been priced
  )
  returning orders.id into v_order_id;

  for v_line in select * from jsonb_array_elements(p_lines)
  loop
    v_quantity := (v_line ->> 'quantity')::integer;

    select * into v_product
      from products
     where products.id = (v_line ->> 'product_id')::uuid;

    if not found then
      raise exception 'PRODUCT_MISSING';
    end if;

    -- An archived product is not for sale, whatever the cart still remembers.
    if not v_product.is_active then
      raise exception 'PRODUCT_UNAVAILABLE:%', v_product.name;
    end if;

    if not v_product.in_stock then
      raise exception 'PRODUCT_OUT_OF_STOCK:%', v_product.name;
    end if;

    -- Three storefronts, three carts. A line from another brand means either a
    -- bug or someone hand-crafting a payload; neither should become an order.
    if v_product.brand <> p_brand then
      raise exception 'PRODUCT_WRONG_BRAND:%', v_product.name;
    end if;

    insert into order_lines (
      order_id, product_id, name_at_purchase, price_at_purchase, quantity, variant
    )
    values (
      v_order_id,
      v_product.id,
      v_product.name,   -- snapshot: the order still reads right after a rename
      v_product.price,  -- snapshot: and after a re-price
      v_quantity,
      case when v_line ? 'variant' then v_line -> 'variant' else null end
    );

    v_subtotal := v_subtotal + (v_product.price * v_quantity);
  end loop;

  update orders set subtotal = v_subtotal where orders.id = v_order_id;

  return query select v_order_id, p_reference, v_subtotal;
end;
$$;

-- Reachable only by the server actions. anon and authenticated are given
-- nothing: there is no path to this from a browser.
revoke all on function place_order(text, brand_enum, text, text, text, delivery_method, text, text, jsonb) from public;
grant execute on function place_order(text, brand_enum, text, text, text, delivery_method, text, text, jsonb) to service_role;
