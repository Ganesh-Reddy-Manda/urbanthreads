from datetime import timedelta
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import connection, transaction
from django.utils import timezone

from orders.models import Order, OrderItem
from products.models import Product

User = get_user_model()

DESIGNER_IDS = {9, 11, 18, 20, 42, 50}

PRODUCT_IMAGES = {
    1: 'https://images.unsplash.com/photo-1571747743367-ad3782f49db7?auto=format&fit=crop&w=600&q=80',
    2: 'https://live.staticflickr.com/1696/26222122412_66ebc0f181_b.jpg',
    3: 'https://live.staticflickr.com/5173/5583486993_631afc1e7e_b.jpg',
    4: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80',
    5: 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp',
    6: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png',
    7: 'https://live.staticflickr.com/5532/11693281946_6374e1cbaa_b.jpg',
    8: 'https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_t.png',
    9: "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    10: 'https://cdn.dummyjson.com/product-images/tops/gray-dress/1.webp',
    11: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
    12: 'https://live.staticflickr.com/6163/6165944942_512027259d_b.jpg',
    13: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Cargo_pants_001.jpg/960px-Cargo_pants_001.jpg',
    14: 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/1.webp',
    15: 'https://fakestoreapi.com/img/71YXzeOuslL._AC_UY879_t.png',
    16: 'https://live.staticflickr.com/6022/5955083538_15d5fabd0d_b.jpg',
    17: 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp',
    18: 'https://fakestoreapi.com/img/71HblAHs5xL._AC_UY879_-2t.png',
    19: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Broken_twill_denim_Wrangler_13MWZ_jeans_%282026-01-21%29.jpg/960px-Broken_twill_denim_Wrangler_13MWZ_jeans_%282026-01-21%29.jpg',
    20: 'https://cdn.dummyjson.com/product-images/tops/short-frock/1.webp',
    21: 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/1.webp',
    22: 'https://cdn.dummyjson.com/product-images/tops/blue-frock/1.webp',
    23: 'https://live.staticflickr.com/4725/24076942267_3207da72c5_b.jpg',
    24: 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp',
    25: 'https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_t.png',
    26: 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/1.webp',
    27: 'https://fakestoreapi.com/img/71z3kpMAYsL._AC_UY879_t.png',
    28: 'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/1.webp',
    29: 'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp',
    30: 'https://live.staticflickr.com/1359/1469984189_902b21053b_b.jpg',
    31: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=600&q=80',
    32: 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp',
    33: 'https://pd.w.org/2023/02/92363e32685f2e262.95005097-2048x1365.jpg',
    34: 'https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/1.webp',
    35: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
    36: 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/1.webp',
    37: 'https://live.staticflickr.com/1680/24003053380_82e8b9b629_b.jpg',
    38: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-baseball-cleats/1.webp',
    39: 'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/1.webp',
    40: 'https://live.staticflickr.com/8568/16118234030_389ece32b0_b.jpg',
    41: 'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/1.webp',
    42: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Combat_Boots_British.jpg/960px-Combat_Boots_British.jpg',
    43: 'https://live.staticflickr.com/65535/46937050964_1173b63e3f_b.jpg',
    44: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
    45: 'https://live.staticflickr.com/65535/53067878051_6c586edff5_b.jpg',
    46: 'https://images.unsplash.com/photo-1457545195570-67f207084966?auto=format&fit=crop&w=600&q=80',
    47: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    48: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/No1_paisley_pocketsquare_silk%2C_detail%2C_front.jpg/960px-No1_paisley_pocketsquare_silk%2C_detail%2C_front.jpg',
    49: 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp',
    50: 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/1.webp',
    51: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Beanie_hat_by_Polo_Ralph_Lauren.jpg/960px-Beanie_hat_by_Polo_Ralph_Lauren.jpg',
    52: 'https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp',
    53: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Mens_straw_sun_hat.jpg/960px-Mens_straw_sun_hat.jpg',
    54: 'https://live.staticflickr.com/65535/50205548147_7f6147d6bf_b.jpg',
}

