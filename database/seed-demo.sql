-- Optional fictional sample menu for the concept demo.
-- Replace all details with client-approved menu information before launch.
INSERT INTO menu_items (name, category, description, price, image_url, tag, sort_order)
SELECT v.name, v.category, v.description, v.price, v.image_url, v.tag, v.sort_order
FROM (VALUES
('Luisabel Signature Platter','Signature','A generous selection of grilled favourites, seasonal sides and our house sauce.',18.00,'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85','House favourite',1),
('Herb-Grilled Chicken','Mains','Tender chicken marinated with garden herbs, citrus and a touch of spice.',14.00,'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85','Popular',2),
('Slow-Cooked Beef','Mains','Rich, slow-cooked beef served with comforting sides and fresh greens.',17.00,'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=900&q=85','',3),
('Garden Fresh Salad','Starters','Crisp greens, ripe tomatoes, avocado and a bright house dressing.',9.00,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85','',4),
('Golden Crispy Bites','Starters','Crunchy, golden bites made for sharing, with a creamy dipping sauce.',8.00,'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85','',5),
('Decadent Chocolate Cake','Desserts','A rich chocolate slice finished with a silky ganache.',7.00,'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85','',6),
('Fresh Citrus Cooler','Drinks','A refreshing blend of citrus, mint and sparkling goodness.',5.00,'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=900&q=85','',7),
('Creamy Passion Dessert','Desserts','A light, creamy dessert with a bright passion fruit finish.',7.00,'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85','',8)
) AS v(name, category, description, price, image_url, tag, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM menu_items);
