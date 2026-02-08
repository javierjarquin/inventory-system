-- Función que verifica que el stock no quede negativo después de un movimiento
CREATE OR REPLACE FUNCTION check_stock_non_negative()
RETURNS TRIGGER AS $$
DECLARE
  current_stock INTEGER;
BEGIN
  SELECT COALESCE(SUM(CASE
    WHEN type = 'IN'     THEN quantity
    WHEN type = 'OUT'    THEN -quantity
    WHEN type = 'ADJUST' THEN quantity
  END), 0) INTO current_stock
  FROM "InventoryMovement"
  WHERE "productId" = NEW."productId";

  IF current_stock < 0 THEN
    RAISE EXCEPTION 'Stock cannot be negative for product %', NEW."productId";
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger que ejecuta la función después de cada INSERT en InventoryMovement
CREATE TRIGGER enforce_non_negative_stock
AFTER INSERT ON "InventoryMovement"
FOR EACH ROW EXECUTE FUNCTION check_stock_non_negative();