# 54 products: Men=15, Women=14, Footwear=13, Accessories=12, Kids=0
# IDs 9, 11, 18, 20, 42, 50 are Designer Line items.
SEED_CATALOG = [
    # 1..8: Men (8)
    ('Classic Oxford Shirt', 'UrbanThreads', 'M', 'White', 'Men', '1299.00', 4.5, 142, 'Crisp cotton button-down tailored for everyday wear.'),
    ('Slim Tapered Chinos', 'UrbanThreads', 'L', 'Khaki', 'Men', '1699.00', 4.3, 98, 'Stretch twill chinos with a clean tapered silhouette.'),
    ('Raw Selvedge Denim Jacket', 'Verve', 'L', 'Indigo', 'Men', '3499.00', 4.7, 215, 'Heavyweight Japanese-inspired denim jacket with copper rivets.'),
    ('Merino Crewneck Knit', 'Loom & Co', 'M', 'Charcoal', 'Men', '2499.00', 4.6, 84, 'Soft fine-gauge merino wool sweater for layering.'),
    ('Relaxed Linen Mandarin Shirt', 'Atelier', 'XL', 'Olive', 'Men', '1599.00', 4.4, 67, 'Breathable washed linen shirt with stand collar.'),
    ('Heavyweight Boxy Tee', 'Kinetix', 'M', 'Jet Black', 'Men', '899.00', 4.2, 310, '260gsm combed cotton tee with dropped shoulders.'),
    ('Pleated Wool Trousers', 'Atelier', 'M', 'Slate', 'Men', '2999.00', 4.5, 53, 'Tailored double-pleat trousers with side adjusters.'),
    ('Quilted Utility Overshirt', 'Verve', 'L', 'Forest Green', 'Men', '2799.00', 4.4, 76, 'Lightly padded cotton-nylon overshirt with snap pockets.'),
    # 9: Women (Designer Line)
    ('Designer Silk Evening Dress', 'UrbanThreads', 'M', 'Black', 'Women', '7499.00', 4.8, 312, 'Fluid bias-cut mulberry silk evening dress with draped back.'),
    # 10: Women
    ('Ribbed Midi Knit Dress', 'Loom & Co', 'S', 'Camel', 'Women', '2299.00', 4.5, 119, 'Figure-skimming ribbed viscose midi dress.'),
    # 11: Men (Designer Line)
    ('Designer Cashmere Overcoat', 'Atelier', 'L', 'Camel', 'Men', '12999.00', 4.9, 188, 'Double-faced cashmere-wool blend overcoat with horn buttons.'),
    # 12..17: Men (6) -> Total Men = 15
    ('Pique Polo Shirt', 'UrbanThreads', 'M', 'Navy', 'Men', '1099.00', 4.1, 165, 'Breathable honeycomb cotton polo with ribbed collar.'),
    ('Cargo Utility Joggers', 'Kinetix', 'L', 'Stone', 'Men', '1899.00', 4.3, 134, 'Relaxed-fit ripstop joggers with articulated knees.'),
    ('Poplin Striped Camp Shirt', 'Verve', 'S', 'Sky Blue', 'Men', '1399.00', 4.2, 61, 'Relaxed resort collar shirt in crisp cotton poplin.'),
    ('Fleece Half-Zip Pullover', 'Kinetix', 'XL', 'Heather Grey', 'Men', '1999.00', 4.6, 204, 'Brushed loopback cotton pullover with metal zip.'),
    ('Tailored Linen Blazer', 'Atelier', 'M', 'Sand', 'Men', '4999.00', 4.7, 47, 'Unstructured single-breasted blazer for warm-weather tailoring.'),
    ('Waffle Henley Longsleeve', 'Loom & Co', 'M', 'Burgundy', 'Men', '1199.00', 4.0, 92, 'Textured thermal cotton henley with three-button placket.'),
    # 18: Women (Designer Line)
    ('Designer Sculpted Trench Coat', 'Atelier', 'S', 'Espresso', 'Women', '9499.00', 4.9, 241, 'Structured storm-flap trench coat in water-repellent gabardine.'),
    # 19: Women
    ('High-Rise Wide Leg Jeans', 'Verve', 'M', 'Vintage Blue', 'Women', '2199.00', 4.5, 178, 'Full-length wide-leg denim with high waist.'),
    # 20: Women (Designer Line)
    ('Designer Organza Wrap Blouse', 'UrbanThreads', 'S', 'Ivory', 'Women', '5499.00', 4.8, 164, 'Sheer silk-organza wrap blouse with French cuffs.'),
    # 21..29: Women (9) -> Total Women = 14
    ('Satin Slip Skirt', 'UrbanThreads', 'S', 'Champagne', 'Women', '1799.00', 4.4, 146, 'Bias-cut satin midi skirt with concealed elastic waist.'),
    ('Oversized Poplin Shirt', 'Loom & Co', 'M', 'Crisp White', 'Women', '1499.00', 4.3, 112, 'Relaxed borrowed-from-the-boys cotton shirt.'),
    ('Cropped Tweed Jacket', 'Atelier', 'S', 'Boucle Cream', 'Women', '3899.00', 4.7, 73, 'Textured cotton-blend tweed jacket with braided trim.'),
    ('Linen Tie-Waist Jumpsuit', 'Verve', 'M', 'Terracotta', 'Women', '2699.00', 4.5, 88, 'Sleeveless wide-leg linen jumpsuit with self-tie belt.'),
    ('Fine Knit Cardigan', 'Loom & Co', 'L', 'Sage', 'Women', '1899.00', 4.2, 105, 'Lightweight button-front cardigan in combed cotton.'),
    ('Pleated Midi Culottes', 'UrbanThreads', 'M', 'Black', 'Women', '1999.00', 4.1, 69, 'Flowing crepe culottes with deep front pleats.'),
    ('Square-Neck Bodysuit', 'Kinetix', 'XS', 'Cocoa', 'Women', '999.00', 4.4, 230, 'Double-lined stretch modal bodysuit.'),
    ('Relaxed Boyfriend Blazer', 'Verve', 'M', 'Charcoal', 'Women', '4299.00', 4.6, 95, 'Single-button tailored blazer with notched lapels.'),
    ('Embroidered Cotton Kurta Top', 'Loom & Co', 'L', 'Mustard', 'Women', '1649.00', 4.5, 131, 'Handloom-inspired cotton tunic with tonal embroidery.'),
    # 30..41: Footwear (12) + 42 (Designer Footwear = 1) -> Total Footwear = 13
    ('Low-Top Leather Court Sneakers', 'SoleCraft', 'M', 'White', 'Footwear', '3299.00', 4.7, 289, 'Full-grain leather minimalist court sneakers.'),
    ('Suede Chelsea Boots', 'SoleCraft', 'L', 'Tobacco', 'Footwear', '4499.00', 4.8, 174, 'Goodyear-welted suede boots with elastic gussets.'),
    ('Knit Runner Trainers', 'Kinetix', 'M', 'Triple Black', 'Footwear', '2899.00', 4.4, 321, 'Lightweight engineered-knit runners with cushioned midsole.'),
    ('Chunky Lug Loafers', 'UrbanThreads', 'S', 'Black', 'Footwear', '3199.00', 4.5, 118, 'Polished leather penny loafers on a commando sole.'),
    ('Strappy Block Heel Sandals', 'Verve', 'S', 'Nude', 'Footwear', '2499.00', 4.3, 94, 'Square-toe leather sandals with cushioned footbed.'),
    ('Canvas High-Top Sneakers', 'Kinetix', 'L', 'Ecru', 'Footwear', '1999.00', 4.2, 212, 'Heavyweight organic canvas high-tops with vulcanized sole.'),
    ('Braided Leather Slides', 'SoleCraft', 'M', 'Tan', 'Footwear', '1699.00', 4.1, 86, 'Hand-woven vegetable-tanned leather slides.'),
    ('Pointed Slingback Flats', 'Atelier', 'S', 'Burgundy', 'Footwear', '2799.00', 4.6, 63, 'Supple nappa leather slingbacks with subtle kitten heel.'),
    ('Trail Grip Hiking Sneakers', 'Kinetix', 'XL', 'Olive', 'Footwear', '3799.00', 4.5, 149, 'Water-resistant mesh and nubuck outdoor trainers.'),
    ('Velvet Evening Mules', 'UrbanThreads', 'M', 'Emerald', 'Footwear', '2999.00', 4.4, 52, 'Plush velvet slip-on mules with metallic piping.'),
    ('Classic Derby Dress Shoes', 'SoleCraft', 'L', 'Oxblood', 'Footwear', '4199.00', 4.7, 108, 'Burnished calfskin derbies built for formal occasions.'),
    ('Platform Espadrille Wedges', 'Verve', 'S', 'Natural', 'Footwear', '2299.00', 4.0, 77, 'Jute-wrapped wedge espadrilles with ankle tie.'),
    # 42: Footwear (Designer Line)
    ('Designer Italian Leather Combat Boots', 'Atelier', 'M', 'Obsidian', 'Footwear', '8999.00', 4.9, 156, 'Hand-finished Italian calfskin boots with storm welt.'),
    # 43..49: Accessories (7) + 50 (Designer) + 51..54 (4) -> Total Accessories = 12
    ('Full-Grain Leather Tote Bag', 'Atelier', 'M', 'Cognac', 'Accessories', '4599.00', 4.8, 193, 'Structured everyday tote with internal laptop sleeve.'),
    ('Polarized Acetate Sunglasses', 'Verve', 'M', 'Tortoise', 'Accessories', '1899.00', 4.5, 244, 'Hand-polished Italian acetate frames with UV400 lenses.'),
    ('Reversible Dress Belt', 'SoleCraft', 'L', 'Black/Brown', 'Accessories', '1299.00', 4.4, 167, 'Smooth calf leather belt with rotating brushed buckle.'),
    ('Cashmere Fringed Scarf', 'Loom & Co', 'M', 'Oatmeal', 'Accessories', '2399.00', 4.7, 112, 'Ultra-soft brushed scarf woven for crisp mornings.'),
    ('Minimalist Canvas Backpack', 'Kinetix', 'L', 'Slate Grey', 'Accessories', '2599.00', 4.3, 189, 'Water-resistant waxed canvas daypack with brass hardware.'),
    ('Silk Printed Pocket Square', 'UrbanThreads', 'S', 'Navy Paisley', 'Accessories', '799.00', 4.2, 58, 'Hand-rolled silk twill pocket square.'),
    ('Chronograph Leather Watch', 'Atelier', 'M', 'Silver/Black', 'Accessories', '5499.00', 4.6, 134, 'Sapphire-crystal dress chronograph with stitched leather strap.'),
    # 50: Accessories (Designer Line)
    ('Designer Quilted Crossbody Bag', 'UrbanThreads', 'S', 'Noir', 'Accessories', '6999.00', 4.9, 207, 'Lambskin quilted crossbody bag with brushed gold chain strap.'),
    # 51..54: Accessories (4)
    ('Ribbed Merino Beanie', 'Loom & Co', 'M', 'Rust', 'Accessories', '899.00', 4.3, 121, 'Warm fisherman-rib merino wool beanie.'),
    ('Braided Nylon Apple Watch Strap', 'Kinetix', 'M', 'Midnight', 'Accessories', '999.00', 4.1, 83, 'Breathable stretch-weave strap with stainless clasp.'),
    ('Structured Straw Sun Hat', 'Verve', 'M', 'Wheat', 'Accessories', '1199.00', 4.4, 64, 'Wide-brim packable raffia hat with grosgrain ribbon.'),
    ('RFID Slim Cardholder', 'SoleCraft', 'S', 'Espresso', 'Accessories', '1099.00', 4.6, 276, 'Slim vegetable-tanned wallet with six card slots.'),
]

DESIGNER_NOTES = {
    9: 'Limited Atelier release: cut on a true 45-degree bias from 19-momme mulberry silk.',
    11: 'Numbered capsule outerwear crafted in double-faced brushed cashmere-wool.',
    18: 'Runway-inspired storm trench with hand-finished horn buttons and concealed placket.',
    20: 'Artisanal sheer silk-organza layering piece from our Evening Capsule.',
    42: 'Bench-made in small batches with full-grain Italian calfskin and Vibram lug sole.',
    50: 'Signature Designer Line lambskin edition finished with custom hardware.',
}


class Command(BaseCommand):
    help = 'Seed Priya (seller), Arjun (customer), 54 products, and optional sample orders.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--with-orders',
            action='store_true',
            help='Also seed 6 orders spread over the last 7 days for dashboard testing.',
        )
        parser.add_argument(
            '--refresh',
            action='store_true',
            help='Update existing seeded products back to default catalog values.',
        )

    def handle(self, *args, **options):
        refresh = options['refresh']
        with transaction.atomic():
            priya, created_p = User.objects.get_or_create(
                username='Priya',
                defaults={
                    'email': 'priya@urbanthreads.local',
                    'user_type': User.USER_TYPE_SELLER,
                },
            )
            if created_p or not priya.check_password('secret123'):
                priya.set_password('secret123')
                priya.user_type = User.USER_TYPE_SELLER
                priya.save()

            arjun, created_a = User.objects.get_or_create(
                username='Arjun',
                defaults={
                    'email': 'arjun@urbanthreads.local',
                    'user_type': User.USER_TYPE_CUSTOMER,
                },
            )
            if created_a or not arjun.check_password('secret123'):
                arjun.set_password('secret123')
                arjun.user_type = User.USER_TYPE_CUSTOMER
                arjun.save()

            created_count = 0
            for idx, item in enumerate(SEED_CATALOG, start=1):
                title, brand, size, colour, category, price, rating, reviews, desc = item
                is_designer = idx in DESIGNER_IDS
                designer_note = DESIGNER_NOTES.get(idx, '') if is_designer else ''
                availability = 'Out of Stock' if idx in (17, 41) else 'In Stock'
                img_url = PRODUCT_IMAGES[idx]

                defaults = {
                    'title': title,
                    'brand': brand,
                    'size': size,
                    'colour': colour,
                    'category': category,
                    'price': Decimal(price),
                    'image_url': img_url,
                    'rating': rating,
                    'total_reviews': reviews,
                    'description': desc,
                    'availability': availability,
                    'designer_note': designer_note,
                    'is_designer': is_designer,
                    'seller': priya,
                }
                if refresh:
                    _, created = Product.objects.update_or_create(id=idx, defaults=defaults)
                else:
                    _, created = Product.objects.get_or_create(id=idx, defaults=defaults)

                if created:
                    created_count += 1

                if refresh:
                    OrderItem.objects.filter(
                        product_id=idx,
                        order__order_number__startswith='UT-SEED-',
                    ).update(image_url=img_url)

            if connection.vendor == 'postgresql':
                with connection.cursor() as cursor:
                    cursor.execute(
                        "SELECT setval(pg_get_serial_sequence('products_product', 'id'), "
                        "COALESCE((SELECT MAX(id) FROM products_product), 1), true);"
                    )

            self.stdout.write(
                self.style.SUCCESS(
                    f'Seeded users (Priya, Arjun) and 54 products ({created_count} newly created).'
                )
            )

            if options['with_orders']:
                self._seed_orders(arjun)

    def _seed_orders(self, customer):
        now = timezone.now()
        order_specs = [
            ('UT-SEED-01', 6, Order.STATUS_DELIVERED, Order.PAYMENT_CARD, Order.PACKAGING_STANDARD, [(1, 2), (30, 1)]),
            ('UT-SEED-02', 5, Order.STATUS_DELIVERED, Order.PAYMENT_COD, Order.PACKAGING_DISCREET, [(9, 1), (43, 1)]),
            ('UT-SEED-03', 3, Order.STATUS_SHIPPED, Order.PAYMENT_CARD, Order.PACKAGING_STANDARD, [(3, 1), (18, 1)]),
            ('UT-SEED-04', 2, Order.STATUS_DELIVERED, Order.PAYMENT_CARD, Order.PACKAGING_STANDARD, [(6, 3), (50, 1)]),
            ('UT-SEED-05', 0, Order.STATUS_PLACED, Order.PAYMENT_COD, Order.PACKAGING_DISCREET, [(11, 1), (42, 1)]),
            ('UT-SEED-06', 0, Order.STATUS_PLACED, Order.PAYMENT_CARD, Order.PACKAGING_STANDARD, [(2, 2), (21, 1)]),
        ]

        created_orders = 0
        for order_num, days_ago, order_status, pay_method, packaging, lines in order_specs:
            order, created = Order.objects.get_or_create(
                order_number=order_num,
                defaults={
                    'user': customer,
                    'payment_method': pay_method,
                    'packaging': packaging,
                    'full_name': 'Arjun Mehta',
                    'phone': '9876543210',
                    'address': '42 Residency Road, Indiranagar',
                    'city': 'Bengaluru',
                    'state': 'Karnataka',
                    'pincode': '560038',
                    'status': order_status,
                    'is_paid': (pay_method == Order.PAYMENT_CARD or order_status == Order.STATUS_DELIVERED),
                },
            )
            if not created:
                continue

            total = Decimal('0.00')
            items_to_create = []
            for product_id, qty in lines:
                product = Product.objects.get(id=product_id)
                total += product.price * qty
                items_to_create.append(
                    OrderItem(
                        order=order,
                        product=product,
                        seller=product.seller,
                        title=product.title,
                        brand=product.brand,
                        size=product.size,
                        colour=product.colour,
                        image_url=product.image_url,
                        price=product.price,
                        quantity=qty,
                        status=order_status,
                    )
                )
            OrderItem.objects.bulk_create(items_to_create)
            order.total_amount = total
            order.save(update_fields=['total_amount'])
            Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))
            created_orders += 1

        self.stdout.write(
            self.style.SUCCESS(f'Seeded sample orders ({created_orders} newly created).')
        )
